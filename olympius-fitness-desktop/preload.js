const { contextBridge, ipcRenderer } = require('electron');

// Exposition sécurisée des API au processus de rendu
contextBridge.exposeInMainWorld('electronAPI', {
    // Sauvegarde des données
    saveData: (data) => ipcRenderer.invoke('save-data', data),
    
    // Chargement des données
    loadData: () => ipcRenderer.invoke('load-data'),
    
    // Exportation des données
    exportData: (type, data) => ipcRenderer.invoke('export-data', { type, data }),
    
    // Impression de ticket
    printTicket: (ticketData) => ipcRenderer.invoke('print-ticket', ticketData),
    
    // Sauvegarde de fichier
    saveFile: (options) => ipcRenderer.invoke('save-file', options),
    
    // Ouverture de fichier
    openFile: (options) => ipcRenderer.invoke('open-file', options),
    
    // Notification système
    showNotification: (title, body) => ipcRenderer.invoke('show-notification', { title, body }),
    
    // Événements du menu
    onMenuAction: (callback) => ipcRenderer.on('action', (event, action) => callback(action)),
    onExport: (callback) => ipcRenderer.on('export', (event, type) => callback(type)),
    onSwitchMode: (callback) => ipcRenderer.on('switch-mode', (event, mode) => callback(mode)),
    
    // Version de l'application
    getAppVersion: () => ipcRenderer.invoke('get-app-version')
});