// UI Controller Module - Manages UI updates and interactions

const UIController = {
    elements: {},

    /**
     * Initialize UI controller
     */
    init() {
        this.cacheElements();
        this.setupDragAndDrop();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            // Upload boxes
            imageUploadBox: document.getElementById('image-upload'),
            targetUploadBox: document.getElementById('target-upload'),
            
            // File inputs
            imageInput: document.getElementById('image-input'),
            targetInput: document.getElementById('target-input'),
            
            // File info displays
            imageInfo: document.getElementById('image-info'),
            targetInfo: document.getElementById('target-info'),
            
            // Options
            outputFilename: document.getElementById('output-filename'),
            imageFormat: document.getElementById('image-format'),
            preserveQuality: document.getElementById('preserve-quality'),
            autoDownload: document.getElementById('auto-download'),
            
            // Action buttons
            disguiseBtn: document.getElementById('disguise-btn'),
            resetBtn: document.getElementById('reset-btn'),
            downloadBtn: document.getElementById('download-btn'),
            copyInfoBtn: document.getElementById('copy-info-btn'),
            
            // Progress
            progressSection: document.getElementById('progress-section'),
            progressFill: document.getElementById('progress-fill'),
            progressText: document.getElementById('progress-text'),
            
            // Result
            resultSection: document.getElementById('result-section'),
            resultInfo: document.getElementById('result-info'),
            
            // Toast
            toast: document.getElementById('toast'),
            
            // Tabs
            tabBtns: document.querySelectorAll('.nav-btn'),
            tabContents: document.querySelectorAll('.tab-content'),
            
            // Preview
            previewInput: document.getElementById('preview-input'),
            previewDisplay: document.getElementById('preview-display'),
            
            // Batch
            batchImages: document.getElementById('batch-images'),
            batchFiles: document.getElementById('batch-files'),
            batchImagesCount: document.getElementById('batch-images-count'),
            batchFilesCount: document.getElementById('batch-files-count'),
            batchProcessBtn: document.getElementById('batch-process-btn'),
            batchResults: document.getElementById('batch-results'),
            batchAutoPair: document.getElementById('batch-auto-pair')
        };
    },

    /**
     * Setup drag and drop functionality
     */
    setupDragAndDrop() {
        const setupDropZone = (element, callback) => {
            if (!element) return;

            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                element.addEventListener(eventName, (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                });
            });

            ['dragenter', 'dragover'].forEach(eventName => {
                element.addEventListener(eventName, () => {
                    element.classList.add('drag-over');
                });
            });

            ['dragleave', 'drop'].forEach(eventName => {
                element.addEventListener(eventName, () => {
                    element.classList.remove('drag-over');
                });
            });

            element.addEventListener('drop', (e) => {
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                    callback(files[0]);
                }
            });
        };

        setupDropZone(this.elements.imageUploadBox, (file) => {
            if (Utils.isImageFile(file)) {
                this.handleImageSelect(file);
            } else {
                this.showToast('请拖入图片文件', 'error');
            }
        });

        setupDropZone(this.elements.targetUploadBox, (file) => {
            this.handleTargetSelect(file);
        });
    },

    /**
     * Handle image file selection
     * @param {File} file - Selected image file
     */
    handleImageSelect(file) {
        const validation = FileValidation.validateImageFile(file);
        
        if (validation.valid) {
            this.elements.imageUploadBox.classList.add('has-file');
            this.elements.imageInfo.innerHTML = `
                <strong>${file.name}</strong><br>
                大小: ${Utils.formatFileSize(file.size)}<br>
                类型: ${file.type}
            `;
            
            if (validation.errors.length > 0) {
                this.showToast(validation.errors.join(', '), 'warning');
            }
        } else {
            this.showToast(validation.errors.join(', '), 'error');
            this.elements.imageInput.value = '';
        }
        
        this.updateDisguiseButton();
    },

    /**
     * Handle target file selection
     * @param {File} file - Selected target file
     */
    handleTargetSelect(file) {
        const validation = FileValidation.validateTargetFile(file);
        
        if (validation.valid) {
            this.elements.targetUploadBox.classList.add('has-file');
            this.elements.targetInfo.innerHTML = `
                <strong>${file.name}</strong><br>
                大小: ${Utils.formatFileSize(file.size)}<br>
                类型: ${FileValidation.getFileTypeDescription(file)}
            `;
            
            if (validation.warnings.length > 0) {
                this.showToast(validation.warnings.join(', '), 'info');
            }
        } else {
            this.showToast(validation.errors.join(', '), 'error');
            this.elements.targetInput.value = '';
        }
        
        this.updateDisguiseButton();
    },

    /**
     * Update disguise button state
     */
    updateDisguiseButton() {
        const hasImage = this.elements.imageInput.files.length > 0;
        const hasTarget = this.elements.targetInput.files.length > 0;
        this.elements.disguiseBtn.disabled = !(hasImage && hasTarget);
    },

    /**
     * Show progress
     * @param {number} percent - Progress percentage (0-100)
     * @param {string} message - Progress message
     */
    showProgress(percent, message) {
        this.elements.progressSection.style.display = 'block';
        this.elements.progressFill.style.width = percent + '%';
        this.elements.progressText.textContent = message;
    },

    /**
     * Hide progress
     */
    hideProgress() {
        this.elements.progressSection.style.display = 'none';
    },

    /**
     * Show result
     * @param {Object} result - Processing result
     */
    showResult(result) {
        if (!result.success) {
            this.showToast('处理失败: ' + result.error, 'error');
            return;
        }

        const report = FileProcessor.generateReport(result);
        this.elements.resultInfo.innerHTML = `<pre>${report}</pre>`;
        this.elements.resultSection.style.display = 'block';
        
        // Store result for download
        window.currentResult = result;
        
        // Auto download if enabled
        if (this.elements.autoDownload.checked) {
            Utils.downloadFile(result.blob, result.filename);
        }
        
        this.showToast('文件伪装成功！', 'success');
    },

    /**
     * Hide result
     */
    hideResult() {
        this.elements.resultSection.style.display = 'none';
        window.currentResult = null;
    },

    /**
     * Show toast notification
     * @param {string} message - Toast message
     * @param {string} type - Toast type (success, error, warning, info)
     */
    showToast(message, type = 'info') {
        const toast = this.elements.toast;
        toast.textContent = message;
        toast.className = 'toast show ' + type;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    },

    /**
     * Reset form
     */
    resetForm() {
        // Clear file inputs
        this.elements.imageInput.value = '';
        this.elements.targetInput.value = '';
        
        // Clear file info
        this.elements.imageInfo.innerHTML = '';
        this.elements.targetInfo.innerHTML = '';
        
        // Remove has-file class
        this.elements.imageUploadBox.classList.remove('has-file');
        this.elements.targetUploadBox.classList.remove('has-file');
        
        // Clear output filename
        this.elements.outputFilename.value = '';
        
        // Hide progress and result
        this.hideProgress();
        this.hideResult();
        
        // Disable disguise button
        this.updateDisguiseButton();
        
        this.showToast('已重置', 'info');
    },

    /**
     * Switch tab
     * @param {string} tabName - Tab name
     */
    switchTab(tabName) {
        // Update tab buttons
        this.elements.tabBtns.forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        // Update tab contents
        this.elements.tabContents.forEach(content => {
            if (content.id === `tab-${tabName}`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    },

    /**
     * Show preview
     * @param {File} file - File to preview
     */
    async showPreview(file) {
        try {
            const dataUrl = await Utils.readFileAsDataURL(file);
            const verification = await FileProcessor.verifyDisguisedFile(file);
            
            let html = `<img src="${dataUrl}" alt="Preview">`;
            
            if (verification.success) {
                html += `<div class="preview-info">
                    <p>${verification.message}</p>
                    ${verification.hasHiddenData ? `
                        <p>图片大小: ${Utils.formatFileSize(verification.imageSize)}</p>
                        <p>隐藏数据: ${Utils.formatFileSize(verification.hiddenSize)}</p>
                        <p>总大小: ${Utils.formatFileSize(verification.totalSize)}</p>
                        <button class="btn-primary" onclick="UIController.extractHiddenFile('${file.name}')">
                            <img src="assets/icons/download.png" alt="Extract" class="btn-icon">
                            提取隐藏文件
                        </button>
                    ` : ''}
                </div>`;
            }
            
            // Store file for extraction
            window.currentPreviewFile = file;
            
            this.elements.previewDisplay.innerHTML = html;
        } catch (error) {
            this.showToast('预览失败: ' + error.message, 'error');
        }
    },

    /**
     * Extract hidden file from preview
     */
    async extractHiddenFile(originalName) {
        if (!window.currentPreviewFile) {
            this.showToast('没有可提取的文件', 'error');
            return;
        }

        this.showToast('正在提取隐藏文件...', 'info');

        try {
            const result = await Extractor.autoExtractAndDownload(
                window.currentPreviewFile,
                originalName
            );

            if (result.success) {
                this.showToast(
                    `提取成功！已下载: ${result.filename} (${Utils.formatFileSize(result.size)})`,
                    'success'
                );
            } else {
                this.showToast('提取失败: ' + result.error, 'error');
            }
        } catch (error) {
            this.showToast('提取失败: ' + error.message, 'error');
        }
    },

    /**
     * Update batch counts
     * @param {number} imageCount - Number of images
     * @param {number} fileCount - Number of files
     */
    updateBatchCounts(imageCount, fileCount) {
        this.elements.batchImagesCount.textContent = imageCount > 0 ? 
            `已选择 ${imageCount} 个图片` : '';
        this.elements.batchFilesCount.textContent = fileCount > 0 ? 
            `已选择 ${fileCount} 个文件` : '';
        
        this.elements.batchProcessBtn.disabled = !(imageCount > 0 && fileCount > 0);
    },

    /**
     * Show batch results
     * @param {Array} results - Array of processing results
     */
    showBatchResults(results) {
        let html = '';
        
        results.forEach((result, index) => {
            const statusClass = result.success ? 'success' : 'error';
            const statusIcon = result.success ? '✓' : '✗';
            
            html += `
                <div class="batch-result-item ${statusClass}">
                    <div class="badge badge-${statusClass}">${statusIcon}</div>
                    <p><strong>${result.filename || result.imageName}</strong></p>
                    ${result.success ? `
                        <p>${Utils.formatFileSize(result.totalSize)}</p>
                        <button class="btn-primary btn-sm" onclick="UIController.downloadBatchResult(${index})">
                            下载
                        </button>
                    ` : `
                        <p class="error">${result.error}</p>
                    `}
                </div>
            `;
        });
        
        this.elements.batchResults.innerHTML = html;
        
        // Store batch results
        window.batchResults = results;
        
        const successCount = results.filter(r => r.success).length;
        this.showToast(`批量处理完成: ${successCount}/${results.length} 成功`, 
            successCount === results.length ? 'success' : 'warning');
    },

    /**
     * Download batch result
     * @param {number} index - Result index
     */
    downloadBatchResult(index) {
        if (window.batchResults && window.batchResults[index]) {
            const result = window.batchResults[index];
            if (result.success && result.blob) {
                Utils.downloadFile(result.blob, result.filename);
            }
        }
    },

    /**
     * Download all batch results
     */
    async downloadAllBatchResults() {
        if (!window.batchResults) return;
        
        for (const result of window.batchResults) {
            if (result.success && result.blob) {
                Utils.downloadFile(result.blob, result.filename);
                await Utils.sleep(500); // Delay to avoid browser blocking
            }
        }
    }
};

