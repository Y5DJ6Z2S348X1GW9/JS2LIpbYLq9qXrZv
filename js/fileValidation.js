// File Validation Module

const FileValidation = {
    /**
     * Validate image file
     * @param {File} file - Image file
     * @returns {Object} Validation result
     */
    validateImageFile(file) {
        const result = {
            valid: true,
            errors: []
        };

        // Check if file exists
        if (!file) {
            result.valid = false;
            result.errors.push('未选择文件');
            return result;
        }

        // Check file type
        if (!Utils.isImageFile(file)) {
            result.valid = false;
            result.errors.push('不支持的图片格式，请选择 JPG, PNG, GIF, BMP 或 WEBP 格式');
        }

        // Check file size (no limit, but warn for very large files)
        if (file.size > 100 * 1024 * 1024) { // 100MB warning
            result.errors.push(`警告: 文件较大 (${Utils.formatFileSize(file.size)})，处理可能需要较长时间`);
            // Don't set valid to false, just a warning
        }

        // Check if file is readable
        if (file.size === 0) {
            result.valid = false;
            result.errors.push('文件为空');
        }

        return result;
    },

    /**
     * Validate target file (to be disguised)
     * @param {File} file - Target file
     * @returns {Object} Validation result
     */
    validateTargetFile(file) {
        const result = {
            valid: true,
            errors: [],
            warnings: []
        };

        // Check if file exists
        if (!file) {
            result.valid = false;
            result.errors.push('未选择要伪装的文件');
            return result;
        }

        // Check file size
        if (file.size === 0) {
            result.valid = false;
            result.errors.push('文件为空');
        }

        // Warn for very large files
        if (file.size > 500 * 1024 * 1024) { // 500MB warning
            result.warnings.push(`文件很大 (${Utils.formatFileSize(file.size)})，处理时间可能较长`);
        }

        // Check if it's a supported type (all types are supported, but give hints)
        const isArchive = Utils.isArchiveFile(file);
        const isVideo = Utils.isVideoFile(file);

        if (!isArchive && !isVideo) {
            result.warnings.push('文件类型未被识别为压缩包或视频，但仍可以伪装');
        }

        return result;
    },

    /**
     * Validate file pair (image + target)
     * @param {File} imageFile - Image file
     * @param {File} targetFile - Target file
     * @returns {Object} Validation result
     */
    validateFilePair(imageFile, targetFile) {
        const result = {
            valid: true,
            errors: [],
            warnings: []
        };

        // Validate image file
        const imageValidation = this.validateImageFile(imageFile);
        if (!imageValidation.valid) {
            result.valid = false;
            result.errors.push(...imageValidation.errors);
        } else if (imageValidation.errors.length > 0) {
            result.warnings.push(...imageValidation.errors);
        }

        // Validate target file
        const targetValidation = this.validateTargetFile(targetFile);
        if (!targetValidation.valid) {
            result.valid = false;
            result.errors.push(...targetValidation.errors);
        }
        if (targetValidation.warnings.length > 0) {
            result.warnings.push(...targetValidation.warnings);
        }

        // Check combined size
        const totalSize = imageFile.size + targetFile.size;
        if (totalSize > 1024 * 1024 * 1024) { // 1GB warning
            result.warnings.push(`总大小较大 (${Utils.formatFileSize(totalSize)})，请耐心等待处理完成`);
        }

        return result;
    },

    /**
     * Validate batch files
     * @param {FileList|Array} imageFiles - Image files
     * @param {FileList|Array} targetFiles - Target files
     * @returns {Object} Validation result
     */
    validateBatchFiles(imageFiles, targetFiles) {
        const result = {
            valid: true,
            errors: [],
            warnings: []
        };

        // Convert to arrays
        const images = Array.from(imageFiles || []);
        const targets = Array.from(targetFiles || []);

        // Check if files exist
        if (images.length === 0) {
            result.valid = false;
            result.errors.push('未选择图片文件');
        }

        if (targets.length === 0) {
            result.valid = false;
            result.errors.push('未选择要伪装的文件');
        }

        // Check if counts match
        if (images.length !== targets.length) {
            result.warnings.push(`图片数量 (${images.length}) 与文件数量 (${targets.length}) 不匹配`);
        }

        // Validate each image
        images.forEach((img, index) => {
            const validation = this.validateImageFile(img);
            if (!validation.valid) {
                result.errors.push(`图片 ${index + 1} (${img.name}): ${validation.errors.join(', ')}`);
            }
        });

        // Validate each target
        targets.forEach((file, index) => {
            const validation = this.validateTargetFile(file);
            if (!validation.valid) {
                result.errors.push(`文件 ${index + 1} (${file.name}): ${validation.errors.join(', ')}`);
            }
        });

        if (result.errors.length > 0) {
            result.valid = false;
        }

        return result;
    },

    /**
     * Check if disguised file is valid
     * @param {ArrayBuffer} buffer - File buffer
     * @returns {Object} Check result
     */
    checkDisguisedFile(buffer) {
        const result = {
            valid: true,
            hasImageData: false,
            hasAdditionalData: false,
            imageSize: 0,
            totalSize: buffer.byteLength
        };

        const uint8 = new Uint8Array(buffer);

        // Check for image signatures
        const signatures = {
            jpeg: [0xFF, 0xD8, 0xFF],
            png: [0x89, 0x50, 0x4E, 0x47],
            gif: [0x47, 0x49, 0x46],
            bmp: [0x42, 0x4D]
        };

        // Check if starts with image signature
        for (const [type, sig] of Object.entries(signatures)) {
            if (sig.every((byte, i) => uint8[i] === byte)) {
                result.hasImageData = true;
                break;
            }
        }

        // For JPEG, find end marker (0xFF 0xD9)
        if (uint8[0] === 0xFF && uint8[1] === 0xD8) {
            for (let i = uint8.length - 2; i >= 0; i--) {
                if (uint8[i] === 0xFF && uint8[i + 1] === 0xD9) {
                    result.imageSize = i + 2;
                    if (result.imageSize < buffer.byteLength) {
                        result.hasAdditionalData = true;
                    }
                    break;
                }
            }
        }

        // For PNG, find end chunk (IEND)
        if (uint8[0] === 0x89 && uint8[1] === 0x50) {
            for (let i = 0; i < uint8.length - 8; i++) {
                if (uint8[i] === 0x49 && uint8[i + 1] === 0x45 && 
                    uint8[i + 2] === 0x4E && uint8[i + 3] === 0x44) {
                    result.imageSize = i + 8;
                    if (result.imageSize < buffer.byteLength) {
                        result.hasAdditionalData = true;
                    }
                    break;
                }
            }
        }

        return result;
    },

    /**
     * Get file type description
     * @param {File} file - File object
     * @returns {string} File type description
     */
    getFileTypeDescription(file) {
        if (Utils.isImageFile(file)) {
            return '图片文件';
        } else if (Utils.isVideoFile(file)) {
            return '视频文件';
        } else if (Utils.isArchiveFile(file)) {
            return '压缩包文件';
        } else {
            return '其他文件';
        }
    },

    /**
     * Estimate processing time
     * @param {number} totalSize - Total file size
     * @returns {string} Estimated time description
     */
    estimateProcessingTime(totalSize) {
        // Rough estimate: 10MB/second
        const seconds = totalSize / (10 * 1024 * 1024);
        
        if (seconds < 1) {
            return '几秒钟';
        } else if (seconds < 60) {
            return `约 ${Math.ceil(seconds)} 秒`;
        } else {
            const minutes = Math.ceil(seconds / 60);
            return `约 ${minutes} 分钟`;
        }
    }
};

