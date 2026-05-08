export type ReminderTheme = "simple" | "soft" | "strong";

export type ReminderSettings = {
  enabled: boolean;
  intervalMinutes: number;
  displaySeconds: number;
  title: string;
  message: string;
  theme: ReminderTheme;
  backgroundOpacity: number;
  showCountdown: boolean;
  launchAtLogin: boolean;
};

export type ReminderStatus = {
  enabled: boolean;
  paused: boolean;
  nextReminderAt: string | null;
};

export const defaultSettings: ReminderSettings = {
  enabled: true,
  intervalMinutes: 30,
  displaySeconds: 20,
  title: "该休息了",
  message: "站起来活动一下，看看远处，让眼睛和身体都放松一下。",
  theme: "soft",
  backgroundOpacity: 100,
  showCountdown: true,
  launchAtLogin: false,
};
