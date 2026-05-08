import { app } from "electron";
import Store from "electron-store";
import { defaultSettings, type ReminderSettings } from "../shared/settings.js";

type StoreSchema = {
  settings: ReminderSettings;
};

const store = new Store<StoreSchema>({
  name: "rest-bell-settings",
  defaults: {
    settings: defaultSettings,
  },
});

export function getSettings(): ReminderSettings {
  return {
    ...defaultSettings,
    ...store.get("settings"),
  };
}

export function saveSettings(nextSettings: ReminderSettings): ReminderSettings {
  const normalized = normalizeSettings(nextSettings);
  store.set("settings", normalized);
  app.setLoginItemSettings({
    openAtLogin: normalized.launchAtLogin,
    openAsHidden: true,
  });
  return normalized;
}

export function normalizeSettings(settings: ReminderSettings): ReminderSettings {
  return {
    ...defaultSettings,
    ...settings,
    intervalMinutes: clampNumber(settings.intervalMinutes, 1, 24 * 60, defaultSettings.intervalMinutes),
    displaySeconds: clampNumber(settings.displaySeconds, 5, 10 * 60, defaultSettings.displaySeconds),
    backgroundOpacity: clampNumber(settings.backgroundOpacity, 10, 100, defaultSettings.backgroundOpacity),
  };
}

function clampNumber(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(Math.max(Math.round(value), min), max);
}
