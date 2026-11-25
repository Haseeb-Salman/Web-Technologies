const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const { createLibraryStore } = require('./backend/store');

let win, store;
function createWindow() {
  win = new BrowserWindow({
    width: 1440, height: 920, minWidth: 1100, minHeight: 720,
    backgroundColor: '#0b1220',
    title: 'LibraDesk Library Manager',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
}
app.whenReady().then(async () => {
  store = await createLibraryStore(app.getPath('userData'));
  ipcMain.handle('dashboard:get', () => store.dashboard());
  ipcMain.handle('books:list', (_, args) => store.listBooks(args || {}));
  ipcMain.handle('books:save', (_, data) => store.saveBook(data));
  ipcMain.handle('books:delete', (_, id) => store.deleteBook(id));
  ipcMain.handle('members:list', (_, args) => store.listMembers(args || {}));
  ipcMain.handle('members:save', (_, data) => store.saveMember(data));
  ipcMain.handle('members:delete', (_, id) => store.deleteMember(id));
  ipcMain.handle('transactions:list', (_, args) => store.listTransactions(args || {}));
  ipcMain.handle('transactions:issue', (_, data) => store.issueBook(data));
  ipcMain.handle('transactions:return', (_, id) => store.returnBook(id));
  ipcMain.handle('settings:get', () => store.getSettings());
  ipcMain.handle('settings:save', (_, data) => store.saveSettings(data));
  ipcMain.handle('backup:create', async () => {
    const { filePath, canceled } = await dialog.showSaveDialog(win, { title: 'Save database backup', defaultPath: `libradesk-backup-${new Date().toISOString().slice(0,10)}.sqlite`, filters: [{ name: 'SQLite Database', extensions: ['sqlite','db'] }] });
    if (canceled || !filePath) return { canceled: true };
    store.backup(filePath); return { success: true, filePath };
  });
  ipcMain.handle('backup:restore', async () => {
    const { filePaths, canceled } = await dialog.showOpenDialog(win, { title: 'Select database backup', properties: ['openFile'], filters: [{ name: 'SQLite Database', extensions: ['sqlite','db'] }] });
    if (canceled || !filePaths?.length) return { canceled: true };
    store.restore(filePaths[0]); return { success: true };
  });
  ipcMain.handle('reports:csv', async (_, kind) => {
    const { filePath, canceled } = await dialog.showSaveDialog(win, { defaultPath: `${kind}-${new Date().toISOString().slice(0,10)}.csv`, filters: [{ name: 'CSV', extensions: ['csv'] }] });
    if (canceled || !filePath) return { canceled: true };
    const rows = kind === 'books' ? store.listBooks({}) : kind === 'members' ? store.listMembers({}) : store.listTransactions({});
    const keys = rows.length ? Object.keys(rows[0]) : [];
    const csv = [keys.join(','), ...rows.map(row => keys.map(k => `"${String(row[k] ?? '').replaceAll('"','""')}"`).join(','))].join('\r\n');
    fs.writeFileSync(filePath, csv, 'utf8'); return { success: true, filePath };
  });
  ipcMain.handle('external:open', (_, url) => { if (/^https?:\/\//.test(url)) return shell.openExternal(url); });
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
