// Error Handler Module - Comprehensive error handling and recovery

const ErrorHandler = {
    errorLog: [],
    maxLogSize: 100,

    /**
     * Initialize error handler
     */
    init() {
        this.setupGlobalHandlers();
        this.setupRecoveryMechanisms();
    },

    /**
     * Setup global error handlers
     */
    setupGlobalHandlers() {
        // Handle runtime errors
        window.addEventListener('error', (event) => {
            this.logError({
                type: 'Runtime Error',
                message: event.message,
                filename: event.filename,
                lineno: event.lineno,
                colno: event.colno,
                error: event.error,
                timestamp: new Date()
            });
        });

        // Handle promise rejections
        window.addEventListener('unhandledrejection', (event) => {
            this.logError({
                type: 'Unhandled Promise Rejection',
                reason: event.reason,
                promise: event.promise,
                timestamp: new Date()
            });
        });
    },

    /**
     * Setup recovery mechanisms
     */
    setupRecoveryMechanisms() {
        // Auto-save state periodically
        setInterval(() => {
            this.saveState();
        }, 30000); // Every 30 seconds

        // Restore state on load
        this.restoreState();
    },

    /**
     * Log error
     * @param {Object} error - Error object
     */
    logError(error) {
        console.error('Error logged:', error);
        
        this.errorLog.push(error);
        
        // Maintain log size
        if (this.errorLog.length > this.maxLogSize) {
            this.errorLog.shift();
        }

        // Store in localStorage
        try {
            localStorage.setItem('errorLog', JSON.stringify(this.errorLog.slice(-10)));
        } catch (e) {
            console.warn('Failed to save error log');
        }

        // Show user-friendly message
        this.showErrorMessage(error);
    },

    /**
     * Show user-friendly error message
     * @param {Object} error - Error object
     */
    showErrorMessage(error) {
        const userMessage = this.getUserFriendlyMessage(error);
        
        if (UIController && UIController.showToast) {
            UIController.showToast(userMessage, 'error');
        }
    },

    /**
     * Get user-friendly error message
     * @param {Object} error - Error object
     * @returns {string} User-friendly message
     */
    getUserFriendlyMessage(error) {
        const type = error.type || 'Error';
        const message = error.message || error.reason || '未知错误';

        // Map technical errors to user-friendly messages
        const errorMap = {
            'Out of memory': '内存不足，请尝试处理较小的文件',
            'NetworkError': '网络错误，请检查您的连接',
            'QuotaExceededError': '存储空间不足',
            'SecurityError': '安全限制，无法访问文件',
            'NotFoundError': '文件未找到',
            'NotReadableError': '文件无法读取，可能已被移动或删除',
            'AbortError': '操作已取消',
            'TimeoutError': '操作超时，请重试'
        };

        for (const [key, value] of Object.entries(errorMap)) {
            if (message.includes(key)) {
                return value;
            }
        }

        return `发生错误: ${message}`;
    },

    /**
     * Save application state
     */
    saveState() {
        try {
            const state = {
                timestamp: new Date().toISOString(),
                settings: AppState?.settings || {},
                hasCurrentResult: !!window.currentResult
            };

            localStorage.setItem('appState', JSON.stringify(state));
        } catch (error) {
            console.warn('Failed to save state:', error);
        }
    },

    /**
     * Restore application state
     */
    restoreState() {
        try {
            const saved = localStorage.getItem('appState');
            if (saved) {
                const state = JSON.parse(saved);
                console.log('State restored:', state);
                
                // Restore settings if available
                if (state.settings && AppState) {
                    AppState.settings = { ...AppState.settings, ...state.settings };
                }
            }
        } catch (error) {
            console.warn('Failed to restore state:', error);
        }
    },

    /**
     * Handle file processing error
     * @param {Error} error - Error object
     * @param {Object} context - Error context
     */
    handleProcessingError(error, context = {}) {
        console.error('Processing error:', error, context);

        // Log detailed error
        this.logError({
            type: 'Processing Error',
            message: error.message,
            stack: error.stack,
            context,
            timestamp: new Date()
        });

        // Suggest recovery actions
        const recovery = this.suggestRecovery(error, context);
        
        if (recovery.canRecover) {
            if (confirm(`发生错误: ${error.message}\n\n建议: ${recovery.suggestion}\n\n是否尝试恢复?`)) {
                recovery.action();
            }
        }
    },

    /**
     * Suggest recovery actions
     * @param {Error} error - Error object
     * @param {Object} context - Error context
     * @returns {Object} Recovery suggestion
     */
    suggestRecovery(error, context) {
        const message = error.message || '';

        // Memory-related errors
        if (message.includes('memory') || message.includes('allocation')) {
            return {
                canRecover: true,
                suggestion: '尝试处理较小的文件或清除浏览器缓存',
                action: () => {
                    PerformanceOptimizer?.optimizeMemory();
                    UIController?.resetForm();
                }
            };
        }

        // File-related errors
        if (message.includes('file') || message.includes('read')) {
            return {
                canRecover: true,
                suggestion: '重新选择文件',
                action: () => {
                    UIController?.resetForm();
                }
            };
        }

        // Generic recovery
        return {
            canRecover: true,
            suggestion: '刷新页面重试',
            action: () => {
                if (confirm('是否刷新页面?')) {
                    location.reload();
                }
            }
        };
    },

    /**
     * Validate operation before execution
     * @param {Function} operation - Operation to validate
     * @param {Object} params - Operation parameters
     * @returns {Promise<any>} Operation result
     */
    async safeExecute(operation, params = {}) {
        try {
            // Pre-execution checks
            if (params.requiresMemory) {
                const available = this.checkAvailableMemory();
                if (available < params.requiresMemory) {
                    throw new Error('Insufficient memory');
                }
            }

            if (params.requiresFileAccess) {
                // Check file access permissions
                if (!Utils.checkBrowserSupport().fileAPI) {
                    throw new Error('File API not supported');
                }
            }

            // Execute operation with timeout
            const timeout = params.timeout || 300000; // 5 minutes default
            const result = await Promise.race([
                operation(),
                new Promise((_, reject) => 
                    setTimeout(() => reject(new Error('Operation timeout')), timeout)
                )
            ]);

            return { success: true, result };

        } catch (error) {
            this.handleProcessingError(error, params);
            return { success: false, error: error.message };
        }
    },

    /**
     * Check available memory
     * @returns {number} Available memory in bytes (estimated)
     */
    checkAvailableMemory() {
        if (performance.memory) {
            const total = performance.memory.jsHeapSizeLimit;
            const used = performance.memory.usedJSHeapSize;
            return total - used;
        }
        
        // Estimate based on device memory
        const deviceMemory = navigator.deviceMemory || 4; // GB
        return deviceMemory * 1024 * 1024 * 1024 * 0.5; // Use 50% as estimate
    },

    /**
     * Export error log
     * @returns {string} Error log as JSON
     */
    exportErrorLog() {
        return JSON.stringify(this.errorLog, null, 2);
    },

    /**
     * Clear error log
     */
    clearErrorLog() {
        this.errorLog = [];
        try {
            localStorage.removeItem('errorLog');
        } catch (e) {
            console.warn('Failed to clear error log from storage');
        }
    },

    /**
     * Get error statistics
     * @returns {Object} Statistics
     */
    getStatistics() {
        const types = {};
        this.errorLog.forEach(error => {
            const type = error.type || 'Unknown';
            types[type] = (types[type] || 0) + 1;
        });

        return {
            totalErrors: this.errorLog.length,
            byType: types,
            lastError: this.errorLog[this.errorLog.length - 1]
        };
    },

    /**
     * Check system health
     * @returns {Object} Health status
     */
    checkHealth() {
        const health = {
            status: 'healthy',
            checks: {}
        };

        // Check memory
        if (performance.memory) {
            const usage = performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit;
            health.checks.memory = {
                status: usage < 0.9 ? 'ok' : 'warning',
                usage: (usage * 100).toFixed(2) + '%'
            };
        }

        // Check error rate
        const recentErrors = this.errorLog.filter(e => 
            new Date() - new Date(e.timestamp) < 60000 // Last minute
        );
        health.checks.errorRate = {
            status: recentErrors.length < 5 ? 'ok' : 'warning',
            count: recentErrors.length
        };

        // Check browser support
        const support = Utils.checkBrowserSupport();
        health.checks.browserSupport = {
            status: support.fileAPI && support.arrayBuffer ? 'ok' : 'error',
            details: support
        };

        // Overall status
        const hasWarnings = Object.values(health.checks).some(c => c.status === 'warning');
        const hasErrors = Object.values(health.checks).some(c => c.status === 'error');
        
        if (hasErrors) {
            health.status = 'error';
        } else if (hasWarnings) {
            health.status = 'warning';
        }

        return health;
    }
};

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
    ErrorHandler.init();
});

// Export
window.ErrorHandler = ErrorHandler;

