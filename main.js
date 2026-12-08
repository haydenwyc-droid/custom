const { app, BrowserWindow, ipcMain, screen } = require("electron");
const path = require("path");
let mainWindow, overlayWindow;

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1540, height: 960, minWidth: 900, minHeight: 720,
    backgroundColor: "#17181e",
    title: "Crosshair Custom",
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false }
  });
  mainWindow.loadFile("index.html");
  mainWindow.on("closed", () => { mainWindow = null; closeOverlay(); });
}

function createOverlay(settings) {
  if (overlayWindow && !overlayWindow.isDestroyed()) {
    overlayWindow.webContents.send("overlay-settings", settings);
    overlayWindow.showInactive();
    return;
  }
  const { x, y, width, height } = screen.getPrimaryDisplay().bounds;
  overlayWindow = new BrowserWindow({
    x, y, width, height, frame: false, transparent: true, backgroundColor: "#00000000",
    hasShadow: false, resizable: false, movable: false, minimizable: false, maximizable: false,
    closable: false, skipTaskbar: true, alwaysOnTop: true, focusable: false,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false }
  });
  overlayWindow.setAlwaysOnTop(true, "screen-saver");
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  overlayWindow.setIgnoreMouseEvents(true, { forward: true });
  overlayWindow.loadFile("overlay.html");
  overlayWindow.webContents.once("did-finish-load", () => overlayWindow?.webContents.send("overlay-settings", settings));
  overlayWindow.on("closed", () => { overlayWindow = null; });
}
function closeOverlay() { if (overlayWindow && !overlayWindow.isDestroyed()) overlayWindow.close(); overlayWindow = null; }

ipcMain.handle("overlay-enable", (_e, s) => { createOverlay(s || {}); return true; });
ipcMain.handle("overlay-disable", () => { closeOverlay(); return true; });
ipcMain.on("overlay-update", (_e, s) => { if (overlayWindow && !overlayWindow.isDestroyed()) overlayWindow.webContents.send("overlay-settings", s || {}); });

app.whenReady().then(() => { createMainWindow(); app.on("activate", () => { if (!BrowserWindow.getAllWindows().length) createMainWindow(); }); });
app.on("window-all-closed", () => { closeOverlay(); if (process.platform !== "darwin") app.quit(); });
app.on("before-quit", closeOverlay);
