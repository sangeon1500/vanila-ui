const store = {
  mode: "idle", // idle, running, paused, done
  durationSeconds: 25 * 60,
  endAt: null,
  pauseLeftMs: null,
  lastSavedAt: 0,
};
const STORAGE_KEY = "timer:v1";

let lastPeriodSave = 0;
let tickId = null;

const saveState = (force = false) => {
  const now = Date.now();
  const { mode, durationSeconds, endAt, pauseLeftMs } = store;

  if (!force && mode === "running" && now - lastPeriodSave < 5000) {
    lastPeriodSave = now;
  }

  const data = {
    mode,
    durationSeconds,
    endAt,
    pauseLeftMs,
    lastSavedAt: now,
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error(error);
  }
};

const renderActionMap = {
  idle: start,
  done: start,
  running: pause,
  paused: resume,
};

const render = () => {
  const $time = document.querySelector("[data-time]");
  const $primary = document.querySelector("[data-primary]");
  const $reset = document.querySelector("[data-reset]");

  const { mode } = store;

  $primary.addEventListener("click", () => {
    renderActionMap[mode]?.();
  });

  $reset.addEventListener("click", reset);
};

const leftMs = (currentMode) => {
  const { durationSeconds, endAt, pauseLeftMs } = store;
  const leftMsMap = {
    idle: durationSeconds * 1000,
    running: Math.max(0, endAt - Date.now()),
    paused: pauseLeftMs,
    done: 0,
  };

  return leftMsMap[currentMode];
};

const formsatMmSs = (ms) => {
  const seconds = Math.ceil(ms / 1000);
  const stringMinutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const stringSeconds = String(seconds % 60).padStart(2, "0");

  return `${stringMinutes}:${stringSeconds}`;
};

const saveStateRender = () => {
  saveState();
  render();
};

const start = () => {
  const now = Date.now();
  store.mode = "running";
  store.endAt = now + store.durationSeconds * 1000;
  store.pauseLeftMs = null;
  saveStateRender();
};

const pause = () => {
  if (store.mode !== "running") return;
  const now = Date.now();
  store.mode = "paused";
  store.pauseLeftMs = Math.max(0, store.endAt - now);
  store.endAt = null;
  saveStateRender();
};

const resume = () => {
  if (store.mode !== "paused") return;
  const now = Date.now();
  store.mode = "running";
  store.endAt = now + store.pauseLeftMs;
  store.pauseLeftMs = null;
  saveStateRender();
};

const reset = () => {
  store.mode = "idle";
  store.endAt = null;
  store.pauseLeftMs = null;
  saveStateRender();
};

const startTick = () => {
  if (tickId) return;
  tickId = setInterval(() => {
    if (store.mode !== "running") return;

    const ms = leftMs();

    if (ms <= 0) {
      store.mode = "done";
      store.endAt = null;
      saveState();
      return;
    }

    render();
  }, 1000);
};

const stopTick = () => {
  if (!tickId) return;
  clearInterval(tickId);
  tickId = null;
};

const loadState = () => {
  try {
    const getDataString = localStorage.getItem(STORAGE_KEY);
    if (!getDataString) return;

    const data = JSON.parse(getDataString);

    const { mode, durationSeconds, endAt, pauseLeftMs, lastSavedAt } = data;
    const { mode: currentMode, durationSeconds: currentDurationSeconds } =
      store;

    store.mode = mode ?? currentMode;
    store.durationSeconds = durationSeconds ?? currentDurationSeconds;
    store.endAt = endAt ?? null;
    store.pauseLeftMs = pauseLeftMs ?? null;
    store.lastSavedAt = lastSavedAt ?? 0;
  } catch (error) {
    console.error(error);
  }
};
