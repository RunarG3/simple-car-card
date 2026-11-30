/**
 * Simple Car Card
 * A compact Home Assistant dashboard card. Every sensor and control is optional.
 * https://github.com/RunarG3/simple-car-card
 *
 * Icons adapted from Lucide (ISC). Steering-wheel icon is original.
 */
const SIMPLE_CAR_CARD_VERSION = "1.0.1";

const FIELDS = [
  { name: "name", label: "Name", selector: { text: {} } },
  {
    name: "battery_level",
    label: "Battery level",
    selector: { entity: { filter: [{ domain: "sensor" }] } },
  },
  {
    name: "battery_range",
    label: "Battery range",
    selector: { entity: { filter: [{ domain: "sensor" }] } },
  },
  {
    name: "charging",
    label: "Charging",
    selector: { entity: { filter: [{ domain: ["binary_sensor", "sensor"] }] } },
  },
  {
    name: "charger_power",
    label: "Charger power",
    selector: { entity: { filter: [{ domain: "sensor" }] } },
  },
  {
    name: "inside_temperature",
    label: "Inside temperature",
    selector: { entity: { filter: [{ domain: "sensor" }] } },
  },
  {
    name: "odometer",
    label: "Odometer",
    selector: { entity: { filter: [{ domain: "sensor" }] } },
  },
  {
    name: "location",
    label: "Location",
    selector: {
      entity: { filter: [{ domain: ["device_tracker", "sensor", "person", "zone"] }] },
    },
  },
  {
    name: "steering_wheel_heater",
    label: "Steering wheel warmer",
    selector: { entity: { filter: [{ domain: ["switch", "input_boolean"] }] } },
  },
  {
    name: "climate",
    label: "Climate",
    selector: { entity: { filter: [{ domain: "climate" }] } },
  },
  {
    name: "honk",
    label: "Honk",
    selector: { entity: { filter: [{ domain: ["button", "input_button", "script"] }] } },
  },
];

const HVAC_LABEL = {
  off: "Off",
  heat: "Heat",
  cool: "Cool",
  heat_cool: "Auto",
  auto: "Auto",
  dry: "Dry",
  fan_only: "Fan",
};

const ICONS = {
  battery:
    '<rect width="16" height="10" x="2" y="7" rx="2"></rect><line x1="22" x2="22" y1="11" y2="13"></line>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path>',
  thermo: '<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"></path>',
  pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"></path><circle cx="12" cy="10" r="3"></circle>',
  gauge: '<path d="m12 14 4-4"></path><path d="M3.34 19a10 10 0 1 1 17.32 0"></path>',
  fan: '<path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"></path><path d="M12 12v.01"></path>',
  power: '<path d="M12 2v10"></path><path d="M18.4 6.6a9 9 0 1 1-12.77.04"></path>',
  minus: '<path d="M5 12h14"></path>',
  plus: '<path d="M5 12h14"></path><path d="M12 5v14"></path>',
  horn: '<path d="m3 11 18-5v12L3 14v-3z"></path><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"></path>',
  wheel:
    '<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="2"></circle><path d="M12 10V4.2"></path><path d="m10.3 13.2-4.2 2.4"></path><path d="m13.7 13.2 4.2 2.4"></path>',
};

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
}

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "\u0026amp;")
    .replace(/</g, "\u0026lt;")
    .replace(/>/g, "\u0026gt;")
    .replace(/"/g, "\u0026quot;");
}

function domainOf(entityId) {
  return String(entityId || "").split(".")[0];
}

function stable(config) {
  const keys = Object.keys(config || {}).sort();
  const out = {};
  for (const key of keys) out[key] = config[key];
  return JSON.stringify(out);
}

function stateOf(hass, entityId) {
  if (!hass || !entityId) return null;
  return hass.states?.[entityId] || null;
}

function readNumber(stateObj) {
  if (!stateObj) return null;
  const value = Number(stateObj.state);
  return Number.isFinite(value) ? value : null;
}

function digitsFor(value) {
  return Math.abs(value - Math.round(value)) < 0.05 ? 0 : 1;
}

function formatReading(stateObj, { percent = false, odometer = false } = {}) {
  if (!stateObj) return "—";
  const raw = String(stateObj.state ?? "");
  if (raw === "" || raw === "unknown" || raw === "unavailable" || raw === "none") return "—";
  let value = readNumber(stateObj);
  const unit = stateObj.attributes?.unit_of_measurement || (percent ? "%" : "");
  if (value == null) return esc(raw);
  if (percent && (unit === "" || unit == null) && value > 0 && value <= 1) value *= 100;
  const digits = odometer ? 0 : percent ? 0 : digitsFor(value);
  const text = value.toLocaleString(undefined, {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });
  return esc(unit ? `${text} ${unit}` : text);
}

function batteryPercent(stateObj) {
  const value = readNumber(stateObj);
  if (value == null) return null;
  const unit = stateObj.attributes?.unit_of_measurement;
  const scaled = (unit == null || unit === "") && value > 0 && value <= 1 ? value * 100 : value;
  return Math.max(0, Math.min(100, scaled));
}

function isCharging(stateObj) {
  if (!stateObj) return false;
  const state = String(stateObj.state).toLowerCase();
  if (["on", "true", "charging", "yes"].includes(state)) return true;
  if (state.includes("charg") && !state.includes("not")) return true;
  return false;
}

function chargingLabel(hass, stateObj) {
  if (!stateObj) return "—";
  const raw = String(stateObj.state || "").toLowerCase();
  if (!raw || raw === "unknown" || raw === "unavailable" || raw === "none") return "—";
  if (isCharging(stateObj)) return "Charging";
  if (["off", "on", "true", "false", "yes", "no"].includes(raw)) return "Not charging";
  return stateText(hass, stateObj, "Not charging");
}

function entityState(stateObj) {
  return String(stateObj?.state || "").trim().toLowerCase();
}

function isOn(stateObj) {
  const state = entityState(stateObj);
  return state === "on" || state === "true" || state === "heat" || state === "heating";
}

function isOffline(stateObj) {
  if (!stateObj) return true;
  return ["", "unavailable", "unknown", "offline", "none", "disconnected"].includes(entityState(stateObj));
}

function locationLabel(stateObj) {
  if (!stateObj) return "Unknown";
  const raw = String(stateObj.state ?? "");
  const low = raw.toLowerCase();
  if (!raw || low === "unknown" || low === "unavailable" || low === "none") return "Unknown";
  const address = stateObj.attributes?.address;
  if (typeof address === "string" && address.trim() && low !== "home") return address.trim();
  if (low === "home") return "Home";
  if (low === "not_home") return "Away";
  return raw.replaceAll("_", " ");
}

function stateText(hass, stateObj, fallback) {
  if (!stateObj) return fallback;
  if (typeof hass?.formatEntityState === "function") {
    try {
      const formatted = hass.formatEntityState(stateObj);
      if (formatted) return String(formatted);
    } catch {
      /* use the raw state */
    }
  }
  return String(stateObj.state ?? fallback);
}

function callService(hass, domain, service, data) {
  if (!hass || typeof hass.callService !== "function") {
    return Promise.reject(new Error("Home Assistant is not connected"));
  }
  try {
    const result = hass.callService(domain, service, data);
    return result && typeof result.then === "function" ? result : Promise.resolve();
  } catch (error) {
    return Promise.reject(error);
  }
}

function imageSource(config) {
  const image = config?.image;
  if (typeof image !== "string") return "";
  const value = image.trim();
  if (!value) return "";
  if (/^javascript:/i.test(value)) return "";
  return value;
}

function cssImage(url) {
  if (!url) return "none";
  const safe = url.replace(/["\\\n\r]/g, "");
  return `url("${safe}")`;
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        const maxH = 420;
        const scale = Math.min(1, maxW / img.width, maxH / img.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not resize that photo"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let quality = 0.66;
        let url = canvas.toDataURL("image/jpeg", quality);
        while (url.length > 130000 && quality > 0.42) {
          quality -= 0.08;
          url = canvas.toDataURL("image/jpeg", quality);
        }
        if (url.length > 180000) {
          reject(new Error("Photo is still too large. Use a /local/car.jpg path instead."));
          return;
        }
        resolve(url);
      };
      img.onerror = () => reject(new Error("Could not read that photo"));
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function pickEntity(states, domains, match) {
  const found = states.find((state) => {
    const id = String(state?.entity_id || "");
    const domain = id.split(".")[0];
    if (!domains.includes(domain)) return false;
    return match ? match(state, id) : true;
  });
  return found?.entity_id;
}

const CARD_STYLE = `
  :host { display: block; }
  * { box-sizing: border-box; }
  .plate {
    position: relative;
    overflow: hidden;
    color: #f4f0e8;
    background-color: #1a1714;
    background-position: center;
    background-size: cover;
    border-radius: var(--ha-card-border-radius, 12px);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, rgba(255,255,255,0.08));
    box-shadow: var(--ha-card-box-shadow, none);
  }
  .scrim {
    display: none;
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, rgba(14,12,10,0.18) 0%, rgba(14,12,10,0.72) 48%, rgba(10,9,8,0.9) 100%);
  }
  .plate.has-photo .scrim { display: block; }
  .body {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 12px 10px;
  }
  .head, .stat, .meta, .controls, .charge, .climate {
    display: flex;
    align-items: center;
  }
  .head { justify-content: space-between; gap: 10px; min-height: 22px; }
  .name {
    margin: 0;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .loc {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    max-width: 52%;
    color: rgba(244,240,232,0.78);
    font-size: 12px;
    line-height: 1.2;
  }
  .loc span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .stat { gap: 8px; }
  .stat svg, .loc svg, .meta svg, .charge svg { width: 15px; height: 15px; flex: none; }
  .track {
    flex: 1;
    height: 6px;
    border-radius: 99px;
    background: rgba(255,255,255,0.16);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    width: 0;
    border-radius: inherit;
    background: #e0a15a;
  }
  .fill.low { background: #d4694e; }
  .pct, .range, .meta, .charge, .hint, .note {
    font-size: 12px;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }
  .pct { min-width: 2.6rem; text-align: right; font-weight: 600; }
  .range { color: rgba(244,240,232,0.86); white-space: nowrap; }
  .charge { gap: 6px; color: rgba(244,240,232,0.8); }
  .charge.on { color: #f0c48a; }
  .meta { flex-wrap: wrap; gap: 6px 12px; color: rgba(244,240,232,0.86); }
  .meta span, .charge { min-width: 0; }
  .meta span { display: inline-flex; align-items: center; gap: 4px; }
  .controls { gap: 6px; }
  .climate {
    flex: 1;
    min-width: 0;
    gap: 2px;
    height: 36px;
    padding: 2px;
    border-radius: 10px;
    background: rgba(255,255,255,0.08);
    border: 1px solid rgba(255,255,255,0.12);
  }
  button {
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  button:disabled { opacity: 0.4; cursor: default; }
  .mode {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: 1;
    min-width: 0;
    height: 30px;
    padding: 0 8px;
    border-radius: 8px;
    text-align: left;
  }
  .mode svg { width: 15px; height: 15px; flex: none; }
  .mode b { font-weight: 600; font-size: 13px; }
  .mode small {
    display: block;
    color: rgba(244,240,232,0.68);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .step, .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    flex: none;
  }
  .step:hover, .icon-btn:hover, .mode:hover { background: rgba(255,255,255,0.08); }
  .step svg, .icon-btn svg { width: 16px; height: 16px; }
  .icon-btn {
    width: 36px;
    height: 36px;
    color: rgba(214, 214, 210, 0.72);
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.14);
  }
  .icon-btn.on {
    color: #f0c48a;
    background: rgba(224,161,90,0.22);
    border-color: rgba(224,161,90,0.8);
  }
  .icon-btn.idle {
    color: rgba(214, 214, 210, 0.35);
    background: transparent;
    border-color: rgba(255,255,255,0.08);
  }
  .icon-btn.honk {
    background: rgba(255,255,255,0.22);
  }
  .hint { margin: 0; color: rgba(244,240,232,0.62); }
  .note {
    margin: 0;
    color: #f0c48a;
    min-height: 0;
  }
  .note:empty { display: none; }
  @media (prefers-reduced-motion: reduce) {
    * { transition: none !important; animation: none !important; }
  }
`;

class SimpleCarCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("simple-car-card-editor");
  }

  static getStubConfig(hass) {
    const states = Object.values(hass?.states || {});
    const config = { name: "Car" };
    const battery = pickEntity(states, ["sensor"], (_state, id) => {
      return /battery/i.test(id) && !/range|power|temp/i.test(id);
    });
    const range = pickEntity(states, ["sensor"], (_state, id) => /range/i.test(id));
    const charging = pickEntity(states, ["binary_sensor", "sensor"], (state, id) => {
      return (
        state.attributes?.device_class === "battery_charging" ||
        /charg(ing|er_status|e_state)/i.test(id)
      );
    });
    const power = pickEntity(states, ["sensor"], (_state, id) => /charg(er|ing)_power|charge_power/i.test(id));
    const inside = pickEntity(states, ["sensor"], (_state, id) => /inside_temp|cabin_temp|interior_temp/i.test(id));
    const odometer = pickEntity(states, ["sensor"], (_state, id) => /odometer/i.test(id));
    const location = pickEntity(states, ["device_tracker"]);
    const heater = pickEntity(states, ["switch", "input_boolean"], (_state, id) => /steering/i.test(id));
    const climate = pickEntity(states, ["climate"]);
    const honk = pickEntity(states, ["button", "input_button", "script"], (_state, id) => /honk|horn/i.test(id));
    if (battery) config.battery_level = battery;
    if (range) config.battery_range = range;
    if (charging) config.charging = charging;
    if (power) config.charger_power = power;
    if (inside) config.inside_temperature = inside;
    if (odometer) config.odometer = odometer;
    if (location) config.location = location;
    if (heater) config.steering_wheel_heater = heater;
    if (climate) config.climate = climate;
    if (honk) config.honk = honk;
    return config;
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._note = "";
    this._html = "";
    this._image = "";
    this.shadowRoot.innerHTML = `<style>${CARD_STYLE}</style><div class="plate"><div class="scrim"></div><div class="body"></div></div>`;
    this.shadowRoot.addEventListener("click", (event) => this._onClick(event));
  }

  setConfig(config) {
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("Card configuration must be an object");
    }
    this._config = config;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    const config = this._config || {};
    let rows = 1;
    if (config.battery_level || config.battery_range) rows += 1;
    if (config.charging || config.charger_power) rows += 1;
    if (config.inside_temperature || config.odometer) rows += 1;
    if (config.steering_wheel_heater || config.climate || config.honk) rows += 1;
    return Math.min(4, Math.max(2, rows));
  }

  getGridOptions() {
    return { columns: 6, min_columns: 3, max_columns: 8, rows: "auto" };
  }

  _say(text) {
    this._note = text;
    this._html = "";
    this._render();
    clearTimeout(this._noteTimer);
    this._noteTimer = setTimeout(() => {
      this._note = "";
      this._html = "";
      this._render();
    }, 1400);
  }

  _fail(error) {
    this._say(error?.message || "The car did not respond");
  }

  _onClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    const action = target.dataset.action;
    const config = this._config || {};
    const hass = this._hass;
    if (action === "heater" && config.steering_wheel_heater) {
      const entity = config.steering_wheel_heater;
      const serviceDomain = domainOf(entity) === "input_boolean" ? "input_boolean" : "switch";
      callService(hass, serviceDomain, "toggle", { entity_id: entity }).catch((error) => this._fail(error));
      return;
    }
    if (action === "honk" && config.honk) {
      const entity = config.honk;
      const d = domainOf(entity);
      const service =
        d === "script" ? "turn_on" : d === "automation" ? "trigger" : d === "scene" ? "turn_on" : "press";
      const used = ["button", "input_button", "script", "automation", "scene"].includes(d) ? d : d || "button";
      callService(hass, used, service, { entity_id: entity })
        .then(() => this._say("Honk sent"))
        .catch((error) => this._fail(error));
      return;
    }
    if (action === "more" && config.climate) {
      const more = new CustomEvent("hass-more-info", {
        bubbles: true,
        composed: true,
        detail: { entityId: config.climate },
      });
      this.dispatchEvent(more);
      return;
    }
    if (action === "power" && config.climate) {
      const stateObj = stateOf(hass, config.climate);
      const modes = stateObj?.attributes?.hvac_modes || ["heat", "off"];
      const current = stateObj?.state;
      const next =
        current && current !== "off" && current !== "unavailable"
          ? "off"
          : modes.find((mode) => mode !== "off") || "heat";
      callService(hass, "climate", "set_hvac_mode", {
        entity_id: config.climate,
        hvac_mode: next,
      }).catch((error) => this._fail(error));
      return;
    }
    if (action === "temp" && config.climate) {
      const stateObj = stateOf(hass, config.climate);
      const current = Number(stateObj?.attributes?.temperature);
      if (!Number.isFinite(current)) return;
      const step = Number(stateObj.attributes?.target_temp_step) || 0.5;
      const min = Number(stateObj.attributes?.min_temp);
      const max = Number(stateObj.attributes?.max_temp);
      let next = Math.round((current + Number(target.dataset.dir) * step) * 10) / 10;
      if (Number.isFinite(min)) next = Math.max(min, next);
      if (Number.isFinite(max)) next = Math.min(max, next);
      callService(hass, "climate", "set_temperature", {
        entity_id: config.climate,
        temperature: next,
      }).catch((error) => this._fail(error));
    }
  }

  _render() {
    if (!this.shadowRoot || !this._config) return;
    const config = this._config;
    const hass = this._hass;
    const image = imageSource(config);
    const parts = [];
    const title = (config.name && String(config.name).trim()) || "Car";
    const location = config.location ? stateOf(hass, config.location) : null;
    const where = config.location ? locationLabel(location) : "";

    parts.push(`<div class="head"><h3 class="name">${esc(title)}</h3>`);
    if (config.location) {
      parts.push(
        `<div class="loc" title="${esc(where)}">${icon("pin")}<span>${esc(where)}</span></div>`,
      );
    }
    parts.push(`</div>`);

    const battery = config.battery_level ? stateOf(hass, config.battery_level) : null;
    const range = config.battery_range ? stateOf(hass, config.battery_range) : null;
    if (config.battery_level || config.battery_range) {
      const percent = batteryPercent(battery);
      parts.push(`<div class="stat">`);
      if (config.battery_level) {
        const width = percent == null ? 0 : percent;
        parts.push(
          `${icon("battery")}<div class="track" aria-hidden="true"><div class="fill${percent != null && percent < 20 ? " low" : ""}" style="width:${width}%"></div></div><div class="pct">${percent == null ? "—" : `${Math.round(percent)}%`}</div>`,
        );
      }
      if (config.battery_range) {
        parts.push(`<div class="range">${formatReading(range)}</div>`);
      }
      parts.push(`</div>`);
    }

    if (config.charging || config.charger_power) {
      const chargingState = config.charging ? stateOf(hass, config.charging) : null;
      const power = config.charger_power ? stateOf(hass, config.charger_power) : null;
      const active = config.charging ? isCharging(chargingState) : (readNumber(power) || 0) > 0;
      const label = config.charging ? chargingLabel(hass, chargingState) : "Charger";
      const powerText = config.charger_power ? formatReading(power) : "";
      const showPower = Boolean(config.charger_power) && powerText !== "—" && (active || !config.charging);
      parts.push(
        `<div class="charge${active ? " on" : ""}">${icon("zap")}<span>${esc(label)}${showPower ? ` · ${powerText}` : ""}</span></div>`,
      );
    }

    const inside = config.inside_temperature ? stateOf(hass, config.inside_temperature) : null;
    const odo = config.odometer ? stateOf(hass, config.odometer) : null;
    if (config.inside_temperature || config.odometer) {
      parts.push(`<div class="meta">`);
      if (config.inside_temperature) {
        parts.push(`<span>${icon("thermo")}${formatReading(inside)}</span>`);
      }
      if (config.odometer) {
        parts.push(`<span>${icon("gauge")}${formatReading(odo, { odometer: true })}</span>`);
      }
      parts.push(`</div>`);
    }

    const hasControls = config.climate || config.steering_wheel_heater || config.honk;
    if (hasControls) {
      parts.push(`<div class="controls">`);
      if (config.climate) {
        const climate = stateOf(hass, config.climate);
        const mode = climate?.state || "unavailable";
        const modeLabel = HVAC_LABEL[mode] || (mode === "unavailable" ? "—" : mode.replaceAll("_", " "));
        const target = climate?.attributes?.temperature;
        const targetText = Number.isFinite(Number(target))
          ? `${Number(target).toLocaleString(undefined, { maximumFractionDigits: 1 })}°`
          : "—";
        const busy = !climate || mode === "unavailable";
        parts.push(
          `<div class="climate"><button class="step" type="button" data-action="power" ${busy ? "disabled" : ""} aria-label="${mode === "off" ? "Turn climate on" : "Turn climate off"}">${icon("power")}</button><button class="mode" type="button" data-action="more" ${busy ? "disabled" : ""} aria-label="Open climate"><span><b>${esc(targetText)}</b><small>${esc(modeLabel)}</small></span></button><button class="step" type="button" data-action="temp" data-dir="-1" ${busy || !Number.isFinite(Number(target)) ? "disabled" : ""} aria-label="Decrease temperature">${icon("minus")}</button><button class="step" type="button" data-action="temp" data-dir="1" ${busy || !Number.isFinite(Number(target)) ? "disabled" : ""} aria-label="Increase temperature">${icon("plus")}</button></div>`,
        );
      }
      if (config.steering_wheel_heater) {
        const heater = stateOf(hass, config.steering_wheel_heater);
        const offline = isOffline(heater);
        const on = !offline && isOn(heater);
        parts.push(
          `<button class="icon-btn${on ? " on" : ""}${offline ? " idle" : ""}" type="button" data-action="heater" aria-pressed="${on ? "true" : "false"}" aria-label="Steering wheel warmer" title="${offline ? "Offline" : on ? "On" : "Off"}" ${offline ? "disabled" : ""}>${icon("wheel")}</button>`,
        );
      }
      if (config.honk) {
        const honk = stateOf(hass, config.honk);
        const missing = config.honk && hass && !honk;
        parts.push(
          `<button class="icon-btn${this._note === "Honk sent" ? " honk" : ""}" type="button" data-action="honk" aria-label="Honk" ${missing ? "disabled" : ""}>${icon("horn")}</button>`,
        );
      }
      parts.push(`</div>`);
    }

    const configured = FIELDS.some((field) => field.name !== "name" && config[field.name]);
    if (!configured && !image) {
      parts.push(`<p class="hint">Add any sensors in the card options. All of them are optional.</p>`);
    }
    parts.push(`<p class="note" role="status">${esc(this._note)}</p>`);

    const html = parts.join("");
    if (html === this._html && image === this._image) return;
    this._html = html;
    this._image = image;
    const plate = this.shadowRoot.querySelector(".plate");
    plate.classList.toggle("has-photo", Boolean(image));
    plate.style.backgroundImage = cssImage(image);
    this.shadowRoot.querySelector(".body").innerHTML = html;
  }
}

const EDITOR_STYLE = `
  :host { display: block; }
  * { box-sizing: border-box; }
  .editor {
    display: flex;
    flex-direction: column;
    gap: 16px;
    color: var(--primary-text-color, #1c1a17);
    font: inherit;
  }
  .photo {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border: 1px dashed var(--divider-color, rgba(0,0,0,0.24));
    border-radius: 12px;
  }
  .photo strong { font-size: 14px; font-weight: 600; }
  .hint, .msg { margin: 0; color: var(--secondary-text-color, #6f6a63); font-size: 12px; line-height: 1.45; }
  .msg { min-height: 1.2em; color: var(--error-color, #b94a3e); }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .thumb {
    width: 100%;
    height: 92px;
    object-fit: cover;
    border-radius: 8px;
    background: #1a1714;
  }
  input[type="text"], input[type="url"] {
    width: 100%;
    box-sizing: border-box;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(0,0,0,0.2));
    background: var(--card-background-color, #fff);
    color: inherit;
    font: inherit;
  }
  .fallback { display: flex; flex-direction: column; gap: 10px; }
  .fallback label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
  button.quiet {
    font: inherit;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(0,0,0,0.2));
    background: transparent;
    color: inherit;
    cursor: pointer;
  }
  .file {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  input[type="file"] { max-width: 100%; }
`;

class SimpleCarCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._config = {};
    this._hass = null;
    this._built = false;
  }

  setConfig(config) {
    const next = { ...(config || {}) };
    if (this._built && stable(next) === stable(this._config)) return;
    this._config = next;
    this._ensure();
    this._sync();
  }

  set hass(hass) {
    this._hass = hass;
    this._ensure();
    if (this._form) this._form.hass = hass;
  }

  connectedCallback() {
    this._ensure();
    this._sync();
  }

  _ensure() {
    if (this._built || !this.shadowRoot) return;
    this._built = true;
    this.shadowRoot.innerHTML = `
      <style>${EDITOR_STYLE}</style>
      <div class="editor">
        <section class="photo">
          <strong>Background picture</strong>
          <img class="thumb" alt="" hidden />
          <div class="row">
            <label class="file">Upload photo <input type="file" accept="image/*" /></label>
            <button class="quiet" type="button" data-clear>Remove</button>
          </div>
          <input class="url" type="text" placeholder="/local/car.jpg or https://…" spellcheck="false" aria-label="Background image address" />
          <p class="hint">Upload stores a small copy in the dashboard. For a sharper photo, put the file in config/www and use /local/car.jpg.</p>
        </section>
        <div class="form-slot"></div>
        <p class="msg" role="status"></p>
      </div>
    `;
    const slot = this.shadowRoot.querySelector(".form-slot");
    if (customElements.get("ha-form")) {
      const form = document.createElement("ha-form");
      form.computeLabel = (schema) => schema.label || schema.name;
      form.computeHelper = () => "";
      form.schema = FIELDS;
      form.addEventListener("value-changed", (event) => {
        event.stopPropagation();
        const value = event.detail?.value || {};
        const next = { ...this._config, ...value };
        for (const field of FIELDS) {
          if (value[field.name] == null || value[field.name] === "") delete next[field.name];
        }
        this._commit(next);
      });
      slot.append(form);
      this._form = form;
      if (this._hass) form.hass = this._hass;
    } else {
      const wrap = document.createElement("div");
      wrap.className = "fallback";
      this._inputs = {};
      for (const field of FIELDS) {
        const label = document.createElement("label");
        label.textContent = field.label;
        const input = document.createElement("input");
        input.type = "text";
        input.spellcheck = false;
        input.placeholder = field.name === "name" ? "Car" : "optional";
        input.addEventListener("change", () => {
          const next = { ...this._config };
          const value = input.value.trim();
          if (value) next[field.name] = value;
          else delete next[field.name];
          this._commit(next);
        });
        label.append(input);
        wrap.append(label);
        this._inputs[field.name] = input;
      }
      slot.append(wrap);
    }

    this.shadowRoot.querySelector('input[type="file"]').addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      event.target.value = "";
      if (!file) return;
      this._setMessage("");
      compressImage(file)
        .then((url) => this._commit({ ...this._config, image: url }))
        .catch((error) => this._setMessage(error.message));
    });
    this.shadowRoot.querySelector("[data-clear]").addEventListener("click", () => {
      const next = { ...this._config };
      delete next.image;
      this._setMessage("");
      this._commit(next);
    });
    const url = this.shadowRoot.querySelector(".url");
    url.addEventListener("change", () => {
      const next = { ...this._config };
      const value = url.value.trim();
      if (value) next.image = value;
      else delete next.image;
      this._commit(next);
    });
  }

  _formData() {
    const data = {};
    for (const field of FIELDS) {
      const value = this._config[field.name];
      if (value != null && value !== "") data[field.name] = value;
    }
    return data;
  }

  _sync() {
    if (!this._built) return;
    if (this._form) {
      this._form.data = this._formData();
      if (this._hass) this._form.hass = this._hass;
    }
    if (this._inputs) {
      for (const field of FIELDS) {
        const input = this._inputs[field.name];
        if (document.activeElement === input) continue;
        input.value = this._config[field.name] || "";
      }
    }
    const image = imageSource(this._config);
    const thumb = this.shadowRoot.querySelector(".thumb");
    if (image) {
      thumb.src = image;
      thumb.hidden = false;
    } else {
      thumb.removeAttribute("src");
      thumb.hidden = true;
    }
    const url = this.shadowRoot.querySelector(".url");
    if (url && this.shadowRoot.activeElement !== url) {
      url.value = image.startsWith("data:") ? "" : image;
      url.placeholder = image.startsWith("data:")
        ? "Uploaded photo in use — paste a path to replace it"
        : "/local/car.jpg or https://…";
    }
  }

  _setMessage(text) {
    const msg = this.shadowRoot?.querySelector(".msg");
    if (msg) msg.textContent = text || "";
  }

  _commit(next) {
    if (stable(next) === stable(this._config)) return;
    this._config = next;
    this._sync();
    const event = new Event("config-changed", { bubbles: true, composed: true });
    event.detail = { config: { ...next } };
    this.dispatchEvent(event);
  }
}

if (!customElements.get("simple-car-card")) {
  customElements.define("simple-car-card", SimpleCarCard);
}
if (!customElements.get("simple-car-card-editor")) {
  customElements.define("simple-car-card-editor", SimpleCarCardEditor);
}

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === "simple-car-card")) {
  window.customCards.push({
    type: "simple-car-card",
    name: "Simple Car Card",
    description: "Compact car card. Battery, range, charging, climate, honk, and a photo are all optional.",
    preview: true,
    documentationURL: "https://github.com/RunarG3/simple-car-card",
  });
}

console.info(
  `%c SIMPLE CAR CARD %c ${SIMPLE_CAR_CARD_VERSION} `,
  "color:#1a1714;background:#e0a15a;font-weight:700",
  "color:#e0a15a;background:#1a1714",
);
