// 事件处理模块

/**
 * 初始化所有事件监听器
 */
function initEventHandlers() {
    const fileInput = document.getElementById('fileInput');
    const selectFileBtn = document.getElementById('selectFileBtn');
    const uploadArea = document.getElementById('uploadArea');
    const imageInput = document.getElementById('imageInput');
    const uploadImageBtn = document.getElementById('uploadImageBtn');
    const useDefaultImageBtn = document.getElementById('useDefaultImageBtn');
    const clearAllBtn = document.getElementById('clearAllBtn');
    const processBtn = document.getElementById('processBtn');

    // 选择文件按钮
    if (selectFileBtn) {
        selectFileBtn.addEventListener('click', () => {
            fileInput && fileInput.click();
        });
    }

    // 文件输入变化
    if (fileInput) {
        fileInput.addEventListener('change', (e) => {
            handleFilesSelected(e.target.files);
        });
    }

    // 拖拽上传
    if (uploadArea) {
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('drag-over');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('drag-over');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('drag-over');
            handleFilesSelected(e.dataTransfer.files);
        });

        uploadArea.addEventListener('click', () => {
            fileInput && fileInput.click();
        });
    }

    // 上传图片按钮
    if (uploadImageBtn) {
        uploadImageBtn.addEventListener('click', () => {
            imageInput && imageInput.click();
        });
    }

    // 图片输入变化
    if (imageInput) {
        imageInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                window.uiController.setSelectedImage(file);
            }
        });
    }

    // 使用默认图片
    if (useDefaultImageBtn) {
        useDefaultImageBtn.addEventListener('click', async () => {
            await window.uiController.useDefaultImage();
        });
    }

    // 清空列表
    if (clearAllBtn) {
        clearAllBtn.addEventListener('click', () => {
            if (window.uiController.getFiles().length > 0) {
                if (confirm('确定要清空所有文件吗？')) {
                    window.uiController.clearFiles();
                    window.utils.showNotification('已清空文件列表', 'info');
                }
            }
        });
    }

    // 开始处理
    if (processBtn) {
        processBtn.addEventListener('click', async () => {
            await handleProcess();
        });
    }
}

/**
 * 处理文件选择
 * @param {FileList} files - 文件列表
 */
function handleFilesSelected(files) {
    if (!files || files.length === 0) return;

    let successCount = 0;
    let failCount = 0;

    Array.from(files).forEach(file => {
        if (window.uiController.addFile(file)) {
            successCount++;
        } else {
            failCount++;
        }
    });

    if (successCount > 0) {
        window.utils.showNotification(`成功添加 ${successCount} 个文件`, 'success');
    }
    if (failCount > 0) {
        window.utils.showNotification(`${failCount} 个文件添加失败`, 'error');
    }
}

/**
 * 处理文件伪装
 */
async function handleProcess() {
    const files = window.uiController.getFiles();
    const imageFile = window.uiController.getSelectedImage();

    // 验证
    if (!files || files.length === 0) {
        window.utils.showNotification('请先添加要处理的文件', 'error');
        return;
    }

    if (!imageFile) {
        window.utils.showNotification('请先选择伪装图片', 'error');
        return;
    }

    // 禁用处理按钮
    const processBtn = document.getElementById('processBtn');
    if (processBtn) {
        processBtn.disabled = true;
        processBtn.style.opacity = '0.6';
        processBtn.style.cursor = 'not-allowed';
    }

    try {
        // 显示进度
        window.uiController.showProgress(0, '开始处理...');

        // 批量处理文件
        const results = await window.fileProcessor.batchDisguiseFiles(
            files,
            imageFile,
            (current, total, progress) => {
                window.uiController.showProgress(
                    progress,
                    `处理中: ${current}/${total} (${Math.round(progress)}%)`
                );
            }
        );

        // 验证结果（可选，不阻塞主流程）
        window.uiController.showProgress(95, '验证文件...');
        try {
            for (const result of results) {
                const isValid = await window.fileProcessor.validateDisguisedFile(result.blob);
                if (!isValid) {
                    console.warn(`文件 ${result.filename} 可能无法正常显示为图片`);
                }
            }
        } catch (error) {
            console.warn('文件验证过程出错，但不影响使用:', error);
        }

        // 显示结果
        window.uiController.hideProgress();
        window.uiController.showResults(results);
        window.utils.showNotification(`成功处理 ${results.length} 个文件`, 'success');

        // 清空文件列表（可选）
        // window.uiController.clearFiles();
    } catch (error) {
        console.error('处理失败:', error);
        window.uiController.hideProgress();
        window.utils.showNotification('处理失败: ' + error.message, 'error');
    } finally {
        // 恢复处理按钮
        if (processBtn) {
            processBtn.disabled = false;
            processBtn.style.opacity = '1';
            processBtn.style.cursor = 'pointer';
        }
    }
}

// 导出
window.eventHandlers = {
    init: initEventHandlers
};

