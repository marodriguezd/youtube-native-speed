(() => {
  const S = globalThis.YTNativeSpeed;
  if (!S) return;

  const runtimeApi =
    typeof browser !== "undefined" && browser.runtime
      ? browser.runtime
      : typeof chrome !== "undefined" && chrome.runtime
        ? chrome.runtime
        : null;

  const storageOnChanged =
    typeof browser !== "undefined" && browser.storage && browser.storage.onChanged
      ? browser.storage.onChanged
      : typeof chrome !== "undefined" && chrome.storage && chrome.storage.onChanged
        ? chrome.storage.onChanged
        : null;

  const SPEED_LABEL_REGEX =
    /^(velocidad de reproducci[oó]n|playback speed|vitesse de lecture|wiedergabegeschwindigkeit|velocit[aà] di riproduzione|velocidade da reprodu[cç][aã]o|скорость воспроизведения|재생 속도|再生速度|播放速度|播放速率)$/i;

  const SPEED_SVG_PREFIXES = ["M12 1c1.44", "M10,8v8l6-4", "M10 8v8l6-4"];

  const MUTE_ICON_PATH =
    "M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51A8.8 8.8 0 0 0 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06a8.99 8.99 0 0 0 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4 9.91 6.09 12 8.18V4z";

  function createMuteIconSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", MUTE_ICON_PATH);
    svg.appendChild(path);
    return svg;
  }

  let settings = S.sanitizeSettings(S.DEFAULT_SETTINGS);

  const state = {
    targetRate: 1.0,
    applyingInternally: false,
    enforcingUntil: 0,
    allowNextExternalChangeUntil: 0,
    enforceBurstCount: 0,
    enforceBurstStart: 0,
    currentVideoId: null,
    wasAdPlaying: false,
    speedmasterActive: false,
    holdGestureActive: false,
    speedmasterReleaseTimers: [],
    saveTimer: null,
    bezelTimer: null,
    scanScheduled: false
  };

  const boundVideos = new WeakSet();
  const observedPlayers = new WeakSet();
  const observedSpeedmasters = new WeakSet();
  const upgradedPanels = new Set();

  function getLocale() {
    return document.documentElement.lang || navigator.language || "es";
  }

  function isShortsPath() {
    return /^\/shorts(\/|$)/.test(location.pathname);
  }

  function getVideoIdFromUrl() {
    try {
      const url = new URL(location.href);
      const v = url.searchParams.get("v");
      if (v) return v;
      const shortsMatch = url.pathname.match(/^\/shorts\/([^/?]+)/);
      if (shortsMatch) return shortsMatch[1];
      const embedMatch = url.pathname.match(/^\/embed\/([^/?]+)/);
      if (embedMatch) return embedMatch[1];
      const liveMatch = url.pathname.match(/^\/live\/([^/?]+)/);
      if (liveMatch) return liveMatch[1];
    } catch {
      // Ignore malformed URLs
    }
    return location.pathname + location.search;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function getPlayerContainer() {
    if (isShortsPath()) {
      const shortsPlayer = document.getElementById("shorts-player");
      if (shortsPlayer && isElementVisible(shortsPlayer)) return shortsPlayer;
      const activeReel = document.querySelector("ytd-reel-video-renderer[is-active] .html5-video-player");
      if (activeReel && isElementVisible(activeReel)) return activeReel;
      if (shortsPlayer) return shortsPlayer;
      if (activeReel) return activeReel;
      const anyReelPlayer = document.querySelector("ytd-reel-video-renderer .html5-video-player");
      if (anyReelPlayer) return anyReelPlayer;
    }

    const moviePlayer = document.getElementById("movie_player");
    if (moviePlayer && isElementVisible(moviePlayer)) return moviePlayer;

    const players = document.querySelectorAll(".html5-video-player");
    for (const p of players) {
      if (p.id !== "inline-preview-player" && isElementVisible(p)) return p;
    }
    return moviePlayer || players[0] || null;
  }

  function getActiveVideo() {
    const player = getPlayerContainer();
    if (player) {
      const mainVideo = player.querySelector("video.html5-main-video") || player.querySelector("video");
      if (mainVideo) return mainVideo;
    }

    if (isShortsPath()) {
      const activeShortsVideo =
        document.querySelector("ytd-reel-video-renderer[is-active] video") ||
        document.querySelector("ytd-reel-video-renderer video");
      if (activeShortsVideo) return activeShortsVideo;
    }

    const videos = document.querySelectorAll("video");
    for (const v of videos) {
      if (isElementVisible(v) && (v.currentSrc || v.src)) return v;
    }
    return videos[0] || null;
  }

  function isAdPlaying(player = getPlayerContainer()) {
    if (!player) return false;
    return (
      player.classList.contains("ad-showing") ||
      player.classList.contains("ad-interrupting")
    );
  }

  function isSpeedmasterActive(player = getPlayerContainer()) {
    if (!player) return false;
    const overlays = player.querySelectorAll(".ytp-speedmaster-useredu, .ytp-speedmaster-overlay");
    for (const el of overlays) {
      if (!el || el.hidden || el.getAttribute("aria-hidden") === "true") continue;
      const style = window.getComputedStyle(el);
      if (style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) > 0) {
        return true;
      }
    }
    return false;
  }

  function isSpeedmasterTarget(target) {
    if (!target || !target.closest) return false;
    const player = target.closest(".html5-video-player");
    if (!player || player.id === "inline-preview-player") return false;
    if (
      target.closest(
        ".ytp-chrome-bottom, .ytp-chrome-top, .ytp-settings-menu, .ytp-popup, .ytns-native-root, variable-speed-controller-view-model, yt-sheet-view-model, tp-yt-iron-dropdown, button, input, select, textarea, a"
      )
    ) {
      return false;
    }
    return true;
  }

  function clearSpeedmasterReleaseTimers() {
    for (const id of state.speedmasterReleaseTimers) {
      clearTimeout(id);
    }
    state.speedmasterReleaseTimers = [];
  }

  function beginHoldGesture() {
    if (state.holdGestureActive) return;
    state.holdGestureActive = true;
    clearSpeedmasterReleaseTimers();
  }

  function endHoldGesture() {
    const hadHold = state.holdGestureActive;
    state.holdGestureActive = false;
    if (!hadHold && !state.speedmasterActive) return;

    const checkRelease = () => {
      if (state.holdGestureActive) return;
      const player = getPlayerContainer();
      if (isSpeedmasterActive(player)) return;
      const wasActive = state.speedmasterActive;
      state.speedmasterActive = false;
      if (!wasActive || !settings.enabled) return;
      const video = getActiveVideo();
      if (video && !isAdPlaying(player) && Math.abs((video.playbackRate || 1) - state.targetRate) > 0.001) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 1200 });
      }
    };

    clearSpeedmasterReleaseTimers();
    state.speedmasterReleaseTimers.push(setTimeout(checkRelease, 90));
    state.speedmasterReleaseTimers.push(setTimeout(checkRelease, 280));
  }

  function isYoutubeUrl(rawUrl) {
    if (!rawUrl) return false;
    try {
      const host = new URL(rawUrl).hostname.toLowerCase();
      return (
        host === "youtube.com" ||
        host.endsWith(".youtube.com") ||
        host === "youtube-nocookie.com" ||
        host.endsWith(".youtube-nocookie.com")
      );
    } catch {
      return false;
    }
  }

  function getNavigationType() {
    try {
      if (typeof performance !== "undefined" && typeof performance.getEntriesByType === "function") {
        const nav = performance.getEntriesByType("navigation")[0];
        if (nav && nav.type) return nav.type;
      }
    } catch {
      // Ignore restricted performance API
    }
    return "navigate";
  }

  function readSessionRate() {
    try {
      if (typeof sessionStorage === "undefined") return null;
      const raw = sessionStorage.getItem(S.SESSION_RATE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const rate = S.clampRate(parsed?.rate, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
      const updatedAt = Number(parsed?.updatedAt);
      if (rate === null || !Number.isFinite(updatedAt)) return null;
      if (Date.now() - updatedAt > S.SESSION_RATE_TTL_MS) return null;
      return rate;
    } catch {
      return null;
    }
  }

  function writeSessionRate(rate) {
    try {
      if (typeof sessionStorage === "undefined") return;
      sessionStorage.setItem(
        S.SESSION_RATE_KEY,
        JSON.stringify({ rate, updatedAt: Date.now() })
      );
    } catch {
      // Ignore sandboxed iframe SecurityError
    }
  }

  function clearSessionRate() {
    try {
      if (typeof sessionStorage === "undefined") return;
      sessionStorage.removeItem(S.SESSION_RATE_KEY);
    } catch {
      // Ignore sandboxed iframe SecurityError
    }
  }

  function clearYoutubeSessionRate() {
    try {
      if (typeof sessionStorage === "undefined") return;
      sessionStorage.removeItem("yt-player-playback-rate");
    } catch {
      // Ignore sandboxed iframe SecurityError
    }
  }

  function resolveInitialSessionRate() {
    const saved = readSessionRate();
    if (saved === null) return null;
    const navType = getNavigationType();
    if (navType === "reload" || navType === "back_forward") {
      return saved;
    }
    if (navType === "navigate" && isYoutubeUrl(document.referrer)) {
      return saved;
    }
    return null;
  }

  function syncYoutubePlayerRate(player, rate) {
    if (!player || rate < 0.25 || rate > 2.0) return;
    try {
      const rawPlayer = player.wrappedJSObject || player;
      if (rawPlayer && typeof rawPlayer.setPlaybackRate === "function") {
        rawPlayer.setPlaybackRate(rate, true);
      }
    } catch {
      // Ignore Xray / sandbox issues
    }
  }

  function schedulePersistRate(rate) {
    if (settings.rememberMode === "off") {
      clearSessionRate();
      return;
    }
    if (settings.rememberMode === "session") {
      writeSessionRate(rate);
      return;
    }
    // rememberMode === "global"
    writeSessionRate(rate);
    if (state.saveTimer) clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => {
      state.saveTimer = null;
      S.saveSettings({ lastRate: rate });
    }, 250);
  }

  function applyRate(rawRate, options = {}) {
    const {
      persist = true,
      showBezel = false,
      fromUser = true,
      enforceMs = 2500
    } = options;

    const rate = S.clampRate(rawRate, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
    if (rate === null) return state.targetRate;

    state.targetRate = rate;
    if (fromUser) {
      state.enforcingUntil = Date.now() + enforceMs;
    }

    const player = getPlayerContainer();
    const video = getActiveVideo();

    if (video && !isAdPlaying(player)) {
      state.applyingInternally = true;
      try {
        if ("preservesPitch" in video) {
          video.preservesPitch = true;
        }
        if (rate >= 0.25 && rate <= 2.0) {
          syncYoutubePlayerRate(player, rate);
        }
        if (Math.abs(video.playbackRate - rate) > 0.0005) {
          video.playbackRate = rate;
        }
      } finally {
        state.applyingInternally = false;
      }
    }

    if (persist) {
      schedulePersistRate(rate);
    }

    syncAllUI(rate);

    if (showBezel) {
      triggerBezel(rate, player);
    }

    return rate;
  }

  function getCurrentRate() {
    const video = getActiveVideo();
    if (!settings.enabled && video) {
      return S.roundRate(video.playbackRate || 1);
    }
    return state.targetRate;
  }

  function triggerBezel(rate, player = getPlayerContainer()) {
    if (!player) return;
    let bezel = player.querySelector(":scope > .ytns-bezel");
    if (!bezel) {
      bezel = document.createElement("div");
      bezel.className = "ytns-bezel";
      bezel.setAttribute("aria-live", "polite");
      player.appendChild(bezel);
    }

    bezel.textContent = S.formatBezelRate(rate);
    bezel.classList.add("ytns-bezel-show");

    if (state.bezelTimer) clearTimeout(state.bezelTimer);
    state.bezelTimer = setTimeout(() => {
      bezel.classList.remove("ytns-bezel-show");
      state.bezelTimer = null;
    }, 650);
  }

  function canEnforceNow() {
    const now = Date.now();
    if (now - state.enforceBurstStart > 1000) {
      state.enforceBurstStart = now;
      state.enforceBurstCount = 0;
    }
    state.enforceBurstCount += 1;
    return state.enforceBurstCount <= 6;
  }

  function bindVideo(video) {
    if (!video || boundVideos.has(video)) return;
    boundVideos.add(video);

    video.addEventListener("ratechange", () => {
      if (state.applyingInternally) return;
      if (video !== getActiveVideo()) return;
      const player = video.closest(".html5-video-player") || getPlayerContainer();
      if (player && player.id === "inline-preview-player") return;
      if (isAdPlaying(player)) return;

      const actual = S.roundRate(video.playbackRate || 1);
      if (!settings.enabled) {
        state.targetRate = actual;
        syncAllUI(actual);
        return;
      }

      // Protect against Speedmaster (hold mouse / hold Space for temporary 2x),
      // including frame-1 fade-in and fade-out races.
      const overlayActive = isSpeedmasterActive(player);
      if (overlayActive || state.speedmasterActive || state.holdGestureActive) {
        if (Math.abs(actual - 2.0) <= 0.001 && Math.abs(state.targetRate - 2.0) > 0.001) {
          state.speedmasterActive = true;
          return;
        }
        if (state.speedmasterActive) {
          if (Math.abs(actual - state.targetRate) <= 0.001) {
            state.speedmasterActive = false;
          }
          return;
        }
        if (overlayActive) return;
      }

      if (Math.abs(actual - state.targetRate) <= 0.001) {
        syncAllUI(actual);
        return;
      }

      const now = Date.now();
      const allowExternal = now < state.allowNextExternalChangeUntil;
      const isOutOfYoutubeRange = state.targetRate > 2.0 || state.targetRate < 0.25;
      const shouldEnforce =
        !allowExternal && (isOutOfYoutubeRange || now < state.enforcingUntil);

      if (shouldEnforce && canEnforceNow()) {
        state.applyingInternally = true;
        try {
          if ("preservesPitch" in video) video.preservesPitch = true;
          video.playbackRate = state.targetRate;
        } finally {
          state.applyingInternally = false;
        }
        syncAllUI(state.targetRate);
        return;
      }

      // Defensive delayed check: if YouTube externally jumped to 2.0x without an
      // explicit native shortcut, verify Speedmaster didn't trigger right after.
      if (
        !allowExternal &&
        Math.abs(actual - 2.0) <= 0.001 &&
        Math.abs(state.targetRate - 2.0) > 0.001
      ) {
        const prevTarget = state.targetRate;
        setTimeout(() => {
          if (isSpeedmasterActive(player) || state.holdGestureActive || state.speedmasterActive) {
            state.speedmasterActive = true;
            return;
          }
          if (
            settings.enabled &&
            state.targetRate === prevTarget &&
            Math.abs((video.playbackRate || 1) - 2.0) <= 0.001 &&
            !isAdPlaying(player)
          ) {
            state.targetRate = 2.0;
            schedulePersistRate(2.0);
            syncAllUI(2.0);
          }
        }, 120);
        return;
      }

      state.targetRate = actual;
      schedulePersistRate(actual);
      syncAllUI(actual);
    });

    const onMediaReady = () => {
      if (!settings.enabled) return;
      if (video !== getActiveVideo()) return;
      syncNavigationVideoId();
      const player = video.closest(".html5-video-player") || getPlayerContainer();
      if (player && player.id === "inline-preview-player") return;
      if (isAdPlaying(player) || state.speedmasterActive || state.holdGestureActive || isSpeedmasterActive(player)) {
        return;
      }
      if (Math.abs((video.playbackRate || 1) - state.targetRate) > 0.001) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 2500 });
      }
    };

    video.addEventListener("loadedmetadata", onMediaReady);
    video.addEventListener("loadeddata", onMediaReady);
    video.addEventListener("play", onMediaReady);

    // If a newly discovered active player video (e.g. SPA switch to Shorts) is already ready
    // during an active session or navigation enforcement window, apply targetRate immediately.
    if (settings.enabled && video === getActiveVideo()) {
      const player = video.closest(".html5-video-player") || getPlayerContainer();
      if (
        (!player || player.id !== "inline-preview-player") &&
        !isAdPlaying(player) &&
        !state.speedmasterActive &&
        !state.holdGestureActive &&
        !isSpeedmasterActive(player) &&
        Math.abs((video.playbackRate || 1) - state.targetRate) > 0.001 &&
        (state.targetRate !== 1.0 || Date.now() < state.enforcingUntil)
      ) {
        applyRate(state.targetRate, { persist: false, fromUser: false, enforceMs: 2500 });
      }
    }
  }

  function handleSpeedmasterMutation(player) {
    const nowAd = isAdPlaying(player);
    const nowSpeedmaster = isSpeedmasterActive(player);

    if (state.speedmasterActive && !nowSpeedmaster && !state.holdGestureActive && settings.enabled) {
      state.speedmasterActive = false;
      const video = getActiveVideo();
      if (video && !nowAd && Math.abs((video.playbackRate || 1) - state.targetRate) > 0.001) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 1200 });
      }
    }

    if (nowSpeedmaster) {
      state.speedmasterActive = true;
    }
  }

  function observePlayerSpeedmasters(player) {
    if (!player) return;
    const overlays = player.querySelectorAll(".ytp-speedmaster-useredu, .ytp-speedmaster-overlay");
    for (const overlay of overlays) {
      if (observedSpeedmasters.has(overlay)) continue;
      observedSpeedmasters.add(overlay);
      const smObserver = new MutationObserver(() => handleSpeedmasterMutation(player));
      smObserver.observe(overlay, {
        attributes: true,
        attributeFilter: ["style", "class", "hidden", "aria-hidden"],
        subtree: false
      });
    }
  }

  function observePlayer(player) {
    if (!player) return;
    observePlayerSpeedmasters(player);
    if (observedPlayers.has(player)) return;
    observedPlayers.add(player);

    state.wasAdPlaying = isAdPlaying(player);
    if (isSpeedmasterActive(player)) {
      state.speedmasterActive = true;
    }

    const observer = new MutationObserver(() => {
      const nowAd = isAdPlaying(player);

      if (state.wasAdPlaying && !nowAd && settings.enabled) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 2500 });
      }

      handleSpeedmasterMutation(player);
      state.wasAdPlaying = nowAd;
    });

    observer.observe(player, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: false
    });
  }

  function stopHoldRepeat(holdState) {
    if (holdState.timeout) {
      clearTimeout(holdState.timeout);
      holdState.timeout = null;
    }
    if (holdState.interval) {
      clearInterval(holdState.interval);
      holdState.interval = null;
    }
  }

  function bindIncrementButton(button, getDelta) {
    const holdState = { timeout: null, interval: null, didHold: false };

    const fire = () => {
      const delta = getDelta();
      const base = getCurrentRate();
      const minBound = Math.min(settings.minSpeed, state.targetRate);
      const maxBound = Math.max(settings.maxSpeed, state.targetRate);
      const target = S.clampRate(S.roundRate(base + delta), minBound, maxBound);
      if (target !== null) {
        applyRate(target, { persist: true, fromUser: true });
      }
    };

    button.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      holdState.didHold = false;
      fire();
      holdState.timeout = setTimeout(() => {
        holdState.didHold = true;
        holdState.interval = setInterval(fire, 75);
      }, 360);
    });

    const endHold = (e) => {
      e.stopPropagation();
      stopHoldRepeat(holdState);
    };

    button.addEventListener("pointerup", endHold);
    button.addEventListener("pointerleave", endHold);
    button.addEventListener("pointercancel", endHold);

    button.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.detail === 0) {
        // Keyboard Enter/Space activation
        fire();
      }
    });
  }

  function createNativePanelRoot(variant = "default") {
    const isCompact = variant === "compact" || variant === true;
    const isShorts = variant === "shorts";
    const root = document.createElement("div");
    root.className = isShorts
      ? "ytns-native-root ytns-shorts"
      : isCompact
        ? "ytns-native-root ytns-compact"
        : "ytns-native-root";

    if (isShorts) {
      root.addEventListener("click", (e) => {
        e.stopPropagation();
      });
    }

    // 1. Speed centerpiece (click to edit directly to any value)
    const displayContainer = document.createElement("div");
    displayContainer.className = "ytp-speed-display-container";

    const display = document.createElement("div");
    display.className = "ytp-variable-speed-panel-display ytns-display-wrap";
    display.setAttribute("aria-live", "polite");

    const speedBtn = document.createElement("button");
    speedBtn.type = "button";
    speedBtn.className = "ytns-speed-button";
    speedBtn.title = "Haz clic para escribir cualquier velocidad (0.1x – 16x)";

    const speedInput = document.createElement("input");
    speedInput.type = "text";
    speedInput.inputMode = "decimal";
    speedInput.className = "ytns-speed-input";
    speedInput.setAttribute("aria-label", "Escribir velocidad personalizada");
    speedInput.autocomplete = "off";
    speedInput.spellcheck = false;

    const muteHint = document.createElement("span");
    muteHint.className = "ytns-mute-hint";
    muteHint.title = "Firefox / Zen / Floorp silencia el audio fuera de 0.25x – 4.00x";
    muteHint.appendChild(createMuteIconSvg());

    const openEditor = (e) => {
      e.preventDefault();
      e.stopPropagation();
      display.classList.add("ytns-editing");
      speedInput.value = String(getCurrentRate());
      speedInput.focus();
      speedInput.select();
    };

    const closeEditor = (commit) => {
      if (!display.classList.contains("ytns-editing")) return;
      display.classList.remove("ytns-editing");
      if (commit) {
        const parsed = S.clampRate(speedInput.value, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
        if (parsed !== null) {
          applyRate(parsed, { persist: true, fromUser: true });
        }
      }
    };

    speedBtn.addEventListener("click", openEditor);

    const stopKeyBubble = (e) => {
      e.stopPropagation();
    };

    speedInput.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        closeEditor(true);
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        closeEditor(false);
        speedBtn.focus();
      }
    });
    speedInput.addEventListener("keyup", stopKeyBubble);
    speedInput.addEventListener("keypress", stopKeyBubble);
    speedInput.addEventListener("click", (e) => e.stopPropagation());
    speedInput.addEventListener("blur", () => closeEditor(true));

    display.append(speedBtn, speedInput, muteHint);
    displayContainer.appendChild(display);

    // 2. Slider row (- button, native range slider, + button)
    const sliderRow = document.createElement("div");
    sliderRow.className = "ytp-variable-speed-panel-slider-container";

    const decBtn = document.createElement("button");
    decBtn.type = "button";
    decBtn.className =
      "ytp-button ytp-variable-speed-panel-button ytp-variable-speed-panel-increment-button";
    decBtn.setAttribute("aria-label", "Reducir velocidad");
    const decSpan = document.createElement("span");
    decSpan.textContent = "−";
    decBtn.appendChild(decSpan);

    const incBtn = document.createElement("button");
    incBtn.type = "button";
    incBtn.className =
      "ytp-button ytp-variable-speed-panel-button ytp-variable-speed-panel-increment-button";
    incBtn.setAttribute("aria-label", "Aumentar velocidad");
    const incSpan = document.createElement("span");
    incSpan.textContent = "+";
    incBtn.appendChild(incSpan);

    bindIncrementButton(decBtn, () => -settings.step);
    bindIncrementButton(incBtn, () => settings.step);

    const sliderSection = document.createElement("div");
    sliderSection.className = "ytp-input-slider-section";

    const slider = document.createElement("input");
    slider.type = "range";
    slider.className = "ytp-input-slider ytp-speedslider ytp-varispeed-input-slider ytns-slider";
    slider.setAttribute("aria-label", "Velocidad de reproducción");

    slider.addEventListener("input", (e) => {
      e.stopPropagation();
      const val = S.clampRate(slider.value, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
      if (val !== null) {
        applyRate(val, { persist: true, fromUser: true });
      }
    });

    slider.addEventListener("change", (e) => {
      e.stopPropagation();
    });

    slider.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    slider.addEventListener("keydown", (e) => {
      if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === "ArrowUp" ||
        e.key === "ArrowDown"
      ) {
        e.stopPropagation();
      }
    });

    sliderSection.appendChild(slider);
    sliderRow.append(decBtn, sliderSection, incBtn);

    // Wheel scroll fine adjustment over display & slider row (and full popover on Shorts so
    // scrolling the wheel inside the Shorts speed popup never flips to the next Short)
    const onWheel = (e) => {
      if (isShorts) {
        e.stopPropagation();
      }
      if (!settings.wheelEnabled) return;
      if (display.classList.contains("ytns-editing")) return;
      e.preventDefault();
      e.stopPropagation();
      const direction = e.deltaY < 0 || e.deltaX > 0 ? 1 : -1;
      const base = getCurrentRate();
      const next = S.clampRate(
        S.roundRate(base + direction * settings.step),
        S.MIN_ALLOWED_RATE,
        Math.max(settings.maxSpeed, state.targetRate)
      );
      if (next !== null) {
        applyRate(next, { persist: true, fromUser: true });
      }
    };

    if (isShorts) {
      root.addEventListener("wheel", onWheel, { passive: false });
    } else {
      displayContainer.addEventListener("wheel", onWheel, { passive: false });
      sliderRow.addEventListener("wheel", onWheel, { passive: false });
    }

    // 3. Preset chips row
    const chipsRow = document.createElement("div");
    chipsRow.className = "ytp-variable-speed-panel-chips ytns-chips";

    root.append(displayContainer, sliderRow, chipsRow);

    const controller = {
      root,
      display,
      speedBtn,
      speedInput,
      muteHint,
      slider,
      chipsRow,
      lastPresetsKey: ""
    };

    root._ytnsController = controller;
    syncPanelController(controller, getCurrentRate());
    return controller;
  }

  function renderPresetChips(controller) {
    const key = `${settings.presets.join(",")}|${getLocale()}`;
    if (controller.lastPresetsKey === key) return;
    controller.lastPresetsKey = key;

    const { chipsRow } = controller;
    chipsRow.textContent = "";
    chipsRow.classList.toggle("ytns-chips-wrap", settings.presets.length > 6);

    const locale = getLocale();
    for (const preset of settings.presets) {
      const wrapper = document.createElement("div");
      wrapper.className = "ytp-variable-speed-panel-preset-button-wrapper";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className =
        "ytp-button ytp-variable-speed-panel-preset-button ytp-variable-speed-panel-button";
      btn.dataset.ytnsRate = String(preset);

      const labelSpan = document.createElement("span");
      labelSpan.textContent = S.formatChipRate(preset, locale);
      btn.appendChild(labelSpan);

      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyRate(preset, { persist: true, fromUser: true });
      });

      wrapper.appendChild(btn);

      if (Math.abs(preset - 1) < 0.005) {
        const sub = document.createElement("div");
        sub.className = "ytp-variable-speed-panel-preset-button-label-text";
        sub.textContent = "Normal";
        wrapper.appendChild(sub);
      }

      chipsRow.appendChild(wrapper);
    }
  }

  function syncPanelController(controller, rate) {
    if (!controller || !controller.root.isConnected) return;

    renderPresetChips(controller);

    const sliderMin = Math.min(settings.minSpeed, rate);
    const sliderMax = Math.max(settings.maxSpeed, rate);

    controller.slider.min = String(sliderMin);
    controller.slider.max = String(sliderMax);
    controller.slider.step = String(settings.step);
    controller.slider.value = String(rate);

    const pct = S.computeGradientPercent(rate, sliderMin, sliderMax);
    controller.slider.style.setProperty("--yt-slider-shape-gradient-percent", `${pct}%`);
    controller.slider.setAttribute("aria-valuemin", String(sliderMin));
    controller.slider.setAttribute("aria-valuemax", String(sliderMax));
    controller.slider.setAttribute("aria-valuenow", String(rate));
    controller.slider.setAttribute("aria-valuetext", S.formatDisplayRate(rate));

    if (!controller.display.classList.contains("ytns-editing")) {
      controller.speedBtn.textContent = S.formatDisplayRate(rate);
    }

    controller.muteHint.classList.toggle("ytns-visible", S.isAudioMutedByEngine(rate));

    const chipButtons = controller.chipsRow.querySelectorAll("button[data-ytns-rate]");
    for (const btn of chipButtons) {
      const chipRate = Number(btn.dataset.ytnsRate);
      const isActive = Math.abs(chipRate - rate) < 0.005;
      btn.classList.toggle("ytns-chip-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    }
  }

  function adjustPanelHeightIfWrapped(panelEl) {
    if (!panelEl) return;
    if (settings.presets.length <= 6) return;
    const panel = panelEl.closest(".ytp-panel");
    const menu = panelEl.closest(".ytp-settings-menu");
    if (panel) {
      panel.style.height = "auto";
    }
    if (menu) {
      menu.style.height = "auto";
      menu.style.maxHeight = "none";
    }
  }

  function upgradeVariableSpeedPanel(panelEl) {
    if (!panelEl || !settings.enabled) return;
    if (panelEl.querySelector(":scope > .ytns-native-root")) {
      const existing = panelEl.querySelector(":scope > .ytns-native-root")._ytnsController;
      syncPanelController(existing, getCurrentRate());
      adjustPanelHeightIfWrapped(panelEl);
      return;
    }

    for (const child of Array.from(panelEl.children)) {
      child.setAttribute("data-ytns-hidden", "true");
    }

    const controller = createNativePanelRoot("default");
    panelEl.appendChild(controller.root);
    upgradedPanels.add(panelEl);
    adjustPanelHeightIfWrapped(panelEl);
  }

  function upgradeShortsSpeedPanel(panelEl) {
    if (!panelEl || !settings.enabled) return;
    const existingRoot = panelEl.querySelector(":scope > .ytns-native-root");
    if (existingRoot) {
      syncPanelController(existingRoot._ytnsController, getCurrentRate());
      return;
    }

    for (const child of Array.from(panelEl.children)) {
      child.setAttribute("data-ytns-hidden", "true");
    }

    const controller = createNativePanelRoot("shorts");
    panelEl.appendChild(controller.root);
    upgradedPanels.add(panelEl);
  }

  function upgradeClassicSpeedSlider(sliderComp) {
    if (!sliderComp || !settings.enabled) return;
    if (sliderComp.closest(".ytp-variable-speed-panel-content")) return;
    if (sliderComp.querySelector(":scope > .ytns-native-root")) {
      const existing = sliderComp.querySelector(":scope > .ytns-native-root")._ytnsController;
      syncPanelController(existing, getCurrentRate());
      return;
    }

    for (const child of Array.from(sliderComp.children)) {
      child.setAttribute("data-ytns-hidden", "true");
    }

    const controller = createNativePanelRoot("compact");
    sliderComp.appendChild(controller.root);
    upgradedPanels.add(sliderComp);
  }

  function upgradeClassicSpeedMenu(panel) {
    if (!panel || !settings.enabled) return;
    if (panel.querySelector(".ytp-variable-speed-panel-content")) return;
    if (panel.querySelector(".ytp-speedslider-component")) return;

    const title = panel.querySelector(".ytp-panel-title");
    if (!title || !SPEED_LABEL_REGEX.test(title.textContent.trim())) return;

    const menu = panel.querySelector(".ytp-panel-menu");
    if (!menu) return;

    if (menu.querySelector(":scope > .ytns-native-root")) {
      const existing = menu.querySelector(":scope > .ytns-native-root")._ytnsController;
      syncPanelController(existing, getCurrentRate());
      return;
    }

    for (const child of Array.from(menu.children)) {
      child.setAttribute("data-ytns-hidden", "true");
    }

    const controller = createNativePanelRoot("default");
    menu.appendChild(controller.root);
    upgradedPanels.add(menu);
    adjustPanelHeightIfWrapped(menu);
  }

  function restoreAllPanels() {
    for (const panelEl of Array.from(upgradedPanels)) {
      if (!panelEl.isConnected) {
        upgradedPanels.delete(panelEl);
        continue;
      }
      const root = panelEl.querySelector(":scope > .ytns-native-root");
      if (root) root.remove();
      for (const child of Array.from(panelEl.children)) {
        if (child.getAttribute("data-ytns-hidden") === "true") {
          child.removeAttribute("data-ytns-hidden");
        }
      }
      upgradedPanels.delete(panelEl);
    }
  }

  function isSpeedMenuItem(item) {
    const svgPath = item.querySelector("svg path");
    if (svgPath) {
      const d = svgPath.getAttribute("d") || "";
      if (SPEED_SVG_PREFIXES.some((prefix) => d.startsWith(prefix))) {
        return true;
      }
    }
    const label = item.querySelector(".ytp-menuitem-label");
    if (label && SPEED_LABEL_REGEX.test(label.textContent.trim())) {
      return true;
    }
    return false;
  }

  function isShortsSpeedMenuItem(item) {
    const svgPath = item.querySelector("svg path");
    if (svgPath) {
      const d = svgPath.getAttribute("d") || "";
      if (SPEED_SVG_PREFIXES.some((prefix) => d.startsWith(prefix))) {
        return true;
      }
    }
    const title = item.querySelector(".ytListItemViewModelTitle");
    if (title && SPEED_LABEL_REGEX.test(title.textContent.trim())) {
      return true;
    }
    return false;
  }

  function formatShortsMenuRate(rate, normalLabel = "Normal") {
    const num = S.roundRate(Number(rate) || 1);
    if (Math.abs(num - 1) < 0.005) return normalLabel;
    return S.formatDisplayRate(num);
  }

  function syncMainSettingsRow(rate) {
    if (!settings.enabled) return;
    const menus = document.querySelectorAll(".ytp-settings-menu .ytp-menuitem");
    for (const item of menus) {
      if (!isSpeedMenuItem(item)) continue;
      const content = item.querySelector(".ytp-menuitem-content");
      if (!content) continue;
      const formatted = S.formatMenuRate(rate, "Normal");
      if (content.textContent.trim() !== formatted) {
        content.textContent = formatted;
      }
    }

    const sheetItems = document.querySelectorAll("yt-list-item-view-model");
    for (const item of sheetItems) {
      if (!isShortsSpeedMenuItem(item)) continue;
      const trailing = item.querySelector(
        ".ytListItemViewModelTrailingSelectionText, .ytListItemViewModelSelectionText"
      );
      if (!trailing) continue;
      const currentText = trailing.textContent.trim();
      if (!item.dataset.ytnsNormalLabel && currentText && !/\d/.test(currentText)) {
        item.dataset.ytnsNormalLabel = currentText;
      }
      const normalLabel = item.dataset.ytnsNormalLabel || "Normal";
      const formatted = formatShortsMenuRate(rate, normalLabel);
      if (currentText !== formatted) {
        trailing.textContent = formatted;
      }
    }
  }

  function syncAllUI(rate) {
    for (const panelEl of Array.from(upgradedPanels)) {
      if (!panelEl.isConnected) {
        upgradedPanels.delete(panelEl);
        continue;
      }
      const root = panelEl.querySelector(":scope > .ytns-native-root");
      if (root && root._ytnsController) {
        syncPanelController(root._ytnsController, rate);
      }
    }
    syncMainSettingsRow(rate);
  }

  function scanDom() {
    state.scanScheduled = false;
    syncNavigationVideoId();

    const player = getPlayerContainer();
    if (player) observePlayer(player);

    const video = getActiveVideo();
    if (video) bindVideo(video);

    if (!settings.enabled) {
      restoreAllPanels();
      return;
    }

    const modernPanels = document.querySelectorAll(".ytp-variable-speed-panel-content");
    for (const panel of modernPanels) {
      upgradeVariableSpeedPanel(panel);
    }

    const shortsPanels = document.querySelectorAll(
      "variable-speed-controller-view-model, .ytwVariableSpeedControllerViewModelHost"
    );
    for (const panel of shortsPanels) {
      upgradeShortsSpeedPanel(panel);
    }

    const classicSliders = document.querySelectorAll(".ytp-speedslider-component");
    for (const comp of classicSliders) {
      upgradeClassicSpeedSlider(comp);
    }

    const settingsPanels = document.querySelectorAll(".ytp-settings-menu .ytp-panel");
    for (const panel of settingsPanels) {
      upgradeClassicSpeedMenu(panel);
    }

    syncMainSettingsRow(getCurrentRate());
  }

  function scheduleScan() {
    if (state.scanScheduled) return;
    state.scanScheduled = true;
    requestAnimationFrame(scanDom);
  }

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (target.isContentEditable) return true;
    return Boolean(target.closest && target.closest("[contenteditable='true']"));
  }

  function handleKeydown(e) {
    if (!settings.enabled) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (isTypingTarget(e.target)) return;

    const isIncrease =
      (e.shiftKey && e.code === "Period") || e.key === ">";
    const isDecrease =
      (e.shiftKey && e.code === "Comma") || e.key === "<";

    if (!isIncrease && !isDecrease) return;

    const video = getActiveVideo();
    if (!video || !isElementVisible(video)) return;

    if (!settings.shortcutsEnabled) {
      // Let YouTube's native shortcut take effect without fighting it
      state.allowNextExternalChangeUntil = Date.now() + 500;
      return;
    }

    e.preventDefault();
    e.stopImmediatePropagation();

    const delta = isIncrease ? settings.shortcutStep : -settings.shortcutStep;
    const base = getCurrentRate();
    const minBound = Math.min(settings.minSpeed, state.targetRate);
    const maxBound = Math.max(settings.maxSpeed, state.targetRate);
    const next = S.clampRate(S.roundRate(base + delta), minBound, maxBound);
    if (next !== null) {
      applyRate(next, { persist: true, showBezel: true, fromUser: true });
    }
  }

  function syncNavigationVideoId() {
    const nextId = getVideoIdFromUrl();
    if (nextId === state.currentVideoId) return false;
    state.currentVideoId = nextId;
    state.speedmasterActive = false;
    state.enforceBurstCount = 0;
    if (settings.enabled) {
      if (settings.rememberMode === "off") {
        state.targetRate = 1.0;
        clearSessionRate();
        clearYoutubeSessionRate();
        syncAllUI(1.0);
      } else if (settings.rememberMode === "session" && state.targetRate !== 1.0) {
        // Keep active session timestamp fresh while navigating within YouTube
        writeSessionRate(state.targetRate);
      }
      state.enforcingUntil = Date.now() + 3000;
    }
    return true;
  }

  function handleNavigation() {
    syncNavigationVideoId();
    scheduleScan();
    setTimeout(() => {
      if (!settings.enabled) return;
      const video = getActiveVideo();
      const player = getPlayerContainer();
      if (
        video &&
        (!player || player.id !== "inline-preview-player") &&
        !isAdPlaying(player) &&
        !state.speedmasterActive &&
        !state.holdGestureActive &&
        !isSpeedmasterActive(player) &&
        Math.abs((video.playbackRate || 1) - state.targetRate) > 0.001
      ) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 2500 });
      }
    }, 350);
  }

  function setupMessaging() {
    if (!runtimeApi || !runtimeApi.onMessage) return;
    runtimeApi.onMessage.addListener((msg, _sender, sendResponse) => {
      if (!msg || typeof msg !== "object") return;

      const video = getActiveVideo();
      const isTopFrame = window === window.top;
      if (!isTopFrame && !video) return;

      if (msg.type === "YTNS_GET_STATE") {
        sendResponse({
          hasVideo: Boolean(video),
          rate: getCurrentRate(),
          audioMutedWarning: S.isAudioMutedByEngine(getCurrentRate()),
          settings
        });
        return;
      }

      if (msg.type === "YTNS_SET_RATE") {
        if (!video) return;
        const rate = applyRate(msg.rate, {
          persist: true,
          showBezel: Boolean(msg.showBezel),
          fromUser: true
        });
        sendResponse({
          ok: true,
          rate,
          audioMutedWarning: S.isAudioMutedByEngine(rate)
        });
        return;
      }

      if (msg.type === "YTNS_RESET_SESSION") {
        clearSessionRate();
        clearYoutubeSessionRate();
        const rate = video
          ? applyRate(1.0, { persist: false, showBezel: false, fromUser: true })
          : 1.0;
        if (!video) {
          state.targetRate = 1.0;
          syncAllUI(1.0);
        }
        sendResponse({
          ok: true,
          rate,
          audioMutedWarning: S.isAudioMutedByEngine(rate)
        });
      }
    });
  }

  async function init() {
    settings = await S.loadSettings();
    state.currentVideoId = getVideoIdFromUrl();

    if (!settings.enabled) {
      const video = getActiveVideo();
      state.targetRate = video ? S.roundRate(video.playbackRate || 1) : 1.0;
    } else if (settings.rememberMode === "global") {
      state.targetRate = settings.lastRate;
    } else if (settings.rememberMode === "session") {
      const sessionRate = resolveInitialSessionRate();
      if (sessionRate !== null) {
        state.targetRate = sessionRate;
      } else {
        state.targetRate = 1.0;
        clearSessionRate();
        clearYoutubeSessionRate();
      }
    } else {
      state.targetRate = 1.0;
      clearSessionRate();
      clearYoutubeSessionRate();
    }

    setupMessaging();

    if (storageOnChanged) {
      storageOnChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;
        const patch = {};
        for (const [k, v] of Object.entries(changes)) {
          patch[k] = v.newValue;
        }
        const prevEnabled = settings.enabled;
        if ("rememberSpeed" in patch && !("rememberMode" in patch)) {
          patch.rememberMode = patch.rememberSpeed ? "session" : "off";
        }
        settings = S.sanitizeSettings({ ...settings, ...patch });

        if (!settings.enabled && prevEnabled) {
          restoreAllPanels();
        } else if (settings.enabled) {
          if (settings.rememberMode === "off") {
            clearSessionRate();
          }
          scheduleScan();
          syncAllUI(getCurrentRate());
        }
      });
    }

    window.addEventListener("keydown", handleKeydown, true);
    window.addEventListener("yt-navigate-finish", handleNavigation);
    window.addEventListener("yt-page-data-updated", handleNavigation);
    window.addEventListener("popstate", handleNavigation);

    // Track hold-to-2x (Speedmaster) gestures accurately across mouse, touch, and Spacebar
    window.addEventListener(
      "pointerdown",
      (e) => {
        if (e.button !== 0) return;
        if (isSpeedmasterTarget(e.target)) {
          beginHoldGesture();
        }
      },
      true
    );
    window.addEventListener(
      "touchstart",
      (e) => {
        if (isSpeedmasterTarget(e.target)) {
          beginHoldGesture();
        }
      },
      true
    );
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.code !== "Space" || e.ctrlKey || e.altKey || e.metaKey) return;
        if (isTypingTarget(e.target)) return;
        const video = getActiveVideo();
        if (video && isElementVisible(video)) {
          beginHoldGesture();
        }
      },
      true
    );
    window.addEventListener("pointerup", endHoldGesture, true);
    window.addEventListener("pointercancel", endHoldGesture, true);
    window.addEventListener("touchend", endHoldGesture, true);
    window.addEventListener("touchcancel", endHoldGesture, true);
    window.addEventListener("contextmenu", endHoldGesture, true);
    window.addEventListener(
      "keyup",
      (e) => {
        if (!e || !e.code || e.code === "Space") {
          endHoldGesture();
        }
      },
      true
    );
    window.addEventListener("blur", endHoldGesture);

    document.addEventListener(
      "click",
      (e) => {
        if (
          e.target &&
          e.target.closest &&
          e.target.closest(
            ".ytp-settings-button, .ytp-panel-back-button, .ytp-menuitem, yt-list-item-view-model, [role='menuitem'], ytd-reel-video-renderer button, #shorts-container button"
          )
        ) {
          scheduleScan();
          setTimeout(scheduleScan, 80);
          setTimeout(scheduleScan, 220);
        }
      },
      true
    );

    const domObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.addedNodes.length > 0) {
          scheduleScan();
          return;
        }
      }
    });

    if (document.body) {
      domObserver.observe(document.body, { childList: true, subtree: true });
    }

    scanDom();

    if (settings.enabled) {
      const video = getActiveVideo();
      const player = getPlayerContainer();
      if (state.targetRate !== 1.0) {
        applyRate(state.targetRate, { persist: false, fromUser: true, enforceMs: 3000 });
      } else {
        state.enforcingUntil = Date.now() + 2500;
        if (
          video &&
          (!player || player.id !== "inline-preview-player") &&
          !isAdPlaying(player) &&
          Math.abs((video.playbackRate || 1) - 1.0) > 0.001
        ) {
          applyRate(1.0, { persist: false, fromUser: false, enforceMs: 2500 });
        }
      }
    }
  }

  init();
})();
