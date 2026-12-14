(() => {
  "use strict";

  const groups = new Map([
    ["Buttons", "controls"], ["Indicators", "controls"],
    ["Transitions", "motion"], ["Cameras", "motion"],
    ["Backgrounds", "surfaces"], ["Materials", "surfaces"],
    ["Worlds", "worlds"], ["Typography", "type"],
  ]);
  const defaultId = "alpine-line";
  const studies = [];
  const get = (id) => document.getElementById(id);
  let stage = get("stage");
  const nav = get("pr-nav");
  const search = get("pr-search");
  const picker = get("pr-picker");
  picker.addEventListener("change", () => window.showStudy(picker.value));
  const details = get("pr-details");
  const inspect = get("pr-inspect");
  const replay = get("pr-replay");
  const reduced = get("pr-reduce");
  const speed = get("pr-speed");
  const intensity = get("pr-intensity");
  const report = get("pr-report");
  const timing = get("pr-timing");
  const frameOutput = get("pr-frame");
  const copyStatus = get("pr-copy-status");
  const osMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let motionOverride = false;
  let active = null;
  let cleanup;
  let pendingSettings;
  let ready = false;

  window.studies = studies;
  window.register = (entry) => {
    if (!entry || typeof entry.id !== "string" || !entry.id ||
        !groups.has(entry.group) || typeof entry.mount !== "function" ||
        studies.some((study) => study.id === entry.id)) return;
    studies.push(entry);
    if (ready) syncLocation();
  };

  function hashId() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return "";
    }
  }

  function renderNav() {
    const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const fragment = document.createDocumentFragment();
    const choices = document.createDocumentFragment();
    const focusedId = nav.contains(document.activeElement) && document.activeElement.dataset.study;
    for (const group of groups.keys()) {
      const entries = studies.filter((study) => study.group === group &&
        terms.every((term) => [study.name, group, study.id, study.evidence, window.playroomSources?.[study.evidence]?.title]
          .join(" ").toLowerCase().includes(term)));
      if (!entries.length) continue;
      const section = document.createElement("section");
      const options = document.createElement("optgroup");
      options.label = group;
      choices.append(options);
      const heading = document.createElement("h2");
      heading.textContent = group;
      section.append(heading);
      for (const study of entries) {
        options.append(new Option(study.name, study.id, false, study === active));
        const link = document.createElement("a");
        link.href = "#" + encodeURIComponent(study.id);
        link.dataset.study = study.id;
        link.textContent = study.name;
        if (study === active) link.setAttribute("aria-current", "true");
        section.append(link);
      }
      fragment.append(section);
    }
    if (!fragment.childElementCount) {
      const empty = document.createElement("p");
      empty.textContent = studies.length ? "No matching studies." : "No studies have loaded yet.";
      fragment.append(empty);
    }
    picker.replaceChildren(choices);
    picker.disabled = !picker.options.length;
    if (!picker.querySelector("option:checked") || picker.value !== active?.id) {
      picker.prepend(new Option(picker.disabled ? "No matching studies" : "Choose a study", "", true, true));
      picker.options[0].disabled = true;
    }
    nav.replaceChildren(fragment);
    const current = nav.querySelector("[aria-current]");
    if (current) {
      const scrollParent = nav.scrollWidth > nav.clientWidth ? current.parentElement : nav;
      const bounds = nav.getBoundingClientRect();
      const selected = current.getBoundingClientRect();
      if (selected.left < bounds.left || selected.right > bounds.right) {
        nav.scrollLeft += selected.left - bounds.left - 3;
      }
      const vertical = scrollParent.getBoundingClientRect();
      if (selected.top < vertical.top || selected.bottom > vertical.bottom) {
        scrollParent.scrollTop += selected.top - vertical.top - 3;
      }
    }
    if (focusedId) {
      [...nav.querySelectorAll("a")].find((link) => link.dataset.study === focusedId)?.focus();
    }
  }

  function mountStudy() {
    clearTimeout(pendingSettings);
    const previousCleanup = cleanup;
    cleanup = undefined;
    try {
      previousCleanup?.();
    } catch (error) {
      console.error("Study cleanup failed", error);
    }
    // Replace the mount node to discard attributes and listeners attached directly to it.
    const root = document.createElement("div");
    root.id = "stage";
    root.setAttribute("aria-labelledby", "pr-title");
    stage.replaceWith(root);
    stage = root;
    report.textContent = "";
    report.hidden = true;
    if (!active) {
      const empty = document.createElement("p");
      empty.className = "pr-empty";
      empty.textContent = "Studies will appear here when their files are available.";
      root.append(empty);
      return;
    }
    try {
      const dispose = active.mount(root, {
        motion: !reduced.checked,
        speed: Number(speed.value),
        intensity: Number(intensity.value),
        report(text) {
          if (!root.isConnected) return;
          report.textContent = text ?? "";
          report.hidden = !report.textContent;
        },
      });
      if (typeof dispose === "function") cleanup = dispose;
    } catch (error) {
      console.error("Study mount failed", error);
      root.replaceChildren();
      const message = document.createElement("p");
      message.className = "pr-empty";
      message.textContent = "This study could not start.";
      root.append(message);
    }
  }

  function updateDetails() {
    const study = active;
    get("pr-principle").textContent = study?.principle ?? "";
    get("pr-use").textContent = study?.use ?? "";
    get("pr-evidence").textContent = study?.evidence ?? "";
    const source = window.playroomSources?.[study?.evidence];
    const game = get("pr-game");
    game.textContent = source?.title ?? "";
    game.removeAttribute("href");
    if (/^https?:\/\//.test(source?.url)) game.href = source.url;
    get("pr-observation").textContent = source?.observed ?? "";
    get("pr-copy").disabled = !study?.evidence;
    copyStatus.hidden = true;
    const basename = study && groups.get(study.group);
    get("pr-source").replaceChildren();
    if (!basename) return;
    for (const extension of ["js", "css"]) {
      const link = document.createElement("a");
      link.href = basename + "." + extension;
      link.textContent = link.getAttribute("href");
      get("pr-source").append(link, " ");
    }
  }

  function selectStudy(study) {
    if (active !== study) {
      active = study;
      get("pr-title").textContent = study?.name || "Interaction studies";
      get("pr-group").textContent = study?.group || "";
      inspect.disabled = replay.disabled = !study;
      updateDetails();
      mountStudy();
    }
    renderNav();
  }

  function syncLocation() {
    const id = hashId();
    const study = studies.find((entry) => entry.id === id) ||
      studies.find((entry) => entry.id === defaultId) || studies[0];
    selectStudy(study);
  }

  window.showStudy = (id) => {
    const study = studies.find((entry) => entry.id === id);
    if (!study) return false;
    if (hashId() !== id) location.hash = encodeURIComponent(id);
    selectStudy(study);
    return true;
  };

  nav.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-study]");
    if (!link || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.showStudy(link.dataset.study);
  });

  nav.addEventListener("keydown", (event) => {
    const links = [...nav.querySelectorAll("a")];
    const index = links.indexOf(document.activeElement);
    if (index < 0) return;
    const next = {
      ArrowDown: Math.min(index + 1, links.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0, End: links.length - 1,
    }[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    links[next].focus();
  });

  search.addEventListener("input", renderNav);
  search.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "Enter") return;
    const first = nav.querySelector("a");
    if (!first) return;
    event.preventDefault();
    if (nav.clientWidth) first.focus();
    else picker.focus();
    if (event.key === "Enter") window.showStudy(first.dataset.study);
  });
  window.addEventListener("hashchange", syncLocation);

  inspect.addEventListener("click", () => {
    details.hidden = !details.hidden;
    inspect.setAttribute("aria-expanded", String(!details.hidden));
    if (!details.hidden) {
      get("pr-details-heading").focus({ preventScroll: true });
      details.scrollIntoView({ block: "nearest" });
    }
  });

  get("pr-copy").addEventListener("click", async () => {
    const study = active;
    const evidence = String(study?.evidence ?? "");
    if (!evidence) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(evidence);
      copied = true;
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(get("pr-evidence"));
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        copied = document.execCommand("copy");
      } catch {
        // Leave the evidence selected for manual copying.
      }
      if (copied) selection.removeAllRanges();
    }
    if (study !== active) return;
    copyStatus.textContent = copied ? "Evidence ID copied." : "Evidence ID selected. Use your copy shortcut.";
    copyStatus.hidden = false;
  });

  replay.addEventListener("click", mountStudy);
  reduced.checked = osMotion.matches;
  reduced.addEventListener("change", () => {
    motionOverride = true;
    mountStudy();
  });
  osMotion.addEventListener("change", (event) => {
    if (motionOverride) return;
    reduced.checked = event.matches;
    mountStudy();
  });

  for (const [input, output, suffix] of [[speed, "pr-speed-value", "×"], [intensity, "pr-intensity-value", ""]]) {
    input.addEventListener("input", () => {
      get(output).value = Number(input.value).toFixed(1) + suffix;
      clearTimeout(pendingSettings);
      if (active) pendingSettings = setTimeout(mountStudy, 100);
    });
  }

  let frameRequest;
  let firstFrame;
  let frames;
  function sampleFrame(now) {
    firstFrame ??= now;
    const elapsed = now - firstFrame;
    if (elapsed >= 500) {
      frameOutput.value = (elapsed / frames).toFixed(1) + " ms / frame";
      firstFrame = now;
      frames = 0;
    }
    frames += 1;
    frameRequest = requestAnimationFrame(sampleFrame);
  }

  timing.addEventListener("change", () => {
    cancelAnimationFrame(frameRequest);
    frameOutput.hidden = !timing.checked;
    if (!timing.checked) return;
    firstFrame = undefined;
    frames = 0;
    frameOutput.value = "Measuring…";
    frameRequest = requestAnimationFrame(sampleFrame);
  });

  document.addEventListener("DOMContentLoaded", () => {
    ready = true;
    syncLocation();
  });
})();
