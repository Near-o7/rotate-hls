(() => {
  "use strict";

  if (window !== window.top || !/\.m3u8$/i.test(location.pathname)) return;

  const body = document.body;
  const video = body?.querySelector(":scope > video");
  if (!video || video.hasAttribute("data-hls-rotate")) return;

  // WebKit's media document points its own video element at the document URL.
  const source = video.currentSrc || video.src;
  if (!source) return;
  const stream = new URL(source);
  stream.hash = "";
  const page = new URL(location.href);
  page.hash = "";
  if (stream.href !== page.href) return;

  // Texts come from _locales/ in the browser's language (English by default).
  const i18n = globalThis.browser?.i18n ?? globalThis.chrome?.i18n;
  function text(key) {
    return i18n?.getMessage(key) || key;
  }

  function initialize() {
    if (!video.videoWidth || !video.videoHeight || video.hasAttribute("data-hls-rotate")) return;
    video.removeEventListener("loadedmetadata", initialize);
    video.removeEventListener("resize", initialize);
    addRotationControls();
  }

  video.addEventListener("loadedmetadata", initialize);
  video.addEventListener("resize", initialize);
  initialize();

  function addRotationControls() {
    const marker = "data-hls-rotate";
    document.documentElement.setAttribute(marker, "");
    video.setAttribute(marker, "");

    let angle = 0;
    let layoutFrame;
    const toolbar = document.createElement("div");
    toolbar.id = "hls-rotate-tools";
    toolbar.hidden = true;
    toolbar.innerHTML = `
      <div class="controls" role="group">
        <button type="button" data-action="left">↶</button>
        <button type="button" data-action="right">↷</button>
        <output>0°</output>
        <button type="button" data-action="reset">⟲</button>
        <button type="button" data-action="fullscreen">⛶</button>
        <button type="button" data-action="fixed-controls"></button>
      </div>
      <p class="status" role="status"></p>
    `;
    toolbar.querySelector(".controls").setAttribute("aria-label", text("toolbarLabel"));
    toolbar.querySelector("output").setAttribute("aria-label", text("angleLabel"));
    describe("left", "rotateLeft", "⌥←");
    describe("right", "rotateRight", "⌥→");
    describe("reset", "resetOrientation", "⌥0");
    describe("fullscreen", "fullscreen", "⌥F");
    const fixedControlsButton = toolbar.querySelector('[data-action="fixed-controls"]');
    fixedControlsButton.textContent = text("fixedControls");
    fixedControlsButton.title = `${text("fixedControlsTitle")} (⌥C)`;

    function describe(action, key, shortcut) {
      const button = toolbar.querySelector(`[data-action="${action}"]`);
      button.setAttribute("aria-label", text(key));
      button.title = `${text(key)} (${shortcut})`;
    }
    body.append(toolbar);

    const angleLabel = toolbar.querySelector("output");
    const status = toolbar.querySelector(".status");
    const fullscreenButton = toolbar.querySelector('[data-action="fullscreen"]');
    const fixedControlsAvailable = installNativeControlsStyle();
    if (fixedControlsAvailable) {
      setFixedControls(true);
    } else {
      fixedControlsButton.remove();
    }

    function installNativeControlsStyle() {
      const root = globalThis.browser?.dom?.openOrClosedShadowRoot?.(video) ?? video.openOrClosedShadowRoot;
      if (!root?.querySelector(".media-controls-container")) return false;

      const style = document.createElement("style");
      style.textContent = `
        :host([data-hls-rotate-rotated][data-hls-rotate-fixed-controls]) .media-controls-container {
          transform-origin: center !important;
          transform: scale(calc(1 / var(--rotate-scale)))
            rotate(calc(-1 * var(--rotate-angle)))
            translate(calc(-1 * var(--rotate-x)), calc(-1 * var(--rotate-y))) !important;
        }
      `;
      root.append(style);
      return true;
    }

    function fullscreenElement() {
      return document.fullscreenElement || document.webkitFullscreenElement;
    }

    function videoIsFullscreen() {
      const element = fullscreenElement();
      return element === video || (!element && video.webkitPresentationMode === "fullscreen");
    }

    function layout() {
      layoutFrame = undefined;
      video.removeAttribute("data-hls-rotate-rotated");
      if (angle === 0 || !video.videoWidth || !video.videoHeight) return;

      // Media documents and :fullscreen can impose their own video box.
      // Measure that box before applying any rotation or scaling.
      const box = video.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      if (!box.width || !box.height || !viewportWidth || !viewportHeight) return;

      const mediaWidth = video.videoWidth;
      const mediaHeight = video.videoHeight;
      const currentFit = Math.min(box.width / mediaWidth, box.height / mediaHeight);
      const sideways = angle % 180 === 90;
      const wantedFit = Math.min(
        viewportWidth / (sideways ? mediaHeight : mediaWidth),
        viewportHeight / (sideways ? mediaWidth : mediaHeight),
      );
      const x = (viewportWidth - box.width) / 2 - box.left;
      const y = (viewportHeight - box.height) / 2 - box.top;

      video.style.setProperty("--rotate-x", `${x}px`);
      video.style.setProperty("--rotate-y", `${y}px`);
      video.style.setProperty("--rotate-scale", wantedFit / currentFit);
      video.style.setProperty("--rotate-angle", `${angle}deg`);
      video.setAttribute("data-hls-rotate-rotated", "");
    }

    function scheduleLayout() {
      if (layoutFrame === undefined) layoutFrame = requestAnimationFrame(layout);
    }

    function updateFullscreen() {
      const active = fullscreenElement() || videoIsFullscreen();
      const label = text(active ? "exitFullscreen" : "fullscreen");
      if (active) toolbar.hidden = true;
      fullscreenButton.setAttribute("aria-label", label);
      fullscreenButton.title = `${label} (⌥F)`;
      scheduleLayout();
    }

    function setAngle(degrees) {
      angle = (degrees + 360) % 360;
      angleLabel.value = `${angle}°`;
      scheduleLayout();
    }

    async function toggleFullscreen() {
      status.textContent = "";
      try {
        if (fullscreenElement()) {
          const exit = document.exitFullscreen || document.webkitExitFullscreen;
          await exit.call(document);
        } else if (videoIsFullscreen()) {
          video.webkitExitFullscreen();
        } else {
          const enter = video.requestFullscreen || video.webkitEnterFullscreen;
          await enter.call(video);
        }
      } catch {
        status.textContent = text("fullscreenError");
        toolbar.hidden = false;
      }
    }

    function toggleTools() {
      toolbar.hidden = !toolbar.hidden;
      if (!toolbar.hidden) toolbar.querySelector("button").focus();
    }

    function setFixedControls(enabled) {
      video.toggleAttribute("data-hls-rotate-fixed-controls", enabled);
      fixedControlsButton.setAttribute("aria-pressed", String(enabled));
    }

    function toggleFixedControls() {
      setFixedControls(!video.hasAttribute("data-hls-rotate-fixed-controls"));
    }

    const actions = {
      left: () => setAngle(angle - 90),
      right: () => setAngle(angle + 90),
      reset: () => setAngle(0),
      fullscreen: toggleFullscreen,
      "fixed-controls": toggleFixedControls,
    };

    toolbar.addEventListener("click", (event) => {
      const action = event.target.closest("button")?.dataset.action;
      if (action) actions[action]();
    });

    const shortcuts = {
      ArrowLeft: actions.left,
      ArrowRight: actions.right,
      Digit0: actions.reset,
      KeyF: actions.fullscreen,
      KeyG: toggleTools,
      KeyC: fixedControlsAvailable ? toggleFixedControls : undefined,
    };

    window.addEventListener("keydown", (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          event.defaultPrevented || event.isComposing) return;

      // Physical keys work even when Option produces a symbol in the active layout.
      const action = shortcuts[event.code];
      if (!action || (action === toggleTools && videoIsFullscreen())) return;

      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) action();
    }, { capture: true });

    video.addEventListener("loadedmetadata", scheduleLayout);
    video.addEventListener("resize", scheduleLayout);
    video.addEventListener("webkitbeginfullscreen", updateFullscreen);
    video.addEventListener("webkitendfullscreen", updateFullscreen);
    video.addEventListener("webkitpresentationmodechanged", updateFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreen);
    document.addEventListener("webkitfullscreenchange", updateFullscreen);
    window.addEventListener("resize", scheduleLayout);
    updateFullscreen();
  }
})();
