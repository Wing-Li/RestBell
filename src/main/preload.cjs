const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("restBell", {
  getSettings: () => ipcRenderer.invoke("settings:get"),
  saveSettings: (settings) => ipcRenderer.invoke("settings:save", settings),
  getStatus: () => ipcRenderer.invoke("scheduler:status"),
  start: () => ipcRenderer.invoke("scheduler:start"),
  pause: () => ipcRenderer.invoke("scheduler:pause"),
  triggerNow: () => ipcRenderer.invoke("scheduler:trigger-now"),
  closeSettings: () => ipcRenderer.invoke("settings:close"),
  closeReminder: () => ipcRenderer.invoke("reminder:close"),
  snooze: () => ipcRenderer.invoke("reminder:snooze"),
  onSettingsUpdated: (callback) => {
    const listener = (_event, settings) => callback(settings);
    ipcRenderer.on("settings:updated", listener);
    return () => ipcRenderer.removeListener("settings:updated", listener);
  },
  onStatusUpdated: (callback) => {
    const listener = (_event, status) => callback(status);
    ipcRenderer.on("scheduler:status-updated", listener);
    return () => ipcRenderer.removeListener("scheduler:status-updated", listener);
  },
});
