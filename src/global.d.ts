import type { ReminderSettings, ReminderStatus } from "./shared/settings";

declare global {
  interface Window {
    restBell: {
      getSettings: () => Promise<ReminderSettings>;
      saveSettings: (settings: ReminderSettings) => Promise<ReminderSettings>;
      getStatus: () => Promise<ReminderStatus>;
      start: () => Promise<ReminderStatus>;
      pause: () => Promise<ReminderStatus>;
      triggerNow: () => Promise<void>;
      closeSettings: () => Promise<void>;
      closeReminder: () => Promise<void>;
      snooze: () => Promise<void>;
      onSettingsUpdated: (callback: (settings: ReminderSettings) => void) => () => void;
      onStatusUpdated: (callback: (status: ReminderStatus) => void) => () => void;
    };
  }
}

export {};
