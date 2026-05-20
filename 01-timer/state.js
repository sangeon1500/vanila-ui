import { store } from "./store";

const STORAGE_KEY = "timer:v1";
let lastPeriodSave = 0;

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

export { loadState, saveState };
