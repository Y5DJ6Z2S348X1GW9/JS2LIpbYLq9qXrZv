// 主入口文件

/**
 * 应用初始化
 */
async function init() {
    // 等待DOM加载完成
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeApp);
    } else {
        initializeApp();
    }
}

/**
 * 初始化应用
 */
async function initializeApp() {
    try {
        // 初始化UI控制器
        window.uiController.init();

        // 初始化事件处理器
        window.eventHandlers.init();

        // 显示欢迎消息
        console.log('文件伪装工具已加载');
        
        // 检查浏览器兼容性
        if (!window.FileReader || !window.Blob) {
            window.utils.showNotification('您的浏览器不支持文件处理功能，请使用现代浏览器', 'error');
        }
    } catch (error) {
        console.error('应用初始化失败:', error);
        window.utils.showNotification('应用初始化失败: ' + error.message, 'error');
    }
}

// 启动应用
init();

