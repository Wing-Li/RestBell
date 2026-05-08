import { app, ipcMain, Menu, nativeImage, Tray } from "electron";
import path from "node:path";
import { getSettings, saveSettings } from "./settingsStore.js";
import { ReminderScheduler } from "./reminderScheduler.js";
import {
  closeReminderWindow,
  closeSettingsWindow,
  createSettingsWindow,
  sendToRenderers,
  showReminderWindow,
} from "./windowManager.js";
import type { ReminderSettings, ReminderStatus } from "../shared/settings.js";

let tray: Tray | null = null;
let scheduler: ReminderScheduler;
let isQuitting = false;

app.setName("休息铃");

const gotLock = app.requestSingleInstanceLock();

if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    createSettingsWindow();
  });

  app.whenReady().then(() => {
    app.dock?.setIcon(nativeImage.createFromPath(path.join(app.getAppPath(), "assets/icon.png")));

    const settings = getSettings();
    scheduler = new ReminderScheduler(settings, {
      onTrigger: () => {
        showReminderWindow(getSettings(), () => {
          scheduler.scheduleNext();
        });
      },
      onStatusChange: (status) => {
        updateTrayMenu(status);
        sendToRenderers("scheduler:status-updated", status);
      },
    });

    registerIpcHandlers();
    createTray();
    createSettingsWindow();
    scheduler.scheduleNext();
  });
}

app.on("window-all-closed", () => {
  if (!isQuitting) {
    return;
  }
});

app.on("before-quit", () => {
  isQuitting = true;
});

function registerIpcHandlers(): void {
  ipcMain.handle("settings:get", () => getSettings());
  ipcMain.handle("settings:save", (_event, nextSettings: ReminderSettings) => {
    const settings = saveSettings(nextSettings);
    scheduler.updateSettings(settings);
    sendToRenderers("settings:updated", settings);
    updateTrayMenu(scheduler.getStatus());
    return settings;
  });
  ipcMain.handle("scheduler:status", () => scheduler.getStatus());
  ipcMain.handle("scheduler:start", () => {
    const settings = saveSettings({ ...getSettings(), enabled: true });
    scheduler.updateSettings(settings);
    return scheduler.start();
  });
  ipcMain.handle("scheduler:pause", () => {
    const settings = saveSettings({ ...getSettings(), enabled: false });
    scheduler.updateSettings(settings);
    return scheduler.pause();
  });
  ipcMain.handle("scheduler:trigger-now", () => {
    scheduler.triggerNow();
  });
  ipcMain.handle("settings:close", () => {
    closeSettingsWindow();
  });
  ipcMain.handle("reminder:close", () => {
    closeReminderWindow();
  });
  ipcMain.handle("reminder:snooze", () => {
    closeReminderWindow();
    setTimeout(() => scheduler.triggerNow(), 5 * 60 * 1000);
  });
}

function createTray(): void {
  tray = new Tray(createTrayIcon());
  tray.setToolTip("休息铃 Rest Bell");
  tray.on("click", () => createSettingsWindow());
  updateTrayMenu(scheduler.getStatus());
}

function updateTrayMenu(status: ReminderStatus): void {
  if (!tray) {
    return;
  }

  const nextReminderText = status.nextReminderAt
    ? `下次提醒：${formatTime(status.nextReminderAt)}`
    : "下次提醒：未安排";

  const menu = Menu.buildFromTemplate([
    {
      label: "打开设置",
      click: () => createSettingsWindow(),
    },
    {
      label: status.paused ? "开始提醒" : "暂停提醒",
      click: () => {
        if (status.paused) {
          void scheduler.start();
          void saveSettings({ ...getSettings(), enabled: true });
        } else {
          void scheduler.pause();
          void saveSettings({ ...getSettings(), enabled: false });
        }
      },
    },
    {
      label: "立即提醒一次",
      click: () => scheduler.triggerNow(),
    },
    { type: "separator" },
    {
      label: nextReminderText,
      enabled: false,
    },
    { type: "separator" },
    {
      label: "退出休息铃",
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);

  tray.setContextMenu(menu);
}

function createTrayIcon(): Electron.NativeImage {
  const iconPath = path.join(app.getAppPath(), "assets/icon.png");
  const image = nativeImage.createFromPath(iconPath);

  if (!image.isEmpty()) {
    return image.resize({ width: 18, height: 18 });
  }

  const fallback = nativeImage.createFromDataURL(
    "data:image/svg+xml;charset=utf-8,%3Csvg width='32' height='32' viewBox='0 0 32 32' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='16' cy='16' r='12' fill='black'/%3E%3C/svg%3E",
  );
  fallback.setTemplateImage(true);
  return fallback;
}

function formatTime(isoString: string): string {
  return new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

export function getIsQuitting(): boolean {
  return isQuitting;
}
