const { app, BrowserWindow, dialog, shell } = require("electron");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");

let mainWindow = null;
const logFile = path.join(
  process.env.TEMP || process.env.TMP || __dirname,
  "devproject-manager-electron.log",
);

function log(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFileSync(logFile, line);
  } catch {
    // Logging must never block app startup.
  }
  console.log(message);
}

process.on("uncaughtException", (error) => {
  log(`uncaughtException: ${error.stack || error.message}`);
});

process.on("unhandledRejection", (error) => {
  log(`unhandledRejection: ${error instanceof Error ? error.stack : String(error)}`);
});

function getIconPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "assets", "icon.ico")
    : path.join(__dirname, "..", "build", "icon.ico");
}

function getServerPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, "app", "server.js")
    : path.join(__dirname, "..", ".next", "standalone", "server.js");
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      server.close(() => resolve(address.port));
    });
  });
}

function waitForServer(port, timeoutMs = 30000) {
  const start = Date.now();

  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(`http://127.0.0.1:${port}`, (response) => {
        response.resume();
        resolve();
      });

      request.on("error", () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error("The local Next.js server did not start in time."));
          return;
        }
        setTimeout(check, 350);
      });
    };

    check();
  });
}

async function startNextServer() {
  const serverPath = getServerPath();
  const port = await getFreePort();

  log(`Starting Next server from ${serverPath} on port ${port}`);

  process.env.HOSTNAME = "127.0.0.1";
  process.env.PORT = String(port);
  process.env.NEXT_TELEMETRY_DISABLED = "1";
  process.env.NODE_ENV = "production";

  require(serverPath);
  await waitForServer(port);
  log(`Next server is ready on port ${port}`);
  return `http://127.0.0.1:${port}`;
}

function createWindow(url) {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 940,
    minWidth: 1040,
    minHeight: 720,
    title: "DevProject Manager",
    icon: getIconPath(),
    backgroundColor: "#0d1110",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({ url: nextUrl }) => {
    shell.openExternal(nextUrl);
    return { action: "deny" };
  });

  mainWindow.loadURL(url);
}

app.whenReady().then(async () => {
  try {
    log(`Electron ready. Packaged=${app.isPackaged}`);
    const url = await startNextServer();
    createWindow(url);
    log(`Window created for ${url}`);
  } catch (error) {
    log(`Startup failed: ${error instanceof Error ? error.stack : String(error)}`);
    dialog.showErrorBox(
      "DevProject Manager failed to start",
      error instanceof Error ? error.message : String(error),
    );
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0 && mainWindow) {
    mainWindow.show();
  }
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
