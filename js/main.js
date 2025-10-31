// Main Application Entry Point

/**
 * Application state
 */
const AppState = {
    initialized: false,
    currentResult: null,
    batchResults: [],
    settings: {
        autoDownload: true,
        preserveQuality: true,
        imageFormat: 'keep'
    }
};

/**
 * Initialize application
 */
function initApp() {
    console.log('Initializing File Disguiser Application...');
    
    // Check browser compatibility
    const support = Utils.checkBrowserSupport();
    if (!support.fileAPI || !support.arrayBuffer) {
        alert('您的浏览器不支持必需的功能，请使用现代浏览器访问本网站');
        return;
    }

    // Initialize modules
    try {
        UIController.init();
        EventHandlers.init();
        EventHandlers.setupPasteHandler();
        EventHandlers.setupNetworkHandlers();
        EventHandlers.setupVisibilityHandler();
        
        AppState.initialized = true;
        console.log('Application initialized successfully');
        
        // Show welcome message
        setTimeout(() => {
            UIController.showToast('欢迎使用文件伪装工具！', 'success');
        }, 500);
        
    } catch (error) {
        console.error('Initialization error:', error);
        alert('应用初始化失败: ' + error.message);
    }
}

/**
 * Load settings from localStorage
 */
function loadSettings() {
    try {
        const saved = localStorage.getItem('fileDisguiserSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            AppState.settings = { ...AppState.settings, ...settings };
            
            // Apply settings to UI
            if (UIController.elements.autoDownload) {
                UIController.elements.autoDownload.checked = AppState.settings.autoDownload;
            }
            if (UIController.elements.preserveQuality) {
                UIController.elements.preserveQuality.checked = AppState.settings.preserveQuality;
            }
            if (UIController.elements.imageFormat) {
                UIController.elements.imageFormat.value = AppState.settings.imageFormat;
            }
        }
    } catch (error) {
        console.error('Failed to load settings:', error);
    }
}

/**
 * Save settings to localStorage
 */
function saveSettings() {
    try {
        // Get current settings from UI
        if (UIController.elements.autoDownload) {
            AppState.settings.autoDownload = UIController.elements.autoDownload.checked;
        }
        if (UIController.elements.preserveQuality) {
            AppState.settings.preserveQuality = UIController.elements.preserveQuality.checked;
        }
        if (UIController.elements.imageFormat) {
            AppState.settings.imageFormat = UIController.elements.imageFormat.value;
        }
        
        localStorage.setItem('fileDisguiserSettings', JSON.stringify(AppState.settings));
    } catch (error) {
        console.error('Failed to save settings:', error);
    }
}

/**
 * Setup settings auto-save
 */
function setupSettingsAutoSave() {
    const settingsElements = [
        UIController.elements.autoDownload,
        UIController.elements.preserveQuality,
        UIController.elements.imageFormat
    ];

    settingsElements.forEach(element => {
        if (element) {
            element.addEventListener('change', () => {
                saveSettings();
            });
        }
    });
}

/**
 * Get application statistics
 */
function getStatistics() {
    const stats = {
        version: '1.0.0',
        initialized: AppState.initialized,
        browserSupport: Utils.checkBrowserSupport(),
        currentResult: !!AppState.currentResult,
        batchResultsCount: AppState.batchResults.length
    };
    
    return stats;
}

/**
 * Export application API for debugging
 */
window.FileDisguiser = {
    version: '1.0.0',
    Utils,
    FileValidation,
    FileProcessor,
    UIController,
    EventHandlers,
    AppState,
    getStatistics,
    saveSettings,
    loadSettings
};

/**
 * Service Worker registration (for future PWA support)
 */
async function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
        try {
            // Service worker registration can be added here
            // const registration = await navigator.serviceWorker.register('/sw.js');
            // console.log('ServiceWorker registered:', registration);
        } catch (error) {
            console.log('ServiceWorker registration failed:', error);
        }
    }
}

/**
 * Performance monitoring
 */
function monitorPerformance() {
    if (window.performance && window.performance.timing) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = window.performance.timing;
                const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
                console.log(`Page load time: ${pageLoadTime}ms`);
            }, 0);
        });
    }
}

/**
 * Error handler
 */
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
    
    // Show user-friendly error message
    if (AppState.initialized && UIController) {
        UIController.showToast('发生错误，请刷新页面重试', 'error');
    }
});

/**
 * Unhandled promise rejection handler
 */
window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
    
    if (AppState.initialized && UIController) {
        UIController.showToast('操作失败，请重试', 'error');
    }
});

/**
 * DOM Content Loaded event
 */
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded');
    
    // Initialize app
    initApp();
    
    // Load saved settings
    loadSettings();
    
    // Setup auto-save for settings
    setupSettingsAutoSave();
    
    // Register service worker
    registerServiceWorker();
    
    // Monitor performance
    monitorPerformance();
});

/**
 * Window load event
 */
window.addEventListener('load', () => {
    console.log('Window fully loaded');
    
    // Additional initialization after full page load
    // Can be used for analytics, etc.
});

/**
 * Before unload warning
 */
window.addEventListener('beforeunload', (e) => {
    // Save settings before leaving
    saveSettings();
    
    // Warn if there are unsaved results
    if (window.currentResult && window.currentResult.success) {
        // Check if file was downloaded
        if (!UIController.elements.autoDownload?.checked) {
            e.preventDefault();
            e.returnValue = '您可能有未下载的文件，确定要离开吗？';
            return e.returnValue;
        }
    }
});

/**
 * Console welcome message
 */
console.log('%c文件伪装工具 v1.0.0', 'color: #667eea; font-size: 24px; font-weight: bold;');
console.log('%c欢迎使用！', 'color: #48bb78; font-size: 16px;');
console.log('%c使用 FileDisguiser 对象访问 API', 'color: #718096; font-size: 12px;');
console.log('FileDisguiser:', window.FileDisguiser);

