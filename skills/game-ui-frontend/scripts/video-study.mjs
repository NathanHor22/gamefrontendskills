import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';

const usage = 'Usage: node video-study.mjs [--captions track.json3|track.vtt|segments.json] '
  + '[--chapters chapters.json] [--frames frames.json] [--duration seconds]';

function milliseconds(seconds, label) {
  const value = Math.round(seconds * 1000);
  if (typeof seconds !== 'number' || seconds < 0 || !Number.isSafeInteger(value)) {
    throw new Error(`${label} must be a nonnegative number of seconds`);
  }
  return value;
}

function interval(startMs, endMs, label) {
  if (!Number.isSafeInteger(startMs) || !Number.isSafeInteger(endMs) || startMs < 0 || startMs >= endMs) {
    throw new Error(`${label} requires finite timestamps with 0 <= start < end`);
  }
  return { startMs, endMs };
}

function rows(value, key) {
  const list = Array.isArray(value) ? value : value?.[key];
  if (!Array.isArray(list)) throw new Error(`Expected a JSON array or an object with a ${key} array`);
  return list;
}

function vttTime(value) {
  const match = /^(?:(\d{2,}):)?([0-5]\d):([0-5]\d)\.(\d{3})$/.exec(value);
  if (!match) throw new Error('Invalid WebVTT timestamp');
  const [, hours = 0, minutes, seconds, fraction] = match;
  return ((Number(hours) * 60 + Number(minutes)) * 60 + Number(seconds)) * 1000 + Number(fraction);
}

function vttIntervals(text) {
  const [header, ...blocks] = text.replace(/\r\n?/g, '\n').trimEnd().split(/\n[ \t]*\n+/);
  if (!/^WEBVTT(?:[ \t][^\n]*)?(?:\n|$)/.test(header) || header.includes('-->')) {
    throw new Error('Invalid WebVTT header or missing blank line before cues');
  }
  return blocks.flatMap((block, index) => {
    if (/^NOTE(?:[ \t\n]|$)|^(?:STYLE|REGION)(?:\n|$)/.test(block)) return [];
    const lines = block.split('\n');
    const timing = lines[0].includes('-->') ? lines[0] : lines[1];
    const match = /^(\S+)[ \t]+-->[ \t]+(\S+)(?:[ \t].*)?$/.exec(timing?.trim() ?? '');
    if (!match) throw new Error(`Invalid WebVTT timing in block ${index + 1}`);
    return [interval(vttTime(match[1]), vttTime(match[2]), `WebVTT block ${index + 1}`)];
  });
}

function json(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON');
  }
}

function captions(text, path) {
  if (path.toLowerCase().endsWith('.vtt')) return { format: 'webvtt', cues: vttIntervals(text) };
  const value = json(text);
  if (path.toLowerCase().endsWith('.json3') || Array.isArray(value?.events)) {
    const cues = rows(value, 'events').flatMap((event, index) => {
      const label = `JSON3 event ${index + 1}`;
      if (!event || typeof event !== 'object' || Array.isArray(event)) throw new Error(`Invalid ${label}`);
      if (event.segs === undefined && (event.id !== undefined || event.wpWinPosId !== undefined
        || event.wsWinStyleId !== undefined)) return [];
      if (!Array.isArray(event.segs) || event.segs.some(segment => typeof segment?.utf8 !== 'string')) {
        throw new Error(`${label} requires text segments`);
      }
      if (event.segs.every(segment => !segment.utf8.trim())) return [];
      const { tStartMs, dDurationMs } = event;
      if (!Number.isSafeInteger(dDurationMs)) throw new Error(`Invalid duration in ${label}`);
      return [interval(tStartMs, tStartMs + dDurationMs, label)];
    });
    return { format: 'json3', cues };
  }
  const cues = rows(value, 'segments').map((segment, index) => {
    const label = `Segment ${index + 1}`;
    if (typeof segment?.text !== 'string') throw new Error(`${label} requires text`);
    return interval(milliseconds(segment.start, label), milliseconds(segment.end, label), label);
  });
  return { format: 'segments', cues };
}

function chapterList(text) {
  return rows(json(text), 'chapters').map((chapter, index) => {
    const label = `Chapter ${index + 1}`;
    const startMs = milliseconds(chapter?.start ?? chapter?.start_time, label);
    const end = chapter.end ?? chapter.end_time;
    return end === undefined ? { startMs } : interval(startMs, milliseconds(end, label), label);
  });
}

function frameList(text) {
  return rows(json(text), 'frames').map((frame, index) =>
    milliseconds(typeof frame === 'number' ? frame : frame?.time, `Frame ${index + 1}`));
}

async function readSource(kind, path, parse, sources) {
  try {
    const bytes = await readFile(path);
    const value = parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes), path);
    sources.push({ kind, sha256: createHash('sha256').update(bytes).digest('hex') });
    return value;
  } catch (error) {
    throw new Error(`${kind} input: ${error.message}`);
  }
}

function captionCoverage(cues, endMs) {
  const changes = new Map([[0, 0], [endMs, 0]]);
  for (const cue of cues) {
    changes.set(cue.startMs, (changes.get(cue.startMs) ?? 0) + 1);
    changes.set(cue.endMs, (changes.get(cue.endMs) ?? 0) - 1);
  }
  const spans = { covered: [], gaps: [], overlaps: [] };
  function append(list, startMs, endMs) {
    const last = list.at(-1);
    if (last?.endMs === startMs) last.endMs = endMs;
    else list.push({ startMs, endMs });
  }
  let active = 0;
  let previous = 0;
  for (const time of [...changes.keys()].sort((a, b) => a - b)) {
    if (time > previous) {
      append(active ? spans.covered : spans.gaps, previous, time);
      if (active > 1) append(spans.overlaps, previous, time);
    }
    active += changes.get(time);
    previous = time;
  }
  return spans;
}

async function study(options) {
  const sources = [];
  const track = options.captions
    ? await readSource('captions', options.captions, captions, sources) : { cues: [] };
  const chapters = options.chapters ? await readSource('chapters', options.chapters, chapterList, sources) : [];
  const frames = options.frames ? await readSource('frames', options.frames, frameList, sources) : [];
  const observedEndMs = [...track.cues.map(cue => cue.endMs), ...frames,
    ...chapters.map(chapter => chapter.endMs ?? chapter.startMs)].reduce((max, time) => Math.max(max, time), 0);
  const duration = options.duration;
  if (duration !== undefined && !/^\d+(?:\.\d+)?$/.test(duration)) throw new Error('Invalid --duration');
  const endMs = duration === undefined ? observedEndMs : milliseconds(Number(duration), '--duration');
  if (duration !== undefined && endMs === 0) throw new Error('--duration must be positive');
  if (endMs < observedEndMs) throw new Error('Input timestamp exceeds --duration');
  const coverage = options.captions ? captionCoverage(track.cues, endMs) : null;
  const total = intervals => intervals.reduce((sum, span) => sum + span.endMs - span.startMs, 0);
  const candidates = new Map();
  function mark(timeMs, reason) {
    if (!candidates.has(timeMs)) candidates.set(timeMs, new Set());
    candidates.get(timeMs).add(reason);
  }
  for (const chapter of chapters) mark(chapter.startMs, 'chapter start');
  for (const time of frames) mark(time, 'frame sample');
  for (const [type, spans] of Object.entries(coverage ?? {})) {
    for (const span of spans) mark(span.startMs + Math.floor((span.endMs - span.startMs) / 2), type);
  }
  return {
    sources,
    timeline: { endMs, basis: duration === undefined ? 'latest input timestamp' : 'supplied duration' },
    captions: coverage && {
      format: track.format,
      cueCount: track.cues.length,
      coveredMs: total(coverage.covered),
      gapMs: total(coverage.gaps),
      overlapMs: total(coverage.overlaps),
      cues: track.cues,
      ...coverage,
    },
    chapters,
    frameTimesMs: frames,
    candidates: [...candidates].sort(([a], [b]) => a - b)
      .map(([timeMs, reasons]) => ({ timeMs, reasons: [...reasons] })),
  };
}

try {
  const { values } = parseArgs({
    options: {
      captions: { type: 'string' },
      chapters: { type: 'string' },
      frames: { type: 'string' },
      duration: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) console.log(usage);
  else {
    if (![values.captions, values.chapters, values.frames].some(Boolean)) throw new Error(usage);
    console.log(JSON.stringify(await study(values), null, 2));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
