const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('libraryAPI', {
  dashboard: () => ipcRenderer.invoke('dashboard:get'),
  books: { list: args => ipcRenderer.invoke('books:list', args), save: data => ipcRenderer.invoke('books:save', data), delete: id => ipcRenderer.invoke('books:delete', id) },
  members: { list: args => ipcRenderer.invoke('members:list', args), save: data => ipcRenderer.invoke('members:save', data), delete: id => ipcRenderer.invoke('members:delete', id) },
  transactions: { list: args => ipcRenderer.invoke('transactions:list', args), issue: data => ipcRenderer.invoke('transactions:issue', data), returnBook: id => ipcRenderer.invoke('transactions:return', id) },
  settings: { get: () => ipcRenderer.invoke('settings:get'), save: data => ipcRenderer.invoke('settings:save', data) },
  backup: { create: () => ipcRenderer.invoke('backup:create'), restore: () => ipcRenderer.invoke('backup:restore') },
  exportCSV: kind => ipcRenderer.invoke('reports:csv', kind)
});
