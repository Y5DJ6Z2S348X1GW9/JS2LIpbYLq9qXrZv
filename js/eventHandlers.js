// Event Handlers Module - Handles all user interactions

const EventHandlers = {
    /**
     * Initialize all event handlers
     */
    init() {
        this.setupFileInputHandlers();
        this.setupButtonHandlers();
        this.setupTabHandlers();
        this.setupPreviewHandlers();
        this.setupBatchHandlers();
        this.setupKeyboardShortcuts();
    },

    /**
     * Setup file input event handlers
     */
    setupFileInputHandlers() {
        const { imageInput, targetInput } = UIController.elements;

        if (imageInput) {
            imageInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    UIController.handleImageSelect(file);
                }
            });
        }

        if (targetInput) {
            targetInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    UIController.handleTargetSelect(file);
                }
            });
        }
    },

    /**
     * Setup button event handlers
     */
    setupButtonHandlers() {
        const { 
            disguiseBtn, 
            resetBtn, 
            downloadBtn, 
            copyInfoBtn 
        } = UIController.elements;

        // Disguise button
        if (disguiseBtn) {
            disguiseBtn.addEventListener('click', async () => {
                await this.handleDisguise();
            });
        }

        // Reset button
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                UIController.resetForm();
            });
        }

        // Download button
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => {
                if (window.currentResult && window.currentResult.blob) {
                    Utils.downloadFile(window.currentResult.blob, window.currentResult.filename);
                    UIController.showToast('下载已开始', 'success');
                }
            });
        }

        // Copy info button
        if (copyInfoBtn) {
            copyInfoBtn.addEventListener('click', async () => {
                if (window.currentResult) {
                    const report = FileProcessor.generateReport(window.currentResult);
                    try {
                        await Utils.copyToClipboard(report);
                        UIController.showToast('信息已复制到剪贴板', 'success');
                    } catch (error) {
                        UIController.showToast('复制失败', 'error');
                    }
                }
            });
        }
    },

    /**
     * Setup tab event handlers
     */
    setupTabHandlers() {
        const { tabBtns } = UIController.elements;

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabName = btn.dataset.tab;
                UIController.switchTab(tabName);
            });
        });
    },

    /**
     * Setup preview event handlers
     */
    setupPreviewHandlers() {
        const { previewInput } = UIController.elements;

        if (previewInput) {
            previewInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    UIController.showPreview(file);
                }
            });
        }
    },

    /**
     * Setup batch processing event handlers
     */
    setupBatchHandlers() {
        const { 
            batchImages, 
            batchFiles, 
            batchProcessBtn 
        } = UIController.elements;

        if (batchImages) {
            batchImages.addEventListener('change', (e) => {
                const imageCount = e.target.files.length;
                const fileCount = batchFiles.files.length;
                UIController.updateBatchCounts(imageCount, fileCount);
            });
        }

        if (batchFiles) {
            batchFiles.addEventListener('change', (e) => {
                const imageCount = batchImages.files.length;
                const fileCount = e.target.files.length;
                UIController.updateBatchCounts(imageCount, fileCount);
            });
        }

        if (batchProcessBtn) {
            batchProcessBtn.addEventListener('click', async () => {
                await this.handleBatchDisguise();
            });
        }
    },

    /**
     * Setup keyboard shortcuts
     */
    setupKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + R: Reset
            if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
                e.preventDefault();
                UIController.resetForm();
            }

            // Ctrl/Cmd + D: Download
            if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
                e.preventDefault();
                if (window.currentResult) {
                    Utils.downloadFile(window.currentResult.blob, window.currentResult.filename);
                }
            }

            // Escape: Close/Reset
            if (e.key === 'Escape') {
                UIController.hideResult();
            }
        });
    },

    /**
     * Handle disguise process
     */
    async handleDisguise() {
        const { imageInput, targetInput, outputFilename } = UIController.elements;
        
        const imageFile = imageInput.files[0];
        const targetFile = targetInput.files[0];

        if (!imageFile || !targetFile) {
            UIController.showToast('请选择要处理的文件', 'error');
            return;
        }

        // Validate files
        const validation = FileValidation.validateFilePair(imageFile, targetFile);
        
        if (!validation.valid) {
            UIController.showToast(validation.errors.join(', '), 'error');
            return;
        }

        if (validation.warnings.length > 0) {
            console.warn('Warnings:', validation.warnings);
        }

            // Show progress
            UIController.showProgress(0, '开始处理...');

            try {
                const totalSize = imageFile.size + targetFile.size;
                
                // Check if we should use large file handling
                const useLargeFileHandler = totalSize > 200 * 1024 * 1024; // 200MB
                
                if (useLargeFileHandler) {
                    UIController.showProgress(5, '检测到大文件，使用优化处理...');
                    await Utils.sleep(100);
                }

                // Get options
                const options = {
                    outputFilename: outputFilename.value.trim() || undefined
                };

                // Progress callback
                const onProgress = (percent, message) => {
                    UIController.showProgress(percent, message || '处理中...');
                };

                // Process files with progress
                let result;
                if (useLargeFileHandler && totalSize > 500 * 1024 * 1024) {
                    // Use streaming for very large files
                    const blob = await LargeFileHandler.processLargeFiles(
                        imageFile, 
                        targetFile, 
                        onProgress
                    );
                    
                    result = {
                        success: true,
                        blob: blob,
                        filename: options.outputFilename || 
                            FileProcessor.generateDisguisedFilename(imageFile.name, targetFile.name),
                        originalImageName: imageFile.name,
                        originalTargetName: targetFile.name,
                        imageSize: imageFile.size,
                        targetSize: targetFile.size,
                        totalSize: blob.size,
                        imageType: imageFile.type,
                        targetType: FileProcessor.detectFileType(targetFile),
                        mergeMethod: 'Streaming',
                        mergeMethodName: 'Large File Streaming',
                        timestamp: new Date(),
                        message: '大文件伪装成功！'
                    };
                } else {
                    onProgress(20, '读取文件...');
                    result = await FileProcessor.disguiseFile(imageFile, targetFile, options);
                    onProgress(90, '生成结果...');
                }

                // Show result
                await Utils.sleep(200);
                UIController.showProgress(100, '完成！');

            setTimeout(() => {
                UIController.hideProgress();
                UIController.showResult(result);
            }, 500);

        } catch (error) {
            console.error('Disguise error:', error);
            UIController.hideProgress();
            UIController.showToast('处理失败: ' + error.message, 'error');
        }
    },

    /**
     * Handle batch disguise process
     */
    async handleBatchDisguise() {
        const { batchImages, batchFiles, batchAutoPair } = UIController.elements;
        
        const imageFiles = Array.from(batchImages.files);
        const targetFiles = Array.from(batchFiles.files);

        if (imageFiles.length === 0 || targetFiles.length === 0) {
            UIController.showToast('请选择要批量处理的文件', 'error');
            return;
        }

        // Validate files
        const validation = FileValidation.validateBatchFiles(imageFiles, targetFiles);
        
        if (!validation.valid) {
            UIController.showToast(validation.errors.join(', '), 'error');
            return;
        }

        if (validation.warnings.length > 0) {
            UIController.showToast(validation.warnings.join(', '), 'warning');
        }

        // Disable button during processing
        UIController.elements.batchProcessBtn.disabled = true;
        UIController.elements.batchProcessBtn.textContent = '处理中...';

        try {
            // Process files
            const options = {
                autoPair: batchAutoPair.checked
            };

            UIController.showToast('开始批量处理...', 'info');

            const results = await FileProcessor.batchDisguise(imageFiles, targetFiles, options);

            // Show results
            UIController.showBatchResults(results);

            // Auto download all successful results
            const successResults = results.filter(r => r.success);
            if (successResults.length > 0) {
                for (const result of successResults) {
                    Utils.downloadFile(result.blob, result.filename);
                    await Utils.sleep(300); // Delay between downloads
                }
            }

        } catch (error) {
            console.error('Batch disguise error:', error);
            UIController.showToast('批量处理失败: ' + error.message, 'error');
        } finally {
            // Re-enable button
            UIController.elements.batchProcessBtn.disabled = false;
            UIController.elements.batchProcessBtn.textContent = '批量伪装';
        }
    },

    /**
     * Handle window beforeunload event
     */
    setupBeforeUnload() {
        window.addEventListener('beforeunload', (e) => {
            // Warn if there are unsaved results
            if (window.currentResult && !window.currentResult.downloaded) {
                e.preventDefault();
                e.returnValue = '您有未下载的结果，确定要离开吗？';
                return e.returnValue;
            }
        });
    },

    /**
     * Handle paste event for quick file input
     */
    setupPasteHandler() {
        document.addEventListener('paste', (e) => {
            const items = e.clipboardData?.items;
            if (!items) return;

            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    const file = item.getAsFile();
                    if (file) {
                        UIController.handleImageSelect(file);
                        UIController.showToast('已从剪贴板粘贴图片', 'success');
                    }
                }
            }
        });
    },

    /**
     * Handle online/offline status
     */
    setupNetworkHandlers() {
        window.addEventListener('online', () => {
            UIController.showToast('网络已连接', 'success');
        });

        window.addEventListener('offline', () => {
            UIController.showToast('网络已断开（离线模式下仍可使用）', 'info');
        });
    },

    /**
     * Handle visibility change
     */
    setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                console.log('Page hidden');
            } else {
                console.log('Page visible');
            }
        });
    }
};

