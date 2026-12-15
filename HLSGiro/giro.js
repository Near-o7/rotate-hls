(() => {
  "use strict";

  if (window !== window.top || !/\.m3u8$/i.test(location.pathname)) return;

  const body = document.body;
  const video = body?.querySelector(":scope > video");
  if (!video || video.hasAttribute("data-hls-giro")) return;

  // WebKit's media document points its own video element at the document URL.
  const source = video.currentSrc || video.src;
  if (!source) return;
  const stream = new URL(source);
  stream.hash = "";
  const page = new URL(location.href);
  page.hash = "";
  if (stream.href !== page.href) return;

  function initialize() {
    if (!video.videoWidth || !video.videoHeight || video.hasAttribute("data-hls-giro")) return;
    video.removeEventListener("loadedmetadata", initialize);
    video.removeEventListener("resize", initialize);
    addRotationControls();
  }

  video.addEventListener("loadedmetadata", initialize);
  video.addEventListener("resize", initialize);
  initialize();

  function addRotationControls() {
    const marker = "data-hls-giro";
    document.documentElement.setAttribute(marker, "");
    video.setAttribute(marker, "");

    let angle = 0;
    let layoutFrame;
    const toolbar = document.createElement("div");
    toolbar.id = "hls-giro-tools";
    toolbar.hidden = true;
    toolbar.innerHTML = `
      <div class="controls" role="group" aria-label="Rotación del vídeo">
        <button type="button" data-action="left" aria-label="Girar 90° a la izquierda" title="Girar 90° a la izquierda (⌥←)">↶</button>
        <button type="button" data-action="right" aria-label="Girar 90° a la derecha" title="Girar 90° a la derecha (⌥→)">↷</button>
        <output aria-label="Ángulo de rotación">0°</output>
        <button type="button" data-action="reset" aria-label="Restablecer la orientación" title="Restablecer la orientación (⌥0)">⟲</button>
        <button type="button" data-action="fullscreen" aria-label="Pantalla completa" title="Pantalla completa (⌥F)">⛶</button>
        <button type="button" data-action="fixed-controls" title="Mantener los controles horizontales (⌥C)">Controles fijos</button>
      </div>
      <p class="status" role="status"></p>
    `;
    body.append(toolbar);

    const angleLabel = toolbar.querySelector("output");
    const status = toolbar.querySelector(".status");
    const fullscreenButton = toolbar.querySelector('[data-action="fullscreen"]');
    const fixedControlsButton = toolbar.querySelector('[data-action="fixed-controls"]');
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
        :host([data-hls-giro-rotated][data-hls-giro-fixed-controls]) .media-controls-container {
          transform-origin: center !important;
          transform: scale(calc(1 / var(--giro-scale)))
            rotate(calc(-1 * var(--giro-angle)))
            translate(calc(-1 * var(--giro-x)), calc(-1 * var(--giro-y))) !important;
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
      video.removeAttribute("data-hls-giro-rotated");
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

      video.style.setProperty("--giro-x", `${x}px`);
      video.style.setProperty("--giro-y", `${y}px`);
      video.style.setProperty("--giro-scale", wantedFit / currentFit);
      video.style.setProperty("--giro-angle", `${angle}deg`);
      video.setAttribute("data-hls-giro-rotated", "");
    }

    function scheduleLayout() {
      if (layoutFrame === undefined) layoutFrame = requestAnimationFrame(layout);
    }

    function updateFullscreen() {
      const active = fullscreenElement() || videoIsFullscreen();
      const label = active
        ? "Salir de pantalla completa"
        : "Pantalla completa";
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
        status.textContent = "Safari no pudo cambiar el modo de pantalla completa.";
        toolbar.hidden = false;
      }
    }

    function toggleTools() {
      toolbar.hidden = !toolbar.hidden;
      if (!toolbar.hidden) toolbar.querySelector("button").focus();
    }

    function setFixedControls(enabled) {
      video.toggleAttribute("data-hls-giro-fixed-controls", enabled);
      fixedControlsButton.setAttribute("aria-pressed", String(enabled));
    }

    function toggleFixedControls() {
      setFixedControls(!video.hasAttribute("data-hls-giro-fixed-controls"));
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
