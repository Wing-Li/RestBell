import { app, BrowserWindow, screen } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ReminderSettings } from "../shared/settings.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let settingsWindow: BrowserWindow | null = null;
let reminderWindow: BrowserWindow | null = null;
let reminderCloseTimer: NodeJS.Timeout | null = null;

export function createSettingsWindow(): BrowserWindow {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.show();
    settingsWindow.focus();
    return settingsWindow;
  }

  settingsWindow = new BrowserWindow({
    width: 880,
    height: 720,
    minWidth: 760,
    minHeight: 620,
    title: "休息铃 Rest Bell",
    show: false,
    backgroundColor: "#f7f5ef",
    icon: path.join(app.getAppPath(), "assets/icon.png"),
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  settingsWindow.loadURL(getRendererUrl("settings"));
  attachDebugLogging(settingsWindow, "settings");
  settingsWindow.once("ready-to-show", () => settingsWindow?.show());
  settingsWindow.on("closed", () => {
    settingsWindow = null;
  });

  return settingsWindow;
}

export function showReminderWindow(settings: ReminderSettings, onClosed: () => void): void {
  closeReminderWindow();

  const display = screen.getPrimaryDisplay();
  reminderWindow = new BrowserWindow({
    x: display.bounds.x,
    y: display.bounds.y,
    width: display.bounds.width,
    height: display.bounds.height,
    frame: false,
    fullscreenable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: false,
    transparent: true,
    backgroundColor: "#00000000",
    icon: path.join(app.getAppPath(), "assets/icon.png"),
    webPreferences: {
      preload: getPreloadPath(),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  reminderWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  reminderWindow.setAlwaysOnTop(true, "screen-saver");
  reminderWindow.setFullScreenable(false);
  reminderWindow.setBounds(display.bounds);
  reminderWindow.loadURL(getRendererUrl("reminder"));
  attachDebugLogging(reminderWindow, "reminder");
  reminderWindow.on("closed", () => {
    reminderWindow = null;
    clearReminderCloseTimer();
    onClosed();
  });

  reminderCloseTimer = setTimeout(() => {
    closeReminderWindow();
  }, settings.displaySeconds * 1000);
}

export function closeReminderWindow(): void {
  clearReminderCloseTimer();

  const windowToClose = reminderWindow;
  reminderWindow = null;

  if (windowToClose && !windowToClose.isDestroyed()) {
    windowToClose.hide();
    windowToClose.destroy();
  }
}

export function closeSettingsWindow(): void {
  if (settingsWindow && !settingsWindow.isDestroyed()) {
    settingsWindow.close();
  }
}

export function sendToRenderers(channel: string, payload: unknown): void {
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(channel, payload);
  }
}

function clearReminderCloseTimer(): void {
  if (reminderCloseTimer) {
    clearTimeout(reminderCloseTimer);
    reminderCloseTimer = null;
  }
}

function getRendererUrl(page: "settings" | "reminder"): string {
  if (!app.isPackaged) {
    return `http://127.0.0.1:5173/?page=${page}`;
  }

  const filePath = path.join(__dirname, "../renderer/index.html");
  return `file://${filePath}?page=${page}`;
}

function getPreloadPath(): string {
  if (!app.isPackaged) {
    return path.join(process.cwd(), "src/main/preload.cjs");
  }

  return path.join(__dirname, "preload.cjs");
}

function attachDebugLogging(window: BrowserWindow, name: string): void {
  window.webContents.on("did-fail-load", (_event, errorCode, errorDescription, validatedURL) => {
    console.error(`[${name}] failed to load ${validatedURL}: ${errorCode} ${errorDescription}`);
  });

  window.webContents.on("console-message", (_event, level, message) => {
    if (level >= 2) {
      console.error(`[${name}] ${message}`);
    }
  });
}
