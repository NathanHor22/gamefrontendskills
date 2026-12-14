import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../skills/game-ui-frontend/scripts/video-study.mjs', import.meta.url));
const span = (startMs, endMs) => ({ startMs, endMs });

function run(t, files, args) {
  const cwd = mkdtempSync(join(tmpdir(), 'video-study-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(cwd, name), typeof content === 'string' ? content : JSON.stringify(content));
  }
  return spawnSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8' });
}

test('reports JSON3 coverage, source hashes and candidate times without exposing text', t => {
  const track = JSON.stringify({ events: [
    { id: 1, tStartMs: 0, dDurationMs: 7000 },
    { tStartMs: 1000, dDurationMs: 3000, segs: [{ utf8: 'private cue' }] },
    { tStartMs: 1500, aAppend: 1, segs: [{ utf8: '\n' }, { utf8: ' \t' }] },
    { tStartMs: 2000, dDurationMs: 1000, segs: [{ utf8: '\n' }, { utf8: 'overlapping cue' }] },
    { tStartMs: 4000, dDurationMs: 1000, segs: [{ utf8: 'adjacent cue' }] },
  ] });
  const result = run(t, {
    'track.json3': track,
    'chapters.json': [{ start_time: 2.5, end_time: 6, title: 'private chapter' }],
    'frames.json': { frames: [4, { time: 2.5 }] },
  }, ['--captions', 'track.json3', '--chapters', 'chapters.json', '--frames', 'frames.json', '--duration', '7']);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout, /private|adjacent cue|overlapping cue|utf8/);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.sources.map(source => source.kind), ['captions', 'chapters', 'frames']);
  assert.equal(report.sources[0].sha256, createHash('sha256').update(track).digest('hex'));
  assert.deepEqual(report.captions, {
    format: 'json3', cueCount: 3, coveredMs: 4000, gapMs: 3000, overlapMs: 1000,
    cues: [span(1000, 4000), span(2000, 3000), span(4000, 5000)],
    covered: [span(1000, 5000)], gaps: [span(0, 1000), span(5000, 7000)],
    overlaps: [span(2000, 3000)],
  });
  assert.deepEqual(report.candidates, [
    { timeMs: 500, reasons: ['gaps'] },
    { timeMs: 2500, reasons: ['chapter start', 'frame sample', 'overlaps'] },
    { timeMs: 3000, reasons: ['covered'] },
    { timeMs: 4000, reasons: ['frame sample'] },
    { timeMs: 6000, reasons: ['gaps'] },
  ]);
});

test('reads WebVTT with BOM, cue identifiers, settings and a NOTE block', t => {
  const track = '\uFEFFWEBVTT - sample\r\n\r\nNOTE ignore --> this\r\n\r\ncue-1\r\n'
    + '00:00.150 --> 00:01.300 align:start\r\nSecret\r\n\r\n'
    + '00:00:01.300 --> 00:00:02.000\r\nAnother cue';
  const result = run(t, { 'track.vtt': track }, ['--captions', 'track.vtt']);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.timeline, { endMs: 2000, basis: 'latest input timestamp' });
  assert.deepEqual(report.captions.covered, [span(150, 2000)]);
  assert.deepEqual(report.captions.overlaps, []);
  assert.doesNotMatch(result.stdout, /Secret|Another cue|cue-1/);
});

test('accepts Whisper JSON and reports frame-only coverage as unknown', t => {
  const result = run(t, {
    'whisper.json': { text: 'secret', segments: [{ start: 0.25, end: 2, text: 'secret' }] },
  }, ['--captions', 'whisper.json']);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout).captions.cues, [span(250, 2000)]);
  assert.doesNotMatch(result.stdout, /secret/);
  const frames = run(t, { 'frames.json': [4] }, ['--frames', 'frames.json']);
  assert.equal(frames.status, 0, frames.stderr);
  assert.equal(JSON.parse(frames.stdout).captions, null);
});

test('an empty segment track has a full-duration gap', t => {
  const result = run(t, { 'segments.json': [] }, ['--captions', 'segments.json', '--duration', '3.5']);
  assert.equal(result.status, 0, result.stderr);
  const { captions } = JSON.parse(result.stdout);
  assert.equal(captions.cueCount, 0);
  assert.equal(captions.gapMs, 3500);
  assert.deepEqual(captions.gaps, [span(0, 3500)]);
});

test('rejects malformed inputs with no partial report or transcript in diagnostics', t => {
  const cases = [
    ['captions', 'bad.json', '{"text":"private cue"', /Invalid JSON/],
    ['captions', 'bad.json', [{ start: 2, end: 1, text: 'private cue' }], /start < end/],
    ['captions', 'bad.json3', { events: [{ tStartMs: '0', dDurationMs: 10, segs: [{ utf8: 'private cue' }] }] }, /start < end/],
    ['captions', 'bad.json3', { events: [{ tStartMs: 0, aAppend: 1, segs: [{ utf8: 'private cue' }] }] }, /Invalid duration in JSON3 event 1/],
    ['captions', 'bad.vtt', 'WEBVTT\n\n00:61.000 --> 00:02.000\nprivate cue', /Invalid WebVTT timestamp/],
    ['chapters', 'bad.json', [{ start: -1 }], /nonnegative/],
    ['frames', 'bad.json', [11], /exceeds --duration/],
  ];
  for (const [kind, file, content, error] of cases) {
    const result = run(t, { [file]: content }, [`--${kind}`, file, '--duration', '10']);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, error);
    assert.doesNotMatch(result.stderr, /private cue/);
  }
});
