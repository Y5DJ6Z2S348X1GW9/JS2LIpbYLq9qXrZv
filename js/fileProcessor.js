// File Processing Module - Core disguising functionality

const FileProcessor = {
    /**
     * Disguise a file by merging it with an image
     * @param {File} imageFile - Image file (for disguise)
     * @param {File} targetFile - File to be disguised
     * @param {Object} options - Processing options
     * @returns {Promise<Object>} Processing result
     */
    async disguiseFile(imageFile, targetFile, options = {}) {
        try {
            // Use advanced merger for maximum compatibility
            const mergeResult = await AdvancedMerger.intelligentMerge(imageFile, targetFile);
            
            if (!mergeResult.success) {
                throw new Error('All merge methods failed');
            }
            
            const mergedBuffer = mergeResult.buffer;

            // Get output filename
            const outputFilename = options.outputFilename || 
                this.generateDisguisedFilename(imageFile.name, targetFile.name);

            // Get image extension
            const imageExt = Utils.getFileExtension(imageFile.name);
            
            // Create blob with image MIME type
            const mimeType = imageFile.type || this.getMimeTypeFromExtension(imageExt);
            const blob = new Blob([mergedBuffer], { type: mimeType });

            // Prepare result
            const result = {
                success: true,
                blob: blob,
                filename: outputFilename,
                originalImageName: imageFile.name,
                originalTargetName: targetFile.name,
                imageSize: imageFile.size,
                targetSize: targetFile.size,
                totalSize: blob.size,
                imageType: imageFile.type,
                targetType: this.detectFileType(targetFile),
                mergeMethod: mergeResult.method,
                mergeMethodName: mergeResult.methodName,
                warning: mergeResult.warning,
                timestamp: new Date(),
                message: `文件伪装成功！使用方法: ${mergeResult.methodName}`
            };

            return result;

        } catch (error) {
            console.error('File processing error:', error);
            return {
                success: false,
                error: error.message || '文件处理失败',
                timestamp: new Date()
            };
        }
    },

    /**
     * Batch disguise multiple files
     * @param {Array<File>} imageFiles - Array of image files
     * @param {Array<File>} targetFiles - Array of target files
     * @param {Object} options - Processing options
     * @returns {Promise<Array>} Array of results
     */
    async batchDisguise(imageFiles, targetFiles, options = {}) {
        const results = [];
        const autoPair = options.autoPair !== false;

        if (autoPair) {
            // Pair files by index
            const maxLength = Math.min(imageFiles.length, targetFiles.length);
            
            for (let i = 0; i < maxLength; i++) {
                try {
                    const result = await this.disguiseFile(imageFiles[i], targetFiles[i], options);
                    result.index = i;
                    results.push(result);
                } catch (error) {
                    results.push({
                        success: false,
                        index: i,
                        error: error.message,
                        imageName: imageFiles[i]?.name,
                        targetName: targetFiles[i]?.name
                    });
                }
            }
        } else {
            // Custom pairing logic can be added here
            // For now, use auto-pair
            return this.batchDisguise(imageFiles, targetFiles, { ...options, autoPair: true });
        }

        return results;
    },

    /**
     * Extract hidden file from disguised image
     * @param {File} disguisedFile - Disguised file
     * @returns {Promise<Object>} Extraction result
     */
    async extractHiddenFile(disguisedFile) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(disguisedFile);
            const uint8 = new Uint8Array(buffer);

            // Find the end of image data
            let imageEndOffset = 0;

            // JPEG: Find FF D9 (end marker)
            if (uint8[0] === 0xFF && uint8[1] === 0xD8) {
                for (let i = uint8.length - 2; i >= 0; i--) {
                    if (uint8[i] === 0xFF && uint8[i + 1] === 0xD9) {
                        imageEndOffset = i + 2;
                        break;
                    }
                }
            }

            // PNG: Find IEND chunk
            else if (uint8[0] === 0x89 && uint8[1] === 0x50) {
                for (let i = 0; i < uint8.length - 8; i++) {
                    if (uint8[i] === 0x49 && uint8[i + 1] === 0x45 && 
                        uint8[i + 2] === 0x4E && uint8[i + 3] === 0x44) {
                        imageEndOffset = i + 8;
                        break;
                    }
                }
            }

            // GIF: Find 00 3B (trailer)
            else if (uint8[0] === 0x47 && uint8[1] === 0x49 && uint8[2] === 0x46) {
                for (let i = uint8.length - 1; i >= 0; i--) {
                    if (uint8[i] === 0x3B) {
                        imageEndOffset = i + 1;
                        break;
                    }
                }
            }

            if (imageEndOffset > 0 && imageEndOffset < buffer.byteLength) {
                // Extract hidden data
                const hiddenData = buffer.slice(imageEndOffset);
                
                return {
                    success: true,
                    hasHiddenData: true,
                    imageSize: imageEndOffset,
                    hiddenSize: hiddenData.byteLength,
                    totalSize: buffer.byteLength,
                    hiddenData: hiddenData
                };
            } else {
                return {
                    success: true,
                    hasHiddenData: false,
                    message: '未检测到隐藏数据'
                };
            }

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Verify disguised file integrity
     * @param {File} disguisedFile - Disguised file
     * @returns {Promise<Object>} Verification result
     */
    async verifyDisguisedFile(disguisedFile) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(disguisedFile);
            const check = FileValidation.checkDisguisedFile(buffer);

            const result = {
                success: true,
                isValid: check.hasImageData,
                hasImageData: check.hasImageData,
                hasHiddenData: check.hasAdditionalData,
                imageSize: check.imageSize,
                totalSize: check.totalSize,
                hiddenSize: check.hasAdditionalData ? check.totalSize - check.imageSize : 0
            };

            if (check.hasImageData && check.hasAdditionalData) {
                result.message = '文件包含图片数据和隐藏数据';
            } else if (check.hasImageData) {
                result.message = '文件只包含图片数据，没有隐藏内容';
            } else {
                result.message = '文件不是有效的图片';
                result.isValid = false;
            }

            return result;

        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    },

    /**
     * Generate output filename for disguised file
     * @param {string} imageName - Original image name
     * @param {string} targetName - Target file name
     * @returns {string} Output filename
     */
    generateDisguisedFilename(imageName, targetName) {
        const imageBaseName = Utils.getFilenameWithoutExtension(imageName);
        const imageExt = Utils.getFileExtension(imageName);
        const targetBaseName = Utils.getFilenameWithoutExtension(targetName);
        
        // Create descriptive filename
        return `${imageBaseName}_disguised.${imageExt}`;
    },

    /**
     * Get MIME type from file extension
     * @param {string} extension - File extension
     * @returns {string} MIME type
     */
    getMimeTypeFromExtension(extension) {
        const mimeTypes = {
            'jpg': 'image/jpeg',
            'jpeg': 'image/jpeg',
            'png': 'image/png',
            'gif': 'image/gif',
            'bmp': 'image/bmp',
            'webp': 'image/webp'
        };
        return mimeTypes[extension.toLowerCase()] || 'application/octet-stream';
    },

    /**
     * Detect file type from file object
     * @param {File} file - File object
     * @returns {string} File type description
     */
    detectFileType(file) {
        if (Utils.isArchiveFile(file)) {
            return '压缩包';
        } else if (Utils.isVideoFile(file)) {
            return '视频文件';
        } else if (Utils.isImageFile(file)) {
            return '图片文件';
        } else {
            return '其他文件';
        }
    },

    /**
     * Get file signature (magic bytes)
     * @param {ArrayBuffer} buffer - File buffer
     * @returns {string} Hex string of first bytes
     */
    getFileSignature(buffer) {
        const uint8 = new Uint8Array(buffer);
        const bytes = uint8.slice(0, Math.min(16, uint8.length));
        return Array.from(bytes)
            .map(b => b.toString(16).padStart(2, '0').toUpperCase())
            .join(' ');
    },

    /**
     * Create preview of disguised file
     * @param {Blob} blob - Disguised file blob
     * @returns {Promise<string>} Data URL for preview
     */
    async createPreview(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to create preview'));
            reader.readAsDataURL(blob);
        });
    },

    /**
     * Calculate processing statistics
     * @param {Object} result - Processing result
     * @returns {Object} Statistics
     */
    calculateStatistics(result) {
        if (!result.success) {
            return null;
        }

        return {
            imageSize: Utils.formatFileSize(result.imageSize),
            targetSize: Utils.formatFileSize(result.targetSize),
            totalSize: Utils.formatFileSize(result.totalSize),
            compressionRatio: ((result.targetSize / result.totalSize) * 100).toFixed(2) + '%',
            overhead: Utils.formatFileSize(result.totalSize - result.imageSize - result.targetSize),
            efficiency: ((result.imageSize + result.targetSize) / result.totalSize * 100).toFixed(2) + '%'
        };
    },

    /**
     * Generate processing report
     * @param {Object} result - Processing result
     * @returns {string} Text report
     */
    generateReport(result) {
        if (!result.success) {
            return `处理失败: ${result.error}`;
        }

        const stats = this.calculateStatistics(result);
        
        return `
文件伪装报告
━━━━━━━━━━━━━━━━━━━━
原始图片: ${result.originalImageName}
伪装文件: ${result.originalTargetName}
输出文件: ${result.filename}

文件信息:
• 图片大小: ${stats.imageSize}
• 隐藏文件大小: ${stats.targetSize}
• 总大小: ${stats.totalSize}

处理时间: ${Utils.formatDate(result.timestamp)}

说明:
1. 伪装后的文件可以正常作为图片显示
2. 将文件扩展名改为原始格式即可恢复隐藏文件
3. 例如: ${result.filename} → ${result.originalTargetName}
        `.trim();
    }
};

