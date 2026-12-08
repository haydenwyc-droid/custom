const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("crosshairDesktop", {
  enableOverlay: s => ipcRenderer.invoke("overlay-enable", s),
  disableOverlay: () => ipcRenderer.invoke("overlay-disable"),
  updateOverlay: s => ipcRenderer.send("overlay-update", s),
  onOverlaySettings: cb => ipcRenderer.on("overlay-settings", (_e, s) => cb(s))
});