const { app, BrowserWindow, Menu, Tray, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
let tray = null;

// Chemin vers le dossier des données de l'application
const userDataPath = app.getPath('userData');
const dataDir = path.join(userDataPath, 'olympius-data');

// Créer le dossier de données s'il n'existe pas
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Fonction pour créer la fenêtre principale
function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1200,
        minHeight: 800,
        icon: path.join(__dirname, 'build/icons/icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        show: false,
        frame: true,
        titleBarStyle: 'default'
    });

    // Charger le fichier HTML principal
    mainWindow.loadFile('src/index.html');

    // Afficher la fenêtre une fois prête
    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        
        // Optionnel: Ouvrir les DevTools en développement
        if (process.argv.includes('--dev')) {
            mainWindow.webContents.openDevTools();
        }
    });

    // Gérer la fermeture de la fenêtre
    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Créer le menu de l'application
    createApplicationMenu();
}

// Créer le menu de l'application
function createApplicationMenu() {
    const template = [
        {
            label: 'Fichier',
            submenu: [
                {
                    label: 'Nouveau membre',
                    accelerator: 'CmdOrCtrl+N',
                    click: () => {
                        mainWindow.webContents.send('action', 'new-member');
                    }
                },
                {
                    label: 'Enregistrer une présence',
                    accelerator: 'CmdOrCtrl+P',
                    click: () => {
                        mainWindow.webContents.send('action', 'record-presence');
                    }
                },
                { type: 'separator' },
                {
                    label: 'Exporter les données',
                    submenu: [
                        {
                            label: 'Exporter membres (CSV)',
                            click: () => {
                                mainWindow.webContents.send('export', 'members-csv');
                            }
                        },
                        {
                            label: 'Exporter présence (CSV)',
                            click: () => {
                                mainWindow.webContents.send('export', 'presence-csv');
                            }
                        },
                        {
                            label: 'Sauvegarder complète (JSON)',
                            click: () => {
                                mainWindow.webContents.send('backup', 'full');
                            }
                        }
                    ]
                },
                { type: 'separator' },
                {
                    label: 'Imprimer',
                    accelerator: 'CmdOrCtrl+P',
                    click: () => {
                        mainWindow.webContents.print();
                    }
                },
                { type: 'separator' },
                {
                    label: 'Quitter',
                    accelerator: 'CmdOrCtrl+Q',
                    role: 'quit'
                }
            ]
        },
        {
            label: 'Édition',
            submenu: [
                { label: 'Annuler', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
                { label: 'Rétablir', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
                { type: 'separator' },
                { label: 'Couper', accelerator: 'CmdOrCtrl+X', role: 'cut' },
                { label: 'Copier', accelerator: 'CmdOrCtrl+C', role: 'copy' },
                { label: 'Coller', accelerator: 'CmdOrCtrl+V', role: 'paste' },
                { label: 'Sélectionner tout', accelerator: 'CmdOrCtrl+A', role: 'selectAll' }
            ]
        },
        {
            label: 'Affichage',
            submenu: [
                { label: 'Recharger', accelerator: 'CmdOrCtrl+R', role: 'reload' },
                { label: 'Forcer le rechargement', accelerator: 'Shift+CmdOrCtrl+R', role: 'forceReload' },
                { label: 'Outils de développement', accelerator: 'CmdOrCtrl+Shift+I', role: 'toggleDevTools' },
                { type: 'separator' },
                { label: 'Plein écran', accelerator: 'F11', role: 'togglefullscreen' },
                { type: 'separator' },
                {
                    label: 'Mode',
                    submenu: [
                        {
                            label: 'Mode Public',
                            type: 'checkbox',
                            checked: true,
                            click: () => {
                                mainWindow.webContents.send('switch-mode', 'public');
                            }
                        },
                        {
                            label: 'Mode Gérant',
                            type: 'checkbox',
                            click: () => {
                                mainWindow.webContents.send('switch-mode', 'manager');
                            }
                        }
                    ]
                }
            ]
        },
        {
            label: 'Aide',
            submenu: [
                {
                    label: 'Documentation',
                    click: () => {
                        shell.openExternal('https://github.com/votre-repo/olympius-fitness/wiki');
                    }
                },
                {
                    label: 'Rapporter un bug',
                    click: () => {
                        shell.openExternal('https://github.com/votre-repo/olympius-fitness/issues');
                    }
                },
                { type: 'separator' },
                {
                    label: 'À propos',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'À propos de OLIYMPIUS FITNESS',
                            message: 'OLIYMPIUS FITNESS',
                            detail: `Version: ${app.getVersion()}\nDéveloppeur: RAKOTONIRINA Rado\nContact: 034 60 761 00\n© ${new Date().getFullYear()} Tous droits réservés`,
                            buttons: ['OK']
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);
    Menu.setApplicationMenu(menu);
}

// Créer l'icône dans la barre des tâches (tray)
function createTray() {
    tray = new Tray(path.join(__dirname, 'build/icons/tray-icon.png'));
    const contextMenu = Menu.buildFromTemplate([
        {
            label: 'Afficher',
            click: () => {
                mainWindow.show();
            }
        },
        {
            label: 'Nouveau membre',
            click: () => {
                mainWindow.webContents.send('action', 'new-member');
                mainWindow.show();
            }
        },
        {
            label: 'Présence rapide',
            click: () => {
                mainWindow.webContents.send('action', 'quick-presence');
                mainWindow.show();
            }
        },
        { type: 'separator' },
        {
            label: 'Quitter',
            role: 'quit'
        }
    ]);

    tray.setToolTip('OLIYMPIUS FITNESS');
    tray.setContextMenu(contextMenu);

    // Double-clic sur l'icône pour afficher la fenêtre
    tray.on('double-click', () => {
        mainWindow.show();
    });
}

// Événements IPC (Communication entre le processus principal et le rendu)
ipcMain.handle('save-data', async (event, data) => {
    try {
        const filePath = path.join(dataDir, 'database.json');
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
});

ipcMain.handle('load-data', async () => {
    try {
        const filePath = path.join(dataDir, 'database.json');
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, 'utf-8');
            return JSON.parse(data);
        }
        return null;
    } catch (error) {
        console.error('Erreur lors du chargement des données:', error);
        return null;
    }
});

ipcMain.handle('export-data', async (event, { type, data }) => {
    const { dialog } = require('electron');
    const filePath = dialog.showSaveDialogSync(mainWindow, {
        defaultPath: `olympius-${type}-${new Date().toISOString().split('T')[0]}.csv`,
        filters: [
            { name: 'CSV Files', extensions: ['csv'] },
            { name: 'All Files', extensions: ['*'] }
        ]
    });

    if (filePath) {
        try {
            fs.writeFileSync(filePath, data, 'utf-8');
            return { success: true, path: filePath };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
    return { success: false, error: 'Annulé par l\'utilisateur' };
});

ipcMain.handle('print-ticket', async (event, ticketData) => {
    // Logique d'impression spécifique
    mainWindow.webContents.print({
        silent: false,
        printBackground: true,
        margins: {
            marginType: 'custom',
            top: 0,
            bottom: 0,
            left: 0,
            right: 0
        }
    });
});

// Gérer le single instance (éviter plusieurs instances)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
    app.quit();
} else {
    app.on('second-instance', () => {
        if (mainWindow) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
        }
    });

    // Quand Electron est prêt
    app.whenReady().then(() => {
        createWindow();
        createTray();

        app.on('activate', () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
    });
}

// Fermer l'application
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// Gérer les erreurs non capturées
process.on('uncaughtException', (error) => {
    console.error('Erreur non capturée:', error);
    dialog.showErrorBox('Erreur', `Une erreur est survenue:\n\n${error.message}`);
});