import type { ReminderSettings, ReminderStatus } from "../shared/settings.js";

type SchedulerCallbacks = {
  onTrigger: () => void;
  onStatusChange: (status: ReminderStatus) => void;
};

export class ReminderScheduler {
  private timer: NodeJS.Timeout | null = null;
  private settings: ReminderSettings;
  private paused = false;
  private nextReminderAt: Date | null = null;
  private callbacks: SchedulerCallbacks;

  constructor(settings: ReminderSettings, callbacks: SchedulerCallbacks) {
    this.settings = settings;
    this.paused = !settings.enabled;
    this.callbacks = callbacks;
  }

  updateSettings(settings: ReminderSettings): void {
    this.settings = settings;
    this.paused = !settings.enabled;
    this.scheduleNext();
  }

  start(): ReminderStatus {
    this.paused = false;
    this.settings.enabled = true;
    this.scheduleNext();
    return this.getStatus();
  }

  pause(): ReminderStatus {
    this.paused = true;
    this.clearTimer();
    this.nextReminderAt = null;
    this.emitStatus();
    return this.getStatus();
  }

  triggerNow(): void {
    this.clearTimer();
    this.nextReminderAt = null;
    this.emitStatus();
    this.callbacks.onTrigger();
  }

  scheduleNext(): void {
    this.clearTimer();

    if (!this.settings.enabled || this.paused) {
      this.nextReminderAt = null;
      this.emitStatus();
      return;
    }

    const delayMs = this.settings.intervalMinutes * 60 * 1000;
    this.nextReminderAt = new Date(Date.now() + delayMs);
    this.timer = setTimeout(() => {
      this.timer = null;
      this.nextReminderAt = null;
      this.emitStatus();
      this.callbacks.onTrigger();
    }, delayMs);
    this.emitStatus();
  }

  getStatus(): ReminderStatus {
    return {
      enabled: this.settings.enabled,
      paused: this.paused,
      nextReminderAt: this.nextReminderAt?.toISOString() ?? null,
    };
  }

  private clearTimer(): void {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  private emitStatus(): void {
    this.callbacks.onStatusChange(this.getStatus());
  }
}
