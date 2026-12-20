(() => {
  const S = globalThis.YTNativeSpeed;
  if (!S) return;

  const isPromiseBrowser = typeof browser !== "undefined" && Boolean(browser.tabs);
  const tabsApi = isPromiseBrowser
    ? browser.tabs
    : typeof chrome !== "undefined" && chrome.tabs
      ? chrome.tabs
      : null;
  const runtimeApi = isPromiseBrowser
    ? browser.runtime
    : typeof chrome !== "undefined" && chrome.runtime
      ? chrome.runtime
      : null;

  function queryActiveTab() {
    if (!tabsApi) return Promise.resolve(null);
    const query = { active: true, currentWindow: true };
    if (isPromiseBrowser) {
      return tabsApi.query(query).then((tabs) => tabs[0] || null);
    }
    return new Promise((resolve) => {
      try {
        const maybe = tabsApi.query(query, (tabs) => {
          if (runtimeApi && runtimeApi.lastError) {
            resolve(null);
          } else {
            resolve((tabs && tabs[0]) || null);
          }
        });
        if (maybe && typeof maybe.then === "function") {
          maybe.then((tabs) => resolve((tabs && tabs[0]) || null), () => resolve(null));
        }
      } catch {
        resolve(null);
      }
    });
  }

  function sendTabMessage(tabId, message) {
    if (!tabsApi) return Promise.resolve(null);
    if (isPromiseBrowser) {
      return tabsApi.sendMessage(tabId, message);
    }
    return new Promise((resolve, reject) => {
      try {
        const maybe = tabsApi.sendMessage(tabId, message, (resp) => {
          if (runtimeApi && runtimeApi.lastError) {
            reject(new Error(runtimeApi.lastError.message));
          } else {
            resolve(resp);
          }
        });
        if (maybe && typeof maybe.then === "function") {
          maybe.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  const els = {
    enabledToggle: document.getElementById("enabledToggle"),
    liveControls: document.getElementById("liveControls"),
    noVideoHint: document.getElementById("noVideoHint"),
    liveMutePill: document.getElementById("liveMutePill"),
    liveRateInput: document.getElementById("liveRateInput"),
    liveDecBtn: document.getElementById("liveDecBtn"),
    liveIncBtn: document.getElementById("liveIncBtn"),
    liveSlider: document.getElementById("liveSlider"),
    liveChips: document.getElementById("liveChips"),
    maxSpeedInput: document.getElementById("maxSpeedInput"),
    maxSpeedQuick: document.getElementById("maxSpeedQuick"),
    stepSelect: document.getElementById("stepSelect"),
    presetsInput: document.getElementById("presetsInput"),
    rememberModeSelect: document.getElementById("rememberModeSelect"),
    shortcutsToggle: document.getElementById("shortcutsToggle"),
    wheelToggle: document.getElementById("wheelToggle"),
    resetBtn: document.getElementById("resetBtn"),
    statusText: document.getElementById("statusText")
  };

  let settings = S.sanitizeSettings(S.DEFAULT_SETTINGS);
  let activeTabId = null;
  let currentRate = 1.0;
  let statusTimer = null;

  function showStatus(msg) {
    els.statusText.textContent = msg;
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.statusText.textContent = "";
    }, 1500);
  }

  function renderSettingsForm() {
    els.enabledToggle.checked = settings.enabled;
    els.maxSpeedInput.value = String(settings.maxSpeed);

    const stepStr = String(settings.step);
    const hasOption = Array.from(els.stepSelect.options).some((o) => o.value === stepStr);
    els.stepSelect.value = hasOption ? stepStr : "0.05";

    els.presetsInput.value = settings.presets.join(", ");
    els.rememberModeSelect.value = settings.rememberMode;
    els.shortcutsToggle.checked = settings.shortcutsEnabled;
    els.wheelToggle.checked = settings.wheelEnabled;

    for (const btn of els.maxSpeedQuick.querySelectorAll("button[data-max]")) {
      const val = Number(btn.dataset.max);
      btn.classList.toggle("active", Math.abs(val - settings.maxSpeed) < 0.005);
    }
  }

  function renderLiveControls() {
    const sliderMin = Math.min(settings.minSpeed, currentRate);
    const sliderMax = Math.max(settings.maxSpeed, currentRate);

    els.liveSlider.min = String(sliderMin);
    els.liveSlider.max = String(sliderMax);
    els.liveSlider.step = String(settings.step);
    els.liveSlider.value = String(currentRate);

    const pct = S.computeGradientPercent(currentRate, sliderMin, sliderMax);
    els.liveSlider.style.setProperty("--pct", `${pct}%`);

    if (document.activeElement !== els.liveRateInput) {
      els.liveRateInput.value = S.formatDisplayRate(currentRate);
    }

    els.liveMutePill.hidden = !S.isAudioMutedByEngine(currentRate);

    els.liveChips.textContent = "";
    for (const preset of settings.presets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pill-btn chip-btn";
      btn.textContent = S.formatChipRate(preset, "es");
      if (Math.abs(preset - currentRate) < 0.005) {
        btn.classList.add("active");
      }
      btn.addEventListener("click", () => sendRateToActiveTab(preset));
      els.liveChips.appendChild(btn);
    }
  }

  async function updateSettings(partial, feedback = "Guardado") {
    settings = await S.saveSettings(partial);
    renderSettingsForm();
    renderLiveControls();
    if (feedback) showStatus(feedback);
  }

  async function sendRateToActiveTab(rawRate) {
    const rate = S.clampRate(rawRate, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
    if (rate === null) return;
    currentRate = rate;
    renderLiveControls();

    if (activeTabId !== null && tabsApi) {
      try {
        const resp = await sendTabMessage(activeTabId, {
          type: "YTNS_SET_RATE",
          rate,
          showBezel: false
        });
        if (resp && typeof resp.rate === "number") {
          currentRate = resp.rate;
          renderLiveControls();
        }
      } catch {
        // Tab might have navigated away
      }
    }
  }

  async function connectToActiveTab() {
    if (!tabsApi) return;
    try {
      const tab = await queryActiveTab();
      if (!tab || typeof tab.id !== "number") return;
      activeTabId = tab.id;
      const resp = await sendTabMessage(tab.id, { type: "YTNS_GET_STATE" });
      if (resp && resp.hasVideo) {
        currentRate = resp.rate;
        els.liveControls.hidden = false;
        els.noVideoHint.hidden = true;
        renderLiveControls();
      }
    } catch {
      // Not a YouTube page or content script not active
      els.liveControls.hidden = true;
      els.noVideoHint.hidden = false;
    }
  }

  function bindEvents() {
    els.enabledToggle.addEventListener("change", () => {
      updateSettings({ enabled: els.enabledToggle.checked });
    });

    els.liveSlider.addEventListener("input", () => {
      sendRateToActiveTab(els.liveSlider.value);
    });

    els.liveDecBtn.addEventListener("click", () => {
      const minBound = Math.min(settings.minSpeed, currentRate);
      const next = S.clampRate(S.roundRate(currentRate - settings.step), minBound, Math.max(settings.maxSpeed, currentRate));
      if (next !== null) sendRateToActiveTab(next);
    });

    els.liveIncBtn.addEventListener("click", () => {
      const maxBound = Math.max(settings.maxSpeed, currentRate);
      const next = S.clampRate(S.roundRate(currentRate + settings.step), Math.min(settings.minSpeed, currentRate), maxBound);
      if (next !== null) sendRateToActiveTab(next);
    });

    els.liveRateInput.addEventListener("focus", () => {
      els.liveRateInput.value = String(currentRate);
      els.liveRateInput.select();
    });

    const commitLiveInput = () => {
      const parsed = S.clampRate(els.liveRateInput.value, S.MIN_ALLOWED_RATE, S.MAX_ALLOWED_RATE);
      if (parsed !== null) {
        sendRateToActiveTab(parsed);
      } else {
        els.liveRateInput.value = S.formatDisplayRate(currentRate);
      }
    };

    els.liveRateInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        commitLiveInput();
        els.liveRateInput.blur();
      } else if (e.key === "Escape") {
        els.liveRateInput.value = S.formatDisplayRate(currentRate);
        els.liveRateInput.blur();
      }
    });

    els.liveRateInput.addEventListener("blur", commitLiveInput);

    els.maxSpeedInput.addEventListener("change", () => {
      updateSettings({ maxSpeed: Number(els.maxSpeedInput.value) });
    });

    els.maxSpeedQuick.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-max]");
      if (!btn) return;
      updateSettings({ maxSpeed: Number(btn.dataset.max) });
    });

    els.stepSelect.addEventListener("change", () => {
      updateSettings({ step: Number(els.stepSelect.value) });
    });

    els.presetsInput.addEventListener("change", () => {
      updateSettings({ presets: S.parsePresets(els.presetsInput.value) });
    });

    els.presetsInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        updateSettings({ presets: S.parsePresets(els.presetsInput.value) });
        els.presetsInput.blur();
      }
    });

    els.rememberModeSelect.addEventListener("change", () => {
      updateSettings({ rememberMode: els.rememberModeSelect.value });
    });

    els.shortcutsToggle.addEventListener("change", () => {
      updateSettings({ shortcutsEnabled: els.shortcutsToggle.checked });
    });

    els.wheelToggle.addEventListener("change", () => {
      updateSettings({ wheelEnabled: els.wheelToggle.checked });
    });

    els.resetBtn.addEventListener("click", async () => {
      await updateSettings({ ...S.DEFAULT_SETTINGS }, "Valores restaurados");
      if (activeTabId !== null && tabsApi) {
        try {
          const resp = await sendTabMessage(activeTabId, { type: "YTNS_RESET_SESSION" });
          if (resp && typeof resp.rate === "number" && !els.liveControls.hidden) {
            currentRate = resp.rate;
            renderLiveControls();
          }
        } catch {
          // Tab might not have content script active
        }
      }
    });
  }

  async function init() {
    settings = await S.loadSettings();
    renderSettingsForm();
    bindEvents();
    await connectToActiveTab();
  }

  init();
})();
