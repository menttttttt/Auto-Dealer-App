import { app, BrowserWindow, Menu, shell, dialog } from "electron"
import { join } from "path"
import { spawn } from "child_process"

const isDev = process.env.NODE_ENV === "development"
const port = process.env.PORT || 3000

let mainWindow: BrowserWindow | null = null
let nextProcess: any = null

function createWindow(): void {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true,
    },
    icon: join(__dirname, "../public/icon.png"),
    titleBarStyle: "default",
    show: false,
  })

  // Set application menu
  const template: any = [
    {
      label: "File",
      submenu: [
        {
          label: "Keluar",
          accelerator: "CmdOrCtrl+Q",
          click: () => {
            app.quit()
          },
        },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { label: "Undo", accelerator: "CmdOrCtrl+Z", role: "undo" },
        { label: "Redo", accelerator: "Shift+CmdOrCtrl+Z", role: "redo" },
        { type: "separator" },
        { label: "Cut", accelerator: "CmdOrCtrl+X", role: "cut" },
        { label: "Copy", accelerator: "CmdOrCtrl+C", role: "copy" },
        { label: "Paste", accelerator: "CmdOrCtrl+V", role: "paste" },
      ],
    },
    {
      label: "View",
      submenu: [
        { label: "Reload", accelerator: "CmdOrCtrl+R", role: "reload" },
        { label: "Force Reload", accelerator: "CmdOrCtrl+Shift+R", role: "forceReload" },
        { label: "Toggle Developer Tools", accelerator: "F12", role: "toggleDevTools" },
        { type: "separator" },
        { label: "Actual Size", accelerator: "CmdOrCtrl+0", role: "resetZoom" },
        { label: "Zoom In", accelerator: "CmdOrCtrl+Plus", role: "zoomIn" },
        { label: "Zoom Out", accelerator: "CmdOrCtrl+-", role: "zoomOut" },
        { type: "separator" },
        { label: "Toggle Fullscreen", accelerator: "F11", role: "togglefullscreen" },
      ],
    },
    {
      label: "Window",
      submenu: [
        { label: "Minimize", accelerator: "CmdOrCtrl+M", role: "minimize" },
        { label: "Close", accelerator: "CmdOrCtrl+W", role: "close" },
      ],
    },
    {
      label: "Help",
      submenu: [
        {
          label: "Tentang AutoDealer Pro",
          click: () => {
            dialog.showMessageBox(mainWindow!, {
              type: "info",
              title: "Tentang AutoDealer Pro",
              message: "AutoDealer Pro v1.0.0",
              detail: "Sistem Akuntansi Showroom Mobil\n\nDikembangkan dengan Next.js dan Electron",
            })
          },
        },
      ],
    },
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)

  // Load the app
  if (isDev) {
    mainWindow.loadURL(`http://localhost:${port}`)
    // Open DevTools in development
    mainWindow.webContents.openDevTools()
  } else {
    // Start Next.js server in production
    startNextServer()
    mainWindow.loadURL(`http://localhost:${port}`)
  }

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: "deny" }
  })

  // Show window when ready
  mainWindow.once("ready-to-show", () => {
    mainWindow?.show()
  })

  // Handle window closed
  mainWindow.on("closed", () => {
    mainWindow = null
    if (nextProcess) {
      nextProcess.kill()
    }
  })
}

function startNextServer() {
  const nextPath = join(__dirname, "../node_modules/.bin/next")
  const appPath = join(__dirname, "..")

  nextProcess = spawn("node", [nextPath, "start", "-p", port.toString()], {
    cwd: appPath,
    stdio: "pipe",
  })

  nextProcess.stdout?.on("data", (data: Buffer) => {
    console.log(`Next.js: ${data.toString()}`)
  })

  nextProcess.stderr?.on("data", (data: Buffer) => {
    console.error(`Next.js Error: ${data.toString()}`)
  })
}

// App event handlers
app.whenReady().then(() => {
  createWindow()

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit()
  }
})

app.on("before-quit", () => {
  if (nextProcess) {
    nextProcess.kill()
  }
})

// Security: Prevent new window creation
app.on("web-contents-created", (event, contents) => {
  contents.on("new-window", (navigationEvent, navigationURL) => {
    navigationEvent.preventDefault()
    shell.openExternal(navigationURL)
  })
})
