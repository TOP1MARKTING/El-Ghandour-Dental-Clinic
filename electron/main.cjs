const { app, BrowserWindow, shell } = require('electron')
const path = require('path')

const SITE_URL = 'https://elghandourrdentalclinic.vercel.app'

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 360,
    minHeight: 600,
    icon: path.join(__dirname, '..', 'resources', 'icon.png'),
    title: 'عيادة الغندور',
    backgroundColor: '#f3f6fb',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  win.loadURL(SITE_URL)

  // الروابط الخارجية تفتح في المتصفح، وروابط الموقع تشتغل جوّه التطبيق
  win.webContents.setWindowOpenHandler(({ url }) => {
    try {
      const target = new URL(url)
      if (target.origin === new URL(SITE_URL).origin) return { action: 'allow' }
      void shell.openExternal(url)
      return { action: 'deny' }
    } catch {
      return { action: 'deny' }
    }
  })

  win.webContents.on('did-fail-load', (_event, _code, _desc, url) => {
    if (url && url.startsWith(SITE_URL)) {
      void win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(
        '<div style="display:grid;place-items:center;height:100vh;font-family:Tahoma,sans-serif;text-align:center;color:#334155">' +
        '<div><h2>مفيش اتصال بالإنترنت</h2><p>نظام العيادة محتاج إنترنت عشان يشتغل (تسجيل الدخول والبيانات).</p></div></div>',
      ))
    }
  })
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
