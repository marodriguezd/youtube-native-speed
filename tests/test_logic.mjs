import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

// 1. Validate Firefox (MV2), Chromium (MV3), and root manifests
function validateManifest(relPath, expectedMv) {
  const fullPath = path.join(rootDir, relPath);
  const manifest = JSON.parse(fs.readFileSync(fullPath, "utf8"));
  assert.equal(manifest.manifest_version, expectedMv, `${relPath} should be MV${expectedMv}`);

  const actionObj = expectedMv === 2 ? manifest.browser_action : manifest.action;
  assert.ok(actionObj?.default_popup, `${relPath} missing popup definition`);

  if (expectedMv === 2) {
    assert.ok(manifest.browser_specific_settings?.gecko?.id, `${relPath} missing Gecko ID`);
    assert.ok(
      !manifest.browser_specific_settings.gecko.id.endsWith(".local"),
      `${relPath} Gecko ID should use a store-valid domain`
    );
    assert.deepEqual(
      manifest.browser_specific_settings?.gecko?.data_collection_permissions?.required,
      ["none"],
      `${relPath} missing AMO data_collection_permissions.required: ["none"]`
    );
  } else {
    assert.equal(
      manifest.browser_specific_settings,
      undefined,
      `${relPath} should not contain Firefox-only browser_specific_settings`
    );
    assert.ok(manifest.minimum_chrome_version, `${relPath} missing minimum_chrome_version`);
  }

  assert.ok(manifest.homepage_url, `${relPath} missing homepage_url`);
  assert.ok(manifest.description.length <= 132, `${relPath} description exceeds 132-char store limit`);
  assert.ok(!manifest.name.startsWith("YouTube"), `${relPath} name should not start with YouTube trademark`);

  const referencedFiles = [
    ...Object.values(manifest.icons || {}),
    ...Object.values(actionObj.default_icon || {}),
    actionObj.default_popup,
    ...(manifest.content_scripts || []).flatMap((cs) => [...(cs.js || []), ...(cs.css || [])])
  ].filter(Boolean);

  for (const rel of referencedFiles) {
    assert.ok(fs.existsSync(path.join(rootDir, rel)), `Missing file in ${relPath}: ${rel}`);
  }
  return manifest;
}

const rootManifest = validateManifest("manifest.json", 2);
const firefoxManifest = validateManifest("manifests/firefox.json", 2);
const chromiumManifest = validateManifest("manifests/chromium.json", 3);

assert.equal(rootManifest.version, firefoxManifest.version, "root and firefox manifest versions must match");
assert.equal(firefoxManifest.version, chromiumManifest.version, "firefox and chromium manifest versions must match");

// Ensure zero innerHTML usage in extension JS (AMO addons-linter compliance)
for (const jsRel of ["src/shared.js", "src/content.js", "popup/popup.js"]) {
  const src = fs.readFileSync(path.join(rootDir, jsRel), "utf8");
  assert.ok(!src.includes("innerHTML"), `${jsRel} must not use innerHTML`);
}

// Validate cross-browser slider CSS rules (both Gecko and WebKit/Blink)
for (const cssRel of ["src/content.css", "popup/popup.css"]) {
  const css = fs.readFileSync(path.join(rootDir, cssRel), "utf8");
  assert.ok(css.includes("::-moz-range-track"), `${cssRel} missing ::-moz-range-track`);
  assert.ok(css.includes("::-moz-range-thumb"), `${cssRel} missing ::-moz-range-thumb`);
  assert.ok(css.includes("::-webkit-slider-runnable-track"), `${cssRel} missing ::-webkit-slider-runnable-track`);
  assert.ok(css.includes("::-webkit-slider-thumb"), `${cssRel} missing ::-webkit-slider-thumb`);
}

// 2. Unit tests for src/shared.js
const sharedSrc = fs.readFileSync(path.join(rootDir, "src/shared.js"), "utf8");
const sharedCtx = {
  globalThis: {},
  navigator: { userAgent: "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0" }
};
vm.runInNewContext(sharedSrc, sharedCtx);
const S = sharedCtx.globalThis.YTNativeSpeed;
assert.ok(S, "YTNativeSpeed API not exposed");

// Engine detection & audio mute bounds
assert.equal(S.isGeckoEngine(), true);
assert.equal(S.isAudioMutedByEngine(4.05, true), true);
assert.equal(S.isAudioMutedByEngine(4.05, false), false);
assert.equal(S.isAudioMutedByEngine(0.2, true), true);
assert.equal(S.isAudioMutedByEngine(0.2, false), false);

const chromeSharedCtx = {
  globalThis: {},
  navigator: {
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
  }
};
vm.runInNewContext(sharedSrc, chromeSharedCtx);
assert.equal(chromeSharedCtx.globalThis.YTNativeSpeed.isGeckoEngine(), false);

// parseRateInput & clampRate
assert.equal(S.parseRateInput("3,5"), 3.5);
assert.equal(S.parseRateInput("2.75x"), 2.75);
assert.equal(S.parseRateInput("  4,25X "), 4.25);
assert.equal(S.parseRateInput("abc"), null);
assert.equal(S.parseRateInput(""), null);

assert.equal(S.clampRate("0.01"), 0.1);
assert.equal(S.clampRate("99"), 16);
assert.equal(S.clampRate("2,356"), 2.36);

// parsePresets — Spanish and English formats
assert.deepEqual([...S.parsePresets("1, 1.25, 1.5, 2, 3, 4")], [1, 1.25, 1.5, 2, 3, 4]);
assert.deepEqual([...S.parsePresets("1 1,25 1,5 2 3 4")], [1, 1.25, 1.5, 2, 3, 4]);
assert.deepEqual([...S.parsePresets("3,5; 1; 2,25; 1")], [1, 2.25, 3.5]);
assert.deepEqual([...S.parsePresets("1,2,3,4,5,6,7,8,9,10")], [1, 2, 3, 4, 5, 6, 7, 8]);
assert.deepEqual([...S.parsePresets("invalid")], [...S.DEFAULT_SETTINGS.presets]);

// Formatting
assert.equal(S.formatDisplayRate(2), "2.00x");
assert.equal(S.formatDisplayRate(3.25), "3.25x");
assert.equal(S.formatChipRate(1, "es-ES"), "1,0");
assert.equal(S.formatChipRate(1.25, "es-MX"), "1,25");
assert.equal(S.formatChipRate(1.5, "en-US"), "1.5");
assert.equal(S.formatMenuRate(1), "Normal");
assert.equal(S.formatMenuRate(2.5), "2.5");
assert.equal(S.formatBezelRate(3.0), "3x");
assert.equal(S.formatBezelRate(2.25), "2.25x");

// Gradient & Gecko audio range
assert.equal(S.computeGradientPercent(0.25, 0.25, 4), 0);
assert.equal(S.computeGradientPercent(4, 0.25, 4), 100);
assert.equal(Math.round(S.computeGradientPercent(2.125, 0.25, 4)), 50);
assert.equal(S.isAudioMutedByGecko(0.25), false);
assert.equal(S.isAudioMutedByGecko(4.0), false);
assert.equal(S.isAudioMutedByGecko(4.05), true);
assert.equal(S.isAudioMutedByGecko(0.2), true);

// sanitizeSettings & rememberMode migration
const sanitized = S.sanitizeSettings({
  maxSpeed: 50,
  minSpeed: 0.01,
  step: 0.05,
  presets: "2 1 3"
});
assert.equal(sanitized.maxSpeed, 16);
assert.equal(sanitized.minSpeed, 0.1);
assert.deepEqual([...sanitized.presets], [1, 2, 3]);
assert.equal(sanitized.rememberMode, "session");
assert.equal(sanitized.rememberSpeed, true);

// Legacy v1.0.0–v1.2.0 migration
assert.equal(S.sanitizeSettings({ rememberSpeed: true, lastRate: 2 }).rememberMode, "session");
assert.equal(S.sanitizeSettings({ rememberSpeed: false }).rememberMode, "off");
assert.equal(S.sanitizeSettings({ rememberSpeed: false }).rememberSpeed, false);
assert.equal(S.sanitizeSettings({ rememberMode: "global" }).rememberMode, "global");
assert.equal(S.sanitizeSettings({ rememberMode: "invalid" }).rememberMode, "session");

// 3. Simulated DOM integration tests for BOTH Firefox (browser.*) and Chromium (chrome.*)
class MiniClassList {
  constructor(el, initial = "") {
    this.el = el;
    this.set = new Set(initial.split(/\s+/).filter(Boolean));
  }
  add(...names) {
    names.forEach((n) => this.set.add(n));
    this.el._className = [...this.set].join(" ");
  }
  remove(...names) {
    names.forEach((n) => this.set.delete(n));
    this.el._className = [...this.set].join(" ");
  }
  toggle(name, force) {
    const on = force === undefined ? !this.set.has(name) : Boolean(force);
    if (on) this.set.add(name);
    else this.set.delete(name);
    this.el._className = [...this.set].join(" ");
    return on;
  }
  contains(name) {
    return this.set.has(name);
  }
}

class MiniEl {
  constructor(tagName, id = "", className = "") {
    this.tagName = tagName.toUpperCase();
    this.id = id;
    this._className = className;
    this.classList = new MiniClassList(this, className);
    this.children = [];
    this.parentNode = null;
    this.attributes = {};
    this.dataset = {};
    this.listeners = new Map();
    this.style = {
      props: {},
      setProperty(k, v) {
        this.props[k] = v;
      },
      getPropertyValue(k) {
        return this.props[k] || "";
      }
    };
    this._textContent = "";
    this.value = "";
    this.playbackRate = 1;
    this.preservesPitch = true;
    this.isConnected = true;
  }
  get className() {
    return this._className;
  }
  set className(val) {
    this._className = val;
    this.classList = new MiniClassList(this, val);
  }
  get textContent() {
    if (this.children.length === 0) return this._textContent;
    return this._textContent + this.children.map((c) => c.textContent).join("");
  }
  set textContent(val) {
    this._textContent = String(val);
    this.children = [];
  }
  set innerHTML(val) {
    this._innerHTML = String(val);
    this._textContent = String(val).replace(/<[^>]+>/g, "");
  }
  get innerHTML() {
    return this._innerHTML || "";
  }
  appendChild(child) {
    child.parentNode = this;
    child.isConnected = true;
    this.children.push(child);
    return child;
  }
  append(...nodes) {
    nodes.forEach((n) => this.appendChild(n));
  }
  remove() {
    if (this.parentNode) {
      this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
      this.parentNode = null;
    }
    this.isConnected = false;
  }
  setAttribute(k, v) {
    this.attributes[k] = String(v);
    if (k.startsWith("data-")) {
      const camel = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
      this.dataset[camel] = String(v);
    }
  }
  getAttribute(k) {
    return this.attributes[k] ?? null;
  }
  removeAttribute(k) {
    delete this.attributes[k];
  }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  dispatchEvent(ev) {
    ev.target = ev.target || this;
    ev.preventDefault = ev.preventDefault || (() => {});
    ev.stopPropagation = ev.stopPropagation || (() => {});
    ev.stopImmediatePropagation = ev.stopImmediatePropagation || (() => {});
    const fns = this.listeners.get(ev.type) || [];
    for (const fn of fns) fn(ev);
  }
  focus() {}
  select() {}
  getBoundingClientRect() {
    return { width: 1280, height: 720 };
  }
  matches(selector) {
    const parts = selector.split(",").map((s) => s.trim());
    return parts.some((sel) => {
      if (sel.startsWith(":scope > ")) sel = sel.slice(9);
      const attrMatch = sel.match(/^([a-z0-9_-]*)\[([a-z0-9_-]+)\]$/i);
      if (attrMatch) {
        const [, tag, attr] = attrMatch;
        if (tag && this.tagName !== tag.toUpperCase()) return false;
        return (
          attr in this.attributes ||
          (attr.startsWith("data-") &&
            attr.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase()) in this.dataset)
        );
      }
      if (sel.startsWith("#")) return this.id === sel.slice(1);
      if (sel.startsWith(".")) {
        return sel
          .slice(1)
          .split(".")
          .every((cls) => this.classList.contains(cls));
      }
      if (sel.includes(".")) {
        const [tag, ...classes] = sel.split(".");
        return this.tagName === tag.toUpperCase() && classes.every((c) => this.classList.contains(c));
      }
      return this.tagName === sel.toUpperCase();
    });
  }
  closest(selector) {
    let cur = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }
  querySelectorAll(selector) {
    if (selector.includes(",")) {
      const seen = new Set();
      const combined = [];
      for (const part of selector.split(",").map((s) => s.trim()).filter(Boolean)) {
        for (const el of this.querySelectorAll(part)) {
          if (!seen.has(el)) {
            seen.add(el);
            combined.push(el);
          }
        }
      }
      return combined;
    }
    const results = [];
    if (selector.startsWith(":scope > ")) {
      const sub = selector.slice(9);
      return this.children.filter((c) => c.matches(sub));
    }
    const tokens = selector.trim().split(/\s+/);
    const walk = (node) => {
      for (const ch of node.children) {
        if (tokens.length === 1) {
          if (ch.matches(tokens[0])) results.push(ch);
        } else if (ch.matches(tokens[tokens.length - 1])) {
          let anc = ch.parentNode;
          let idx = tokens.length - 2;
          while (anc && idx >= 0) {
            if (anc.matches(tokens[idx])) idx -= 1;
            anc = anc.parentNode;
          }
          if (idx < 0) results.push(ch);
        }
        walk(ch);
      }
    };
    walk(this);
    return results;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

const contentSrc = fs.readFileSync(path.join(rootDir, "src/content.js"), "utf8");

async function runDomSuite(engine) {
  const isGecko = engine === "gecko";
  const docBody = new MiniEl("body");
  const moviePlayer = new MiniEl("div", "movie_player", "html5-video-player");
  const video = new MiniEl("video", "", "video-stream html5-main-video");

  if (isGecko) {
    moviePlayer.wrappedJSObject = {
      setPlaybackRate(rate) {
        video.playbackRate = Math.min(2, Math.max(0.25, rate));
      }
    };
  }
  moviePlayer.appendChild(video);

  const settingsMenu = new MiniEl("div", "", "ytp-popup ytp-settings-menu");
  const mainPanel = new MiniEl("div", "", "ytp-panel");
  const speedRow = new MiniEl("div", "", "ytp-menuitem");
  const speedLabel = new MiniEl("div", "", "ytp-menuitem-label");
  speedLabel.textContent = "Velocidad de reproducción";
  const speedContent = new MiniEl("div", "", "ytp-menuitem-content");
  speedContent.textContent = "Normal";
  speedRow.append(speedLabel, speedContent);
  mainPanel.appendChild(speedRow);

  const speedPanel = new MiniEl("div", "", "ytp-panel");
  const varSpeedContent = new MiniEl("div", "", "ytp-variable-speed-panel-content");
  const origDisplay = new MiniEl("div", "", "ytp-speed-display-container");
  const origChips = new MiniEl("div", "", "ytp-variable-speed-panel-chips");
  varSpeedContent.append(origDisplay, origChips);
  speedPanel.appendChild(varSpeedContent);

  settingsMenu.append(mainPanel, speedPanel);
  moviePlayer.appendChild(settingsMenu);
  docBody.appendChild(moviePlayer);

  let storageStore = { ...S.DEFAULT_SETTINGS };
  const storageListeners = [];
  const windowListeners = new Map();
  const mutationObservers = [];
  let runtimeMessageListener = null;

  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb;
      mutationObservers.push(this);
    }
    observe(target, opts) {
      this.target = target;
      this.opts = opts;
    }
    trigger(records = [{ addedNodes: [new MiniEl("div")] }]) {
      this.cb(records);
    }
  }

  const mockWindow = {
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of windowListeners.get(ev.type) || []) fn(ev);
    },
    getComputedStyle() {
      return { display: "none", visibility: "hidden", opacity: "0" };
    }
  };
  mockWindow.top = mockWindow;

  const sessionMap = new Map();
  const mockSessionStorage = {
    getItem(k) {
      return sessionMap.has(k) ? sessionMap.get(k) : null;
    },
    setItem(k, v) {
      sessionMap.set(k, String(v));
    },
    removeItem(k) {
      sessionMap.delete(k);
    }
  };

  const mockDoc = {
    documentElement: { lang: "es-ES" },
    referrer: "",
    body: docBody,
    createElement(tag) {
      return new MiniEl(tag);
    },
    createElementNS(_ns, tag) {
      return new MiniEl(tag);
    },
    getElementById(id) {
      return id === "movie_player" ? moviePlayer : null;
    },
    querySelector(sel) {
      return docBody.querySelector(sel);
    },
    querySelectorAll(sel) {
      return docBody.querySelectorAll(sel);
    },
    addEventListener() {}
  };

  function emitStorageSet(data) {
    const changes = {};
    for (const [k, v] of Object.entries(data)) {
      if (storageStore[k] !== v) {
        changes[k] = { oldValue: storageStore[k], newValue: v };
        storageStore[k] = v;
      }
    }
    for (const fn of storageListeners) fn(changes, "local");
  }

  const extNamespace = isGecko
    ? {
        browser: {
          storage: {
            local: {
              async get(defaults) {
                return { ...defaults, ...storageStore };
              },
              async set(data) {
                emitStorageSet(data);
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      }
    : {
        chrome: {
          storage: {
            local: {
              get(defaults, cb) {
                const res = { ...defaults, ...storageStore };
                if (cb) cb(res);
                return Promise.resolve(res);
              },
              set(data, cb) {
                emitStorageSet(data);
                if (cb) cb();
                return Promise.resolve();
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            lastError: null,
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      };

  let nowOffset = 0;
  const FakeDate = class extends Date {
    constructor(...args) {
      if (args.length === 0) super(Date.now() + nowOffset);
      else super(...args);
    }
    static now() {
      return Date.now() + nowOffset;
    }
  };

  const sandbox = {
    globalThis: {},
    Date: FakeDate,
    window: mockWindow,
    document: mockDoc,
    sessionStorage: mockSessionStorage,
    performance: {
      getEntriesByType(type) {
        return type === "navigation" ? [{ type: "navigate" }] : [];
      }
    },
    navigator: {
      language: "es-ES",
      userAgent: isGecko
        ? "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"
        : "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
    },
    location: { href: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", pathname: "/watch", search: "?v=dQw4w9WgXcQ" },
    URL,
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame: (fn) => fn(),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...extNamespace
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(sharedSrc, sandbox);
  vm.runInNewContext(contentSrc, sandbox);
  await new Promise((r) => setTimeout(r, 20));

  // Panel upgrade
  assert.equal(origDisplay.getAttribute("data-ytns-hidden"), "true");
  assert.equal(origChips.getAttribute("data-ytns-hidden"), "true");
  const nativeRoot = varSpeedContent.querySelector(":scope > .ytns-native-root");
  assert.ok(nativeRoot, `[${engine}] Upgraded native panel should be mounted`);

  // 3x chip
  const chipButtons = nativeRoot.querySelectorAll("button[data-ytns-rate]");
  assert.equal(chipButtons.length, 6);
  const chip3 = chipButtons.find((b) => b.dataset.ytnsRate === "3");
  chip3.dispatchEvent({ type: "click" });
  assert.equal(video.playbackRate, 3);
  assert.equal(speedContent.textContent, "3");
  assert.ok(chip3.classList.contains("ytns-chip-active"));

  // Anti-clamp enforcement
  video.playbackRate = 2;
  video.dispatchEvent({ type: "ratechange" });
  assert.equal(video.playbackRate, 3);

  // Inline speed 5.25 -> Gecko shows mute warning, Chromium does NOT
  const speedBtn = nativeRoot.querySelector(".ytns-speed-button");
  const speedInput = nativeRoot.querySelector(".ytns-speed-input");
  const slider = nativeRoot.querySelector(".ytns-slider");
  const muteHint = nativeRoot.querySelector(".ytns-mute-hint");
  speedBtn.dispatchEvent({ type: "click" });
  speedInput.value = "5,25";
  speedInput.dispatchEvent({ type: "keydown", key: "Enter" });
  assert.equal(video.playbackRate, 5.25);
  assert.equal(slider.max, "5.25");
  assert.equal(
    muteHint.classList.contains("ytns-visible"),
    isGecko,
    `[${engine}] Mute hint visibility should be ${isGecko} at 5.25x`
  );
  assert.equal(speedContent.textContent, "5.25");

  // Shortcuts Shift + > and Shift + <
  chipButtons.find((b) => b.dataset.ytnsRate === "2").dispatchEvent({ type: "click" });
  mockWindow.dispatchEvent({
    type: "keydown",
    shiftKey: true,
    code: "Period",
    key: ">",
    target: docBody,
    preventDefault() {},
    stopImmediatePropagation() {}
  });
  assert.equal(video.playbackRate, 2.25);
  const bezel = moviePlayer.querySelector(":scope > .ytns-bezel");
  assert.equal(bezel?.textContent, "2.25x");

  // Ad preservation & restore
  moviePlayer.classList.add("ad-showing");
  const playerObserver = mutationObservers.find((o) => o.target === moviePlayer);
  playerObserver.trigger();
  video.playbackRate = 1;
  video.dispatchEvent({ type: "ratechange" });
  assert.equal(video.playbackRate, 1);
  moviePlayer.classList.remove("ad-showing");
  playerObserver.trigger();
  assert.equal(video.playbackRate, 2.25);

  // Lower bound on Shift + <
  chipButtons.find((b) => b.dataset.ytnsRate === "1").dispatchEvent({ type: "click" });
  for (let i = 0; i < 6; i++) {
    mockWindow.dispatchEvent({
      type: "keydown",
      shiftKey: true,
      code: "Comma",
      key: "<",
      target: docBody,
      preventDefault() {},
      stopImmediatePropagation() {}
    });
  }
  assert.equal(video.playbackRate, 0.25);

  // Messaging API
  let msgReply = null;
  runtimeMessageListener({ type: "YTNS_SET_RATE", rate: 3.5 }, null, (r) => {
    msgReply = r;
  });
  assert.equal(msgReply?.rate, 3.5);
  assert.equal(video.playbackRate, 3.5);
  runtimeMessageListener({ type: "YTNS_GET_STATE" }, null, (r) => {
    msgReply = r;
  });
  assert.equal(msgReply?.hasVideo, true);
  assert.equal(msgReply?.rate, 3.5);

  // Disabling extension restores original YouTube panel
  emitStorageSet({ enabled: false });
  assert.equal(varSpeedContent.querySelector(":scope > .ytns-native-root"), null);
  assert.equal(origDisplay.getAttribute("data-ytns-hidden"), null);
}

// 4. Dedicated tests for per-session persistence, account switching, and Speedmaster race conditions
async function createIsolatedTab({
  engine = "gecko",
  initialStorage = {},
  sessionMap = new Map(),
  navType = "navigate",
  referrer = "",
  initialVideoRate = 1.0,
  videoId = "VIDEO_ONE"
} = {}) {
  const isGecko = engine === "gecko";
  const docBody = new MiniEl("body");
  const moviePlayer = new MiniEl("div", "movie_player", "html5-video-player");
  const video = new MiniEl("video", "", "video-stream html5-main-video");
  video.playbackRate = initialVideoRate;
  const speedmasterEl = new MiniEl("div", "", "ytp-speedmaster-useredu");
  moviePlayer.append(video, speedmasterEl);
  docBody.appendChild(moviePlayer);

  let speedmasterStyle = { display: "none", visibility: "hidden", opacity: "0" };
  let storageStore = { ...initialStorage };
  const storageListeners = [];
  const windowListeners = new Map();
  let runtimeMessageListener = null;

  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb;
    }
    observe() {}
  }

  const mockWindow = {
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of windowListeners.get(ev.type) || []) fn(ev);
    },
    getComputedStyle(el) {
      if (el === speedmasterEl) return speedmasterStyle;
      return { display: "block", visibility: "visible", opacity: "1" };
    }
  };
  mockWindow.top = mockWindow;

  const mockSessionStorage = {
    getItem(k) {
      return sessionMap.has(k) ? sessionMap.get(k) : null;
    },
    setItem(k, v) {
      sessionMap.set(k, String(v));
    },
    removeItem(k) {
      sessionMap.delete(k);
    }
  };

  const mockDoc = {
    documentElement: { lang: "es-ES" },
    referrer,
    body: docBody,
    createElement(tag) {
      return new MiniEl(tag);
    },
    createElementNS(_ns, tag) {
      return new MiniEl(tag);
    },
    getElementById(id) {
      return id === "movie_player" ? moviePlayer : null;
    },
    querySelector(sel) {
      return docBody.querySelector(sel);
    },
    querySelectorAll(sel) {
      return docBody.querySelectorAll(sel);
    },
    addEventListener() {}
  };

  function emitStorageSet(data) {
    const changes = {};
    for (const [k, v] of Object.entries(data)) {
      if (storageStore[k] !== v) {
        changes[k] = { oldValue: storageStore[k], newValue: v };
        storageStore[k] = v;
      }
    }
    for (const fn of storageListeners) fn(changes, "local");
  }

  const extNamespace = isGecko
    ? {
        browser: {
          storage: {
            local: {
              async get(defaults) {
                return { ...defaults, ...storageStore };
              },
              async set(data) {
                emitStorageSet(data);
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      }
    : {
        chrome: {
          storage: {
            local: {
              get(defaults, cb) {
                const res = { ...defaults, ...storageStore };
                if (cb) cb(res);
                return Promise.resolve(res);
              },
              set(data, cb) {
                emitStorageSet(data);
                if (cb) cb();
                return Promise.resolve();
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            lastError: null,
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      };

  const mockLocation = {
    href: `https://www.youtube.com/watch?v=${videoId}`,
    pathname: "/watch",
    search: `?v=${videoId}`
  };

  let nowOffset = 0;
  const FakeDate = class extends Date {
    constructor(...args) {
      if (args.length === 0) super(Date.now() + nowOffset);
      else super(...args);
    }
    static now() {
      return Date.now() + nowOffset;
    }
  };

  const sandbox = {
    globalThis: {},
    Date: FakeDate,
    window: mockWindow,
    document: mockDoc,
    sessionStorage: mockSessionStorage,
    performance: {
      getEntriesByType(type) {
        return type === "navigation" ? [{ type: navType }] : [];
      }
    },
    navigator: {
      language: "es-ES",
      userAgent: isGecko
        ? "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"
        : "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
    },
    location: mockLocation,
    URL,
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame: (fn) => fn(),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...extNamespace
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(sharedSrc, sandbox);
  vm.runInNewContext(contentSrc, sandbox);
  await new Promise((r) => setTimeout(r, 20));

  function sendMsg(msg) {
    let reply = null;
    runtimeMessageListener(msg, null, (r) => {
      reply = r;
    });
    return reply;
  }

  return {
    video,
    moviePlayer,
    mockWindow,
    mockLocation,
    sessionMap,
    getStorage: () => storageStore,
    emitStorageSet,
    setSpeedmasterStyle: (s) => {
      speedmasterStyle = s;
    },
    advanceNow: (ms) => {
      nowOffset += ms;
    },
    sendMsg
  };
}

async function runSessionAndSpeedmasterSuite(engine) {
  // A. Fresh tab ignores stale legacy storage.local.lastRate=2 and resets stale YouTube 2x to 1x
  const staleSession = new Map([["yt-player-playback-rate", '{"data":"2"}']]);
  const tabA = await createIsolatedTab({
    engine,
    initialStorage: { rememberSpeed: true, lastRate: 2.0 },
    sessionMap: staleSession,
    navType: "navigate",
    referrer: "",
    initialVideoRate: 2.0
  });
  assert.equal(tabA.video.playbackRate, 1.0, `[${engine}] Fresh session must reset stale 2x to 1.0x`);
  assert.equal(tabA.sendMsg({ type: "YTNS_GET_STATE" }).rate, 1.0);
  assert.equal(staleSession.has("yt-player-playback-rate"), false, `[${engine}] Stale YT session rate must be cleared`);

  // B. Active session preserves speed across SPA navigation and F5 reload without polluting storage.local
  tabA.sendMsg({ type: "YTNS_SET_RATE", rate: 2.5 });
  assert.equal(tabA.video.playbackRate, 2.5);
  assert.equal(tabA.getStorage().lastRate, 2.0, `[${engine}] session mode must NOT overwrite storage.local.lastRate`);

  tabA.mockLocation.href = "https://www.youtube.com/watch?v=VIDEO_TWO";
  tabA.mockLocation.search = "?v=VIDEO_TWO";
  tabA.video.playbackRate = 1.0;
  tabA.mockWindow.dispatchEvent({ type: "yt-navigate-finish" });
  tabA.video.dispatchEvent({ type: "loadedmetadata" });
  assert.equal(tabA.video.playbackRate, 2.5, `[${engine}] Active session must preserve 2.5x across SPA videos`);

  // Same tab reload (F5) keeps 2.5x
  const reloadedTab = await createIsolatedTab({
    engine,
    initialStorage: { rememberMode: "session", lastRate: 1.0 },
    sessionMap: tabA.sessionMap,
    navType: "reload",
    referrer: ""
  });
  assert.equal(reloadedTab.video.playbackRate, 2.5, `[${engine}] Reload in same session must keep 2.5x`);

  // C. New tab starts at 1.0x; switching Google account starts at 1.0x; restored tab (empty referrer) starts at 1.0x
  const newTab = await createIsolatedTab({
    engine,
    initialStorage: { rememberMode: "session", lastRate: 2.0 },
    sessionMap: new Map(),
    navType: "navigate",
    referrer: ""
  });
  assert.equal(newTab.video.playbackRate, 1.0, `[${engine}] Brand-new tab must start at 1.0x`);

  const accountSwitchSession = new Map(tabA.sessionMap);
  const switchedAccountTab = await createIsolatedTab({
    engine,
    initialStorage: { rememberMode: "session", lastRate: 2.0 },
    sessionMap: accountSwitchSession,
    navType: "navigate",
    referrer: "https://accounts.google.com/AccountChooser",
    initialVideoRate: 2.0
  });
  assert.equal(switchedAccountTab.video.playbackRate, 1.0, `[${engine}] Account switch must reset to 1.0x`);
  assert.equal(accountSwitchSession.has(S.SESSION_RATE_KEY), false);

  const restoredTabSession = new Map(tabA.sessionMap);
  const restoredTab = await createIsolatedTab({
    engine,
    initialStorage: { rememberMode: "session", lastRate: 2.0 },
    sessionMap: restoredTabSession,
    navType: "navigate",
    referrer: "",
    initialVideoRate: 2.0
  });
  assert.equal(restoredTab.video.playbackRate, 1.0, `[${engine}] Restored tab without YT referrer must reset to 1.0x`);

  // D. rememberMode "off" resets to 1.0x on every video switch in the same tab
  const offTab = await createIsolatedTab({
    engine,
    initialStorage: { rememberMode: "off", lastRate: 2.0 }
  });
  offTab.sendMsg({ type: "YTNS_SET_RATE", rate: 1.75 });
  assert.equal(offTab.video.playbackRate, 1.75);
  offTab.mockLocation.href = "https://www.youtube.com/watch?v=VIDEO_THREE";
  offTab.mockLocation.search = "?v=VIDEO_THREE";
  offTab.mockWindow.dispatchEvent({ type: "yt-navigate-finish" });
  offTab.video.dispatchEvent({ type: "loadedmetadata" });
  assert.equal(offTab.video.playbackRate, 1.0, `[${engine}] Off mode must reset to 1.0x on next video`);

  // E. rememberMode "global" persists lastRate to storage.local for new tabs
  const sharedLocalStorage = { rememberMode: "global", lastRate: 1.0 };
  const globalTab1 = await createIsolatedTab({
    engine,
    initialStorage: sharedLocalStorage
  });
  globalTab1.sendMsg({ type: "YTNS_SET_RATE", rate: 1.75 });
  await new Promise((r) => setTimeout(r, 320));
  assert.equal(globalTab1.getStorage().lastRate, 1.75);
  const globalTab2 = await createIsolatedTab({
    engine,
    initialStorage: globalTab1.getStorage(),
    sessionMap: new Map()
  });
  assert.equal(globalTab2.video.playbackRate, 1.75, `[${engine}] Global mode must restore 1.75x in new tab`);

  // F1. Speedmaster (hold mouse/Space for 2x) race: rate=2 fires BEFORE overlay is visible,
  // and release fires WHILE overlay is still fading out -> must NOT hijack speed to 2x!
  const smTab = await createIsolatedTab({ engine });
  smTab.mockWindow.dispatchEvent({ type: "pointerdown", button: 0, target: smTab.video });
  // YouTube sets playbackRate = 2 BEFORE .ytp-speedmaster-useredu has opacity > 0
  smTab.video.playbackRate = 2.0;
  smTab.video.dispatchEvent({ type: "ratechange" });
  assert.equal(smTab.sendMsg({ type: "YTNS_GET_STATE" }).rate, 1.0, `[${engine}] Speedmaster press must not hijack targetRate to 2x`);
  assert.equal(smTab.sessionMap.has(S.SESSION_RATE_KEY), false, `[${engine}] Speedmaster press must not persist 2x`);
  // Overlay fades in, then user releases while overlay is still fading out (opacity > 0)
  smTab.setSpeedmasterStyle({ display: "flex", visibility: "visible", opacity: "1" });
  smTab.mockWindow.dispatchEvent({ type: "pointerup", button: 0, target: smTab.video });
  smTab.video.playbackRate = 1.0;
  smTab.video.dispatchEvent({ type: "ratechange" });
  smTab.setSpeedmasterStyle({ display: "none", visibility: "hidden", opacity: "0" });
  await new Promise((r) => setTimeout(r, 320));
  smTab.video.dispatchEvent({ type: "play" });
  assert.equal(smTab.video.playbackRate, 1.0, `[${engine}] After Speedmaster release, video must stay 1.0x`);
  assert.equal(smTab.sendMsg({ type: "YTNS_GET_STATE" }).rate, 1.0);

  // F2. Spacebar Speedmaster while at 1.25x restores 1.25x on release
  const smTab2 = await createIsolatedTab({ engine });
  smTab2.sendMsg({ type: "YTNS_SET_RATE", rate: 1.25 });
  smTab2.advanceNow(4000);
  smTab2.mockWindow.dispatchEvent({ type: "keydown", code: "Space", target: smTab2.video });
  smTab2.video.playbackRate = 2.0;
  smTab2.video.dispatchEvent({ type: "ratechange" });
  setTimeout(() => {
    smTab2.setSpeedmasterStyle({ display: "flex", visibility: "visible", opacity: "1" });
  }, 30);
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(smTab2.sendMsg({ type: "YTNS_GET_STATE" }).rate, 1.25, `[${engine}] Space Speedmaster must keep targetRate 1.25x`);
  smTab2.setSpeedmasterStyle({ display: "none", visibility: "hidden", opacity: "0" });
  smTab2.mockWindow.dispatchEvent({ type: "keyup", code: "Space", target: smTab2.video });
  await new Promise((r) => setTimeout(r, 140));
  assert.equal(smTab2.video.playbackRate, 1.25, `[${engine}] Releasing Space Speedmaster must restore 1.25x even if YouTube stayed at 2x`);

  // F2b. Deferred Speedmaster check WITHOUT pointerdown/keydown after enforcingUntil expired
  const smTabDeferred = await createIsolatedTab({ engine });
  smTabDeferred.advanceNow(4000);
  smTabDeferred.video.playbackRate = 2.0;
  smTabDeferred.video.dispatchEvent({ type: "ratechange" });
  setTimeout(() => {
    smTabDeferred.setSpeedmasterStyle({ display: "flex", visibility: "visible", opacity: "1" });
  }, 30);
  await new Promise((r) => setTimeout(r, 170));
  assert.equal(smTabDeferred.sendMsg({ type: "YTNS_GET_STATE" }).rate, 1.0, `[${engine}] Deferred check must catch late Speedmaster overlay`);
  assert.equal(smTabDeferred.sessionMap.has(S.SESSION_RATE_KEY), false);

  // F3. Speedmaster while watching at 3.0x restores 3.0x on release
  const smTab3 = await createIsolatedTab({ engine });
  smTab3.sendMsg({ type: "YTNS_SET_RATE", rate: 3.0 });
  smTab3.mockWindow.dispatchEvent({ type: "keydown", code: "Space", target: smTab3.video });
  smTab3.video.playbackRate = 2.0;
  smTab3.video.dispatchEvent({ type: "ratechange" });
  assert.equal(smTab3.video.playbackRate, 2.0, `[${engine}] Speedmaster while at 3x should allow temporary 2x`);
  smTab3.mockWindow.dispatchEvent({ type: "keyup", code: "Space", target: smTab3.video });
  await new Promise((r) => setTimeout(r, 140));
  assert.equal(smTab3.video.playbackRate, 3.0, `[${engine}] Releasing Speedmaster at 3x must restore 3.0x`);

  // G. YTNS_RESET_SESSION clears session rate and returns to 1.0x
  smTab3.sendMsg({ type: "YTNS_RESET_SESSION" });
  assert.equal(smTab3.video.playbackRate, 1.0);
  assert.equal(smTab3.sessionMap.has(S.SESSION_RATE_KEY), false);
}

// 5. YouTube Shorts native popover, 3-dot menu sync, hidden player isolation & Speedmaster
async function runShortsSuite(engine) {
  const isGecko = engine === "gecko";
  const docBody = new MiniEl("body");

  // Hidden watch player in background (real YouTube SPA keeps #movie_player at 0x0 during Shorts)
  const hiddenMoviePlayer = new MiniEl("div", "movie_player", "html5-video-player");
  hiddenMoviePlayer.getBoundingClientRect = () => ({ width: 0, height: 0 });
  const hiddenWatchVideo = new MiniEl("video", "", "video-stream html5-main-video");
  hiddenWatchVideo.getBoundingClientRect = () => ({ width: 0, height: 0 });
  hiddenMoviePlayer.appendChild(hiddenWatchVideo);

  // Visible Shorts player
  const shortsPlayer = new MiniEl("div", "shorts-player", "html5-video-player playing-mode");
  shortsPlayer.getBoundingClientRect = () => ({ width: 369, height: 656 });
  const shortsVideo = new MiniEl("video", "", "video-stream html5-main-video");
  shortsVideo.getBoundingClientRect = () => ({ width: 369, height: 656 });
  if (isGecko) {
    shortsPlayer.wrappedJSObject = {
      setPlaybackRate(rate) {
        shortsVideo.playbackRate = Math.min(2, Math.max(0.25, rate));
      }
    };
  }
  const speedmasterOverlay = new MiniEl("div", "", "ytp-overlay ytp-speedmaster-overlay");
  const speedmasterEdu = new MiniEl("div", "", "ytp-speedmaster-user-edu");
  speedmasterOverlay.appendChild(speedmasterEdu);
  shortsPlayer.append(shortsVideo, speedmasterOverlay);

  // Shorts 3-dot overflow menu item (yt-list-item-view-model)
  const overflowItem = new MiniEl("yt-list-item-view-model", "", "ytListItemViewModelHost");
  const svg = new MiniEl("svg");
  const pathEl = new MiniEl("path");
  pathEl.setAttribute("d", "M12 1c1.444 0 2.875.284 4.21.837");
  svg.appendChild(pathEl);
  const titleSpan = new MiniEl("span", "", "ytListItemViewModelTitle");
  titleSpan.textContent = "Velocidad de reproducción";
  const trailingSpan = new MiniEl(
    "span",
    "",
    "ytListItemViewModelSelectionText ytListItemViewModelTrailingSelectionText"
  );
  trailingSpan.textContent = "Normal";
  overflowItem.append(svg, titleSpan, trailingSpan);

  // Shorts native speed popover (variable-speed-controller-view-model)
  const dropdown = new MiniEl("tp-yt-iron-dropdown");
  const sheet = new MiniEl("yt-sheet-view-model", "", "ytSheetViewModelHost ytSheetViewModelContextual");
  const shortsSpeedHost = new MiniEl(
    "variable-speed-controller-view-model",
    "",
    "ytwVariableSpeedControllerViewModelHost"
  );
  const origIndicator = new MiniEl("div", "", "ytwVariableSpeedControllerViewModelSpeedIndicatorContainer");
  const origSliderWrap = new MiniEl("div");
  const origButtons = new MiniEl("div", "", "ytwVariableSpeedControllerViewModelButtonContainer");
  shortsSpeedHost.append(origIndicator, origSliderWrap, origButtons);
  sheet.appendChild(shortsSpeedHost);
  dropdown.appendChild(sheet);

  docBody.append(hiddenMoviePlayer, shortsPlayer, overflowItem, dropdown);

  let speedmasterStyle = { display: "none", visibility: "visible", opacity: "1" };
  let storageStore = { ...S.DEFAULT_SETTINGS };
  const storageListeners = [];
  const windowListeners = new Map();
  let runtimeMessageListener = null;

  class FakeMutationObserver {
    constructor(cb) {
      this.cb = cb;
    }
    observe(target) {
      this.target = target;
    }
  }

  const mockWindow = {
    addEventListener(type, fn) {
      if (!windowListeners.has(type)) windowListeners.set(type, []);
      windowListeners.get(type).push(fn);
    },
    dispatchEvent(ev) {
      for (const fn of windowListeners.get(ev.type) || []) fn(ev);
    },
    getComputedStyle(el) {
      if (el === speedmasterOverlay) return speedmasterStyle;
      return { display: "block", visibility: "visible", opacity: "1" };
    }
  };
  mockWindow.top = mockWindow;

  const sessionMap = new Map();
  const mockSessionStorage = {
    getItem(k) {
      return sessionMap.has(k) ? sessionMap.get(k) : null;
    },
    setItem(k, v) {
      sessionMap.set(k, String(v));
    },
    removeItem(k) {
      sessionMap.delete(k);
    }
  };

  const mockDoc = {
    documentElement: { lang: "es-ES" },
    referrer: "",
    body: docBody,
    createElement(tag) {
      return new MiniEl(tag);
    },
    createElementNS(_ns, tag) {
      return new MiniEl(tag);
    },
    getElementById(id) {
      if (id === "shorts-player") return shortsPlayer;
      if (id === "movie_player") return hiddenMoviePlayer;
      return null;
    },
    querySelector(sel) {
      return docBody.querySelector(sel);
    },
    querySelectorAll(sel) {
      return docBody.querySelectorAll(sel);
    },
    addEventListener() {}
  };

  function emitStorageSet(data) {
    const changes = {};
    for (const [k, v] of Object.entries(data)) {
      if (storageStore[k] !== v) {
        changes[k] = { oldValue: storageStore[k], newValue: v };
        storageStore[k] = v;
      }
    }
    for (const fn of storageListeners) fn(changes, "local");
  }

  const extNamespace = isGecko
    ? {
        browser: {
          storage: {
            local: {
              async get(defaults) {
                return { ...defaults, ...storageStore };
              },
              async set(data) {
                emitStorageSet(data);
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      }
    : {
        chrome: {
          storage: {
            local: {
              get(defaults, cb) {
                const res = { ...defaults, ...storageStore };
                if (cb) cb(res);
                return Promise.resolve(res);
              },
              set(data, cb) {
                emitStorageSet(data);
                if (cb) cb();
                return Promise.resolve();
              }
            },
            onChanged: {
              addListener(fn) {
                storageListeners.push(fn);
              }
            }
          },
          runtime: {
            lastError: null,
            onMessage: {
              addListener(fn) {
                runtimeMessageListener = fn;
              }
            }
          }
        }
      };

  const mockLocation = {
    href: "https://www.youtube.com/shorts/SHORT_ONE",
    pathname: "/shorts/SHORT_ONE",
    search: ""
  };

  const sandbox = {
    globalThis: {},
    Date,
    window: mockWindow,
    document: mockDoc,
    sessionStorage: mockSessionStorage,
    performance: {
      getEntriesByType(type) {
        return type === "navigation" ? [{ type: "navigate" }] : [];
      }
    },
    navigator: {
      language: "es-ES",
      userAgent: isGecko
        ? "Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0"
        : "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36"
    },
    location: mockLocation,
    URL,
    MutationObserver: FakeMutationObserver,
    requestAnimationFrame: (fn) => fn(),
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    ...extNamespace
  };
  sandbox.globalThis = sandbox;

  vm.runInNewContext(sharedSrc, sandbox);
  vm.runInNewContext(contentSrc, sandbox);
  await new Promise((r) => setTimeout(r, 20));

  // 1. Shorts native popover upgraded cleanly
  assert.equal(origIndicator.getAttribute("data-ytns-hidden"), "true");
  assert.equal(origSliderWrap.getAttribute("data-ytns-hidden"), "true");
  assert.equal(origButtons.getAttribute("data-ytns-hidden"), "true");
  const shortsRoot = shortsSpeedHost.querySelector(":scope > .ytns-native-root");
  assert.ok(shortsRoot, `[${engine}] Shorts speed host should receive upgraded .ytns-native-root`);
  assert.ok(shortsRoot.classList.contains("ytns-shorts"), `[${engine}] Shorts panel should carry .ytns-shorts class`);

  // 2. Clicking 3x preset updates #shorts-player video, NOT hidden #movie_player, and syncs 3-dot menu
  const chipButtons = shortsRoot.querySelectorAll("button[data-ytns-rate]");
  assert.equal(chipButtons.length, 6);
  chipButtons.find((b) => b.dataset.ytnsRate === "3").dispatchEvent({ type: "click" });
  assert.equal(shortsVideo.playbackRate, 3);
  assert.equal(hiddenWatchVideo.playbackRate, 1);
  assert.equal(trailingSpan.textContent, "3.00x", `[${engine}] Shorts 3-dot menu trailing text must show 3.00x`);

  // 3. Anti-clamp on Shorts video
  shortsVideo.playbackRate = 2;
  shortsVideo.dispatchEvent({ type: "ratechange" });
  assert.equal(shortsVideo.playbackRate, 3, `[${engine}] Shorts anti-clamp must restore 3x`);

  // 4. Inline typing 5.25 on Shorts panel
  const speedBtn = shortsRoot.querySelector(".ytns-speed-button");
  const speedInput = shortsRoot.querySelector(".ytns-speed-input");
  const slider = shortsRoot.querySelector(".ytns-slider");
  const muteHint = shortsRoot.querySelector(".ytns-mute-hint");
  speedBtn.dispatchEvent({ type: "click" });
  speedInput.value = "5,25";
  speedInput.dispatchEvent({ type: "keydown", key: "Enter" });
  assert.equal(shortsVideo.playbackRate, 5.25);
  assert.equal(slider.max, "5.25");
  assert.equal(muteHint.classList.contains("ytns-visible"), isGecko);
  assert.equal(trailingSpan.textContent, "5.25x");

  // 5. Wheel over Shorts popover adjusts rate and stops propagation/default so it won't scroll to next Short
  let wheelPrevented = false;
  let wheelStopped = false;
  shortsRoot.dispatchEvent({
    type: "wheel",
    deltaY: 100,
    deltaX: 0,
    preventDefault() {
      wheelPrevented = true;
    },
    stopPropagation() {
      wheelStopped = true;
    }
  });
  assert.equal(wheelPrevented, true);
  assert.equal(wheelStopped, true);
  assert.equal(shortsVideo.playbackRate, 5.2);

  // Wheel up within maxSpeed range steps up by 0.05
  chipButtons.find((b) => b.dataset.ytnsRate === "2").dispatchEvent({ type: "click" });
  shortsRoot.dispatchEvent({
    type: "wheel",
    deltaY: -100,
    deltaX: 0,
    preventDefault() {},
    stopPropagation() {}
  });
  assert.equal(shortsVideo.playbackRate, 2.05);

  // 6. Shortcuts Shift + > on Shorts display bezel inside #shorts-player
  chipButtons.find((b) => b.dataset.ytnsRate === "2").dispatchEvent({ type: "click" });
  mockWindow.dispatchEvent({
    type: "keydown",
    shiftKey: true,
    code: "Period",
    key: ">",
    target: docBody,
    preventDefault() {},
    stopImmediatePropagation() {}
  });
  assert.equal(shortsVideo.playbackRate, 2.25);
  assert.equal(shortsPlayer.querySelector(":scope > .ytns-bezel")?.textContent, "2.25x");

  // 7. Hidden #movie_player ratechange must NOT hijack active Short rate
  hiddenWatchVideo.playbackRate = 1.0;
  hiddenWatchVideo.dispatchEvent({ type: "ratechange" });
  assert.equal(shortsVideo.playbackRate, 2.25);

  // 8. Switching to next Short (same video element, YouTube resets rate to 1) keeps 2.25x in session mode
  mockLocation.href = "https://www.youtube.com/shorts/SHORT_TWO";
  mockLocation.pathname = "/shorts/SHORT_TWO";
  shortsVideo.playbackRate = 1.0;
  mockWindow.dispatchEvent({ type: "yt-navigate-finish" });
  shortsVideo.dispatchEvent({ type: "loadedmetadata" });
  assert.equal(shortsVideo.playbackRate, 2.25, `[${engine}] Next Short in session mode must keep 2.25x`);

  // 9. Modern Speedmaster (.ytp-speedmaster-overlay) on Shorts does not hijack targetRate
  mockWindow.dispatchEvent({ type: "pointerdown", button: 0, target: shortsVideo });
  speedmasterStyle = { display: "block", visibility: "visible", opacity: "1" };
  shortsVideo.playbackRate = 2.0;
  shortsVideo.dispatchEvent({ type: "ratechange" });
  let reply = null;
  runtimeMessageListener({ type: "YTNS_GET_STATE" }, null, (r) => {
    reply = r;
  });
  assert.equal(reply.rate, 2.25, `[${engine}] Shorts Speedmaster hold must keep targetRate 2.25x`);
  speedmasterStyle = { display: "none", visibility: "visible", opacity: "1" };
  mockWindow.dispatchEvent({ type: "pointerup", button: 0, target: shortsVideo });
  await new Promise((r) => setTimeout(r, 140));
  assert.equal(shortsVideo.playbackRate, 2.25, `[${engine}] Releasing Shorts Speedmaster must restore 2.25x`);

  // 10. Returning to 1x restores localized "Normal" label in Shorts 3-dot menu
  chipButtons.find((b) => b.dataset.ytnsRate === "1").dispatchEvent({ type: "click" });
  assert.equal(shortsVideo.playbackRate, 1);
  assert.equal(trailingSpan.textContent, "Normal");

  // 11. rememberMode "off" resets to 1x when swiping to next Short (even via loadedmetadata alone)
  emitStorageSet({ rememberMode: "off" });
  chipButtons.find((b) => b.dataset.ytnsRate === "1.5").dispatchEvent({ type: "click" });
  assert.equal(shortsVideo.playbackRate, 1.5);
  mockLocation.href = "https://www.youtube.com/shorts/SHORT_THREE";
  mockLocation.pathname = "/shorts/SHORT_THREE";
  shortsVideo.dispatchEvent({ type: "loadedmetadata" });
  assert.equal(shortsVideo.playbackRate, 1.0, `[${engine}] Off mode must reset Short to 1x on navigation`);

  // 12. Disabling extension restores original Shorts speed popover
  emitStorageSet({ enabled: false });
  assert.equal(shortsSpeedHost.querySelector(":scope > .ytns-native-root"), null);
  assert.equal(origIndicator.getAttribute("data-ytns-hidden"), null);
  assert.equal(origButtons.getAttribute("data-ytns-hidden"), null);
}

await runDomSuite("gecko");
await runDomSuite("chromium");
await runSessionAndSpeedmasterSuite("gecko");
await runSessionAndSpeedmasterSuite("chromium");
await runShortsSuite("gecko");
await runShortsSuite("chromium");

console.log("ALL TESTS PASSED (Gecko + Chromium, incl. Session, Speedmaster & Shorts)!");
