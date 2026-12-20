(() => {
  const MIN_ALLOWED_RATE = 0.1;
  const MAX_ALLOWED_RATE = 16;
  const GECKO_AUDIO_MIN = 0.25;
  const GECKO_AUDIO_MAX = 4.0;
  const REMEMBER_MODES = Object.freeze(["session", "off", "global"]);
  const SESSION_RATE_KEY = "ytns:sessionRate";
  const SESSION_RATE_TTL_MS = 6 * 60 * 60 * 1000;

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    minSpeed: 0.25,
    maxSpeed: 4.0,
    step: 0.05,
    shortcutStep: 0.25,
    presets: [1, 1.25, 1.5, 2, 3, 4],
    rememberMode: "session",
    rememberSpeed: true,
    shortcutsEnabled: true,
    wheelEnabled: true,
    lastRate: 1.0
  });

  function roundRate(value) {
    return Math.round(value * 100) / 100;
  }

  function clampRate(value, min = MIN_ALLOWED_RATE, max = MAX_ALLOWED_RATE) {
    const num = typeof value === "string" ? parseRateInput(value) : Number(value);
    if (!Number.isFinite(num)) return null;
    const bounded = Math.min(max, Math.max(min, num));
    return roundRate(bounded);
  }

  function parseRateInput(raw) {
    if (typeof raw === "number") {
      return Number.isFinite(raw) ? raw : null;
    }
    if (typeof raw !== "string") return null;
    const cleaned = raw.trim().replace(/x$/i, "").replace(",", ".").trim();
    if (!cleaned) return null;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function parsePresets(raw) {
    let list;
    if (Array.isArray(raw)) {
      list = raw;
    } else {
      const str = String(raw || "").trim();
      if (!str) {
        list = [];
      } else if (str.includes(";")) {
        list = str.split(";").map((s) => s.trim()).filter(Boolean);
      } else if (/\s/.test(str)) {
        list = str
          .split(/\s+/)
          .map((s) => s.replace(/^,+|,+$/g, "").trim())
          .filter(Boolean);
      } else if ((str.match(/,/g) || []).length > 1 || str.includes(".")) {
        list = str.split(",").map((s) => s.trim()).filter(Boolean);
      } else {
        list = [str];
      }
    }

    const seen = new Set();
    const result = [];
    for (const item of list) {
      const rate = clampRate(item, MIN_ALLOWED_RATE, MAX_ALLOWED_RATE);
      if (rate !== null && !seen.has(rate)) {
        seen.add(rate);
        result.push(rate);
      }
    }
    result.sort((a, b) => a - b);
    return result.length > 0 ? result.slice(0, 8) : [...DEFAULT_SETTINGS.presets];
  }

  function sanitizeRememberMode(raw) {
    if (raw && typeof raw.rememberMode === "string" && REMEMBER_MODES.includes(raw.rememberMode)) {
      return raw.rememberMode;
    }
    if (raw && raw.rememberSpeed === false) {
      return "off";
    }
    return DEFAULT_SETTINGS.rememberMode;
  }

  function sanitizeSettings(raw) {
    const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    const minSpeed = clampRate(merged.minSpeed, MIN_ALLOWED_RATE, 1.0) ?? DEFAULT_SETTINGS.minSpeed;
    const maxSpeed =
      clampRate(merged.maxSpeed, Math.max(2.0, minSpeed + 0.25), MAX_ALLOWED_RATE) ??
      DEFAULT_SETTINGS.maxSpeed;
    const step = clampRate(merged.step, 0.01, 1.0) ?? DEFAULT_SETTINGS.step;
    const shortcutStep =
      clampRate(merged.shortcutStep, 0.05, 2.0) ?? DEFAULT_SETTINGS.shortcutStep;
    const presets = parsePresets(merged.presets);
    const rememberMode = sanitizeRememberMode(raw);
    const lastRate =
      clampRate(merged.lastRate, MIN_ALLOWED_RATE, MAX_ALLOWED_RATE) ?? DEFAULT_SETTINGS.lastRate;

    return {
      enabled: Boolean(merged.enabled),
      minSpeed,
      maxSpeed,
      step,
      shortcutStep,
      presets,
      rememberMode,
      rememberSpeed: rememberMode !== "off",
      shortcutsEnabled: Boolean(merged.shortcutsEnabled),
      wheelEnabled: Boolean(merged.wheelEnabled),
      lastRate
    };
  }

  function formatDisplayRate(rate) {
    const num = roundRate(Number(rate) || 1);
    return `${num.toFixed(2)}x`;
  }

  function formatChipRate(rate, locale = "es") {
    const num = roundRate(Number(rate) || 1);
    const fixed = Number.isInteger(num)
      ? num.toFixed(1)
      : num.toFixed(2).replace(/0$/, "");
    return locale && locale.toLowerCase().startsWith("es")
      ? fixed.replace(".", ",")
      : fixed;
  }

  function formatMenuRate(rate, normalLabel = "Normal") {
    const num = roundRate(Number(rate) || 1);
    if (Math.abs(num - 1) < 0.005) return normalLabel;
    return String(num);
  }

  function formatBezelRate(rate) {
    const num = roundRate(Number(rate) || 1);
    return `${Number(num.toFixed(2))}x`;
  }

  function computeGradientPercent(value, min, max) {
    if (max <= min) return 0;
    const ratio = (value - min) / (max - min);
    return Math.min(100, Math.max(0, ratio * 100));
  }

  function isGeckoEngine() {
    if (typeof navigator === "undefined" || !navigator.userAgent) return false;
    const ua = navigator.userAgent;
    return /Gecko\//i.test(ua) && !/Chrome\/|Chromium\/|Edg\/|OPR\/|Safari\//i.test(ua);
  }

  function isAudioMutedByGecko(rate) {
    return rate < GECKO_AUDIO_MIN || rate > GECKO_AUDIO_MAX;
  }

  function isAudioMutedByEngine(rate, gecko = isGeckoEngine()) {
    if (!gecko) return false;
    return isAudioMutedByGecko(rate);
  }

  function getExtRuntime() {
    if (typeof browser !== "undefined" && browser.runtime) return browser.runtime;
    if (typeof chrome !== "undefined" && chrome.runtime) return chrome.runtime;
    return null;
  }

  function getStorageLocal() {
    if (typeof browser !== "undefined" && browser.storage && browser.storage.local) {
      return { api: browser.storage.local, promiseNative: true };
    }
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      return { api: chrome.storage.local, promiseNative: false };
    }
    return null;
  }

  function storageGet(defaults) {
    const store = getStorageLocal();
    if (!store) return Promise.resolve({ ...defaults });
    if (store.promiseNative) {
      return store.api.get(defaults);
    }
    return new Promise((resolve, reject) => {
      try {
        const maybePromise = store.api.get(defaults, (items) => {
          const rt = getExtRuntime();
          if (rt && rt.lastError) {
            reject(new Error(rt.lastError.message));
          } else {
            resolve(items || { ...defaults });
          }
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  function storageSet(values) {
    const store = getStorageLocal();
    if (!store) return Promise.resolve();
    if (store.promiseNative) {
      return store.api.set(values);
    }
    return new Promise((resolve, reject) => {
      try {
        const maybePromise = store.api.set(values, () => {
          const rt = getExtRuntime();
          if (rt && rt.lastError) {
            reject(new Error(rt.lastError.message));
          } else {
            resolve();
          }
        });
        if (maybePromise && typeof maybePromise.then === "function") {
          maybePromise.then(resolve, reject);
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  async function loadSettings() {
    try {
      const data = await storageGet({ ...DEFAULT_SETTINGS, rememberMode: null });
      return sanitizeSettings(data);
    } catch {
      return sanitizeSettings(DEFAULT_SETTINGS);
    }
  }

  async function saveSettings(partial) {
    const current = await loadSettings();
    const merged = { ...current, ...(partial || {}) };
    if (partial && "rememberSpeed" in partial && !("rememberMode" in partial)) {
      merged.rememberMode = partial.rememberSpeed ? "session" : "off";
    }
    const next = sanitizeSettings(merged);
    try {
      await storageSet(next);
    } catch {
      // Ignore storage write failures in restricted contexts
    }
    return next;
  }

  const api = {
    MIN_ALLOWED_RATE,
    MAX_ALLOWED_RATE,
    GECKO_AUDIO_MIN,
    GECKO_AUDIO_MAX,
    REMEMBER_MODES,
    SESSION_RATE_KEY,
    SESSION_RATE_TTL_MS,
    DEFAULT_SETTINGS,
    roundRate,
    clampRate,
    parseRateInput,
    parsePresets,
    sanitizeRememberMode,
    sanitizeSettings,
    formatDisplayRate,
    formatChipRate,
    formatMenuRate,
    formatBezelRate,
    computeGradientPercent,
    isGeckoEngine,
    isAudioMutedByGecko,
    isAudioMutedByEngine,
    loadSettings,
    saveSettings
  };

  if (typeof globalThis !== "undefined") {
    globalThis.YTNativeSpeed = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
