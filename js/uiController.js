// UI控制模块

/**
 * UI控制器类
 */
class UIController {
    constructor() {
        this.files = [];
        this.selectedImage = null;
        this.defaultImageUrl = 'assets/images/default.jpg';
        this.defaultImageLoaded = false;
    }

    /**
     * 初始化UI
     */
    init() {
        this.loadDefaultImage();
    }

    /**
     * 加载默认图片
     */
    async loadDefaultImage() {
        try {
            const response = await fetch(this.defaultImageUrl);
            if (response.ok) {
                const blob = await response.blob();
                this.selectedImage = new File([blob], 'default.jpg', { type: 'image/jpeg' });
                this.defaultImageLoaded = true;
                this.updateImagePreview(this.selectedImage);
            }
        } catch (error) {
            console.warn('加载默认图片失败，用户需要手动上传:', error);
        }
    }

    /**
     * 添加文件到列表
     * @param {File} file - 文件对象
     */
    addFile(file) {
        const validation = window.fileValidation.validateFileForDisguise(file);
        if (!validation.valid) {
            window.utils.showNotification(validation.message, 'error');
            return false;
        }

        // 检查是否已存在
        if (this.files.some(f => f.name === file.name && f.size === file.size)) {
            window.utils.showNotification('文件已存在', 'info');
            return false;
        }

        this.files.push(file);
        this.updateFilesList();
        this.showFilesSection();
        return true;
    }

    /**
     * 移除文件
     * @param {number} index - 文件索引
     */
    removeFile(index) {
        this.files.splice(index, 1);
        this.updateFilesList();
        if (this.files.length === 0) {
            this.hideFilesSection();
        }
    }

    /**
     * 清空文件列表
     */
    clearFiles() {
        this.files = [];
        this.updateFilesList();
        this.hideFilesSection();
    }

    /**
     * 设置选择的图片
     * @param {File} file - 图片文件
     */
    setSelectedImage(file) {
        const validation = window.fileValidation.validateImageFile(file);
        if (!validation.valid) {
            window.utils.showNotification(validation.message, 'error');
            return false;
        }

        this.selectedImage = file;
        this.updateImagePreview(file);
        this.showImageSection();
        this.showActionSection();
        return true;
    }

    /**
     * 使用默认图片
     */
    async useDefaultImage() {
        if (this.defaultImageLoaded && this.selectedImage) {
            this.updateImagePreview(this.selectedImage);
            this.showImageSection();
            this.showActionSection();
            window.utils.showNotification('已使用默认图片', 'success');
        } else {
            // 尝试重新加载
            window.utils.showNotification('正在加载默认图片...', 'info', 2000);
            await this.loadDefaultImage();
            if (this.defaultImageLoaded && this.selectedImage) {
                this.updateImagePreview(this.selectedImage);
                this.showImageSection();
                this.showActionSection();
                window.utils.showNotification('已使用默认图片', 'success');
            } else {
                window.utils.showNotification('默认图片加载失败，请手动上传图片', 'error');
            }
        }
    }

    /**
     * 更新文件列表显示
     */
    updateFilesList() {
        const filesList = document.getElementById('filesList');
        if (!filesList) return;

        filesList.innerHTML = '';

        this.files.forEach((file, index) => {
            const fileItem = this.createFileItem(file, index);
            filesList.appendChild(fileItem);
        });
    }

    /**
     * 创建文件项元素
     * @param {File} file - 文件对象
     * @param {number} index - 索引
     * @returns {HTMLElement}
     */
    createFileItem(file, index) {
        const item = document.createElement('div');
        item.className = 'file-item fade-in';

        const isArchive = window.fileValidation.isArchiveFile(file);
        const isVideo = window.fileValidation.isVideoFile(file);
        const iconSrc = isArchive ? 'assets/icons/archive.png' : 
                       isVideo ? 'assets/icons/video.png' : 
                       'assets/icons/file.png';

        item.innerHTML = `
            <img src="${iconSrc}" alt="文件图标" class="file-icon">
            <div class="file-info">
                <div class="file-name">${file.name}</div>
                <div class="file-size">${window.utils.formatFileSize(file.size)}</div>
            </div>
            <button class="file-remove" data-index="${index}" title="移除">
                <img src="assets/icons/close.png" alt="移除" style="width: 24px; height: 24px;">
            </button>
        `;

        const removeBtn = item.querySelector('.file-remove');
        removeBtn.addEventListener('click', () => {
            this.removeFile(index);
        });

        return item;
    }

    /**
     * 更新图片预览
     * @param {File} file - 图片文件
     */
    async updateImagePreview(file) {
        const container = document.getElementById('imagePreviewContainer');
        if (!container) return;

        try {
            const dataURL = await window.utils.readFileAsDataURL(file);
            container.innerHTML = `
                <img src="${dataURL}" alt="预览图片" class="image-preview">
            `;
        } catch (error) {
            console.error('预览图片失败:', error);
            container.innerHTML = `
                <div class="image-preview-placeholder">
                    <img src="assets/icons/image.png" alt="图片预览" class="placeholder-icon">
                    <p>图片预览失败</p>
                </div>
            `;
        }
    }

    /**
     * 显示文件列表区域
     */
    showFilesSection() {
        const section = document.getElementById('filesSection');
        if (section) {
            section.style.display = 'block';
        }
    }

    /**
     * 隐藏文件列表区域
     */
    hideFilesSection() {
        const section = document.getElementById('filesSection');
        if (section) {
            section.style.display = 'none';
        }
    }

    /**
     * 显示图片选择区域
     */
    showImageSection() {
        const section = document.getElementById('imageSection');
        if (section) {
            section.style.display = 'block';
        }
    }

    /**
     * 显示操作区域
     */
    showActionSection() {
        const section = document.getElementById('actionSection');
        if (section) {
            section.style.display = 'block';
        }
    }

    /**
     * 显示进度条
     * @param {number} progress - 进度百分比 (0-100)
     * @param {string} text - 进度文本
     */
    showProgress(progress, text) {
        const container = document.getElementById('progressContainer');
        const fill = document.getElementById('progressFill');
        const textEl = document.getElementById('progressText');

        if (container) container.style.display = 'block';
        if (fill) fill.style.width = `${progress}%`;
        if (textEl) textEl.textContent = text || '处理中...';
    }

    /**
     * 隐藏进度条
     */
    hideProgress() {
        const container = document.getElementById('progressContainer');
        if (container) container.style.display = 'none';
    }

    /**
     * 显示处理结果
     * @param {Array} results - 处理结果数组
     */
    showResults(results) {
        const section = document.getElementById('resultsSection');
        const list = document.getElementById('resultsList');
        
        if (!section || !list) return;

        section.style.display = 'block';
        list.innerHTML = '';

        // 添加批量下载按钮
        if (results.length > 1) {
            const batchDownloadBtn = document.createElement('div');
            batchDownloadBtn.className = 'batch-download-container';
            batchDownloadBtn.innerHTML = `
                <button class="btn btn-success btn-large" id="batchDownloadBtn">
                    <img src="assets/icons/download.png" alt="批量下载" class="btn-icon">
                    <span>批量下载所有文件 (${results.length})</span>
                </button>
            `;
            list.appendChild(batchDownloadBtn);

            const btn = batchDownloadBtn.querySelector('#batchDownloadBtn');
            btn.addEventListener('click', () => {
                this.downloadAllResults(results);
            });
        }

        results.forEach((result, index) => {
            const resultItem = this.createResultItem(result, index);
            list.appendChild(resultItem);
        });

        // 滚动到结果区域
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    /**
     * 批量下载所有结果
     * @param {Array} results - 结果数组
     */
    downloadAllResults(results) {
        let delay = 0;
        results.forEach((result) => {
            setTimeout(() => {
                window.utils.downloadFile(result.blob, result.filename);
            }, delay);
            delay += 300; // 每个文件延迟300ms，避免浏览器阻止多个下载
        });
        window.utils.showNotification(`开始批量下载 ${results.length} 个文件`, 'success');
    }

    /**
     * 创建结果项元素
     * @param {Object} result - 结果对象
     * @param {number} index - 索引
     * @returns {HTMLElement}
     */
    createResultItem(result, index) {
        const item = document.createElement('div');
        item.className = 'result-item fade-in';

        item.innerHTML = `
            <img src="assets/icons/success.png" alt="成功" class="result-icon">
            <div class="result-info">
                <div class="result-name">${result.filename}</div>
                <div class="result-details">
                    原始文件: ${result.originalFilename} | 
                    大小: ${window.utils.formatFileSize(result.blob.size)} | 
                    改回后缀名: .${result.originalExtension}
                </div>
                <div class="result-tip">
                    💡 提示: 下载后请将文件扩展名改为 .${result.originalExtension} 即可正常使用
                </div>
            </div>
            <div class="result-actions">
                <button class="btn btn-secondary btn-small result-copy" data-filename="${result.filename}" title="复制文件名">
                    <img src="assets/icons/copy.png" alt="复制" class="btn-icon" style="width: 16px; height: 16px;">
                </button>
                <button class="btn btn-success result-download" data-index="${index}">
                    <img src="assets/icons/download.png" alt="下载" class="btn-icon">
                    <span>下载</span>
                </button>
            </div>
        `;

        const downloadBtn = item.querySelector('.result-download');
        downloadBtn.addEventListener('click', () => {
            window.utils.downloadFile(result.blob, result.filename);
            window.utils.showNotification('开始下载: ' + result.filename, 'success');
        });

        const copyBtn = item.querySelector('.result-copy');
        copyBtn.addEventListener('click', () => {
            const filename = copyBtn.getAttribute('data-filename');
            navigator.clipboard.writeText(filename).then(() => {
                window.utils.showNotification('文件名已复制到剪贴板', 'success');
            }).catch(() => {
                window.utils.showNotification('复制失败', 'error');
            });
        });

        return item;
    }

    /**
     * 获取文件列表
     * @returns {Array<File>}
     */
    getFiles() {
        return this.files;
    }

    /**
     * 获取选择的图片
     * @returns {File|null}
     */
    getSelectedImage() {
        return this.selectedImage;
    }
}

// 创建全局UI控制器实例
window.uiController = new UIController();

