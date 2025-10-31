// Advanced Features Module - Enhanced functionality

const AdvancedFeatures = {
    /**
     * Analyze file structure and provide detailed information
     * @param {File} file - File to analyze
     * @returns {Promise<Object>} Analysis result
     */
    async analyzeFile(file) {
        try {
            const buffer = await Utils.readFileAsArrayBuffer(file);
            const uint8 = new Uint8Array(buffer);
            
            const analysis = {
                name: file.name,
                size: file.size,
                type: file.type,
                extension: Utils.getFileExtension(file.name),
                lastModified: new Date(file.lastModified),
                signature: this.getDetailedSignature(uint8),
                entropy: this.calculateEntropy(uint8),
                isCompressed: this.detectCompression(uint8),
                metadata: {}
            };

            // Detect actual file type from signature
            analysis.detectedType = this.detectFileTypeFromSignature(uint8);
            
            return analysis;
        } catch (error) {
            return { error: error.message };
        }
    },

    /**
     * Get detailed file signature
     * @param {Uint8Array} data - File data
     * @returns {Object} Signature information
     */
    getDetailedSignature(data) {
        const bytes = Array.from(data.slice(0, 16));
        const hex = bytes.map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
        const ascii = bytes.map(b => (b >= 32 && b <= 126) ? String.fromCharCode(b) : '.').join('');
        
        return { hex, ascii, bytes };
    },

    /**
     * Detect file type from signature
     * @param {Uint8Array} data - File data
     * @returns {string} Detected file type
     */
    detectFileTypeFromSignature(data) {
        const signatures = {
            'FFD8FF': 'JPEG Image',
            '89504E47': 'PNG Image',
            '474946383761': 'GIF87a Image',
            '474946383961': 'GIF89a Image',
            '424D': 'BMP Image',
            '504B0304': 'ZIP Archive',
            '504B0506': 'ZIP Archive (empty)',
            '504B0708': 'ZIP Archive (spanned)',
            '52617221': 'RAR Archive',
            '377ABCAF271C': '7-Zip Archive',
            '1F8B': 'GZIP Archive',
            '425A68': 'BZIP2 Archive',
            '7573746172': 'TAR Archive',
            '66747970': 'MP4 Video',
            '000001BA': 'MPEG Video',
            '000001B3': 'MPEG Video',
            '52494646': 'AVI/WAV (RIFF)',
            '1A45DFA3': 'MKV Video'
        };

        const hex = Array.from(data.slice(0, 12))
            .map(b => b.toString(16).padStart(2, '0').toUpperCase())
            .join('');

        for (const [sig, type] of Object.entries(signatures)) {
            if (hex.startsWith(sig)) {
                return type;
            }
        }

        return 'Unknown';
    },

    /**
     * Calculate file entropy (measure of randomness)
     * @param {Uint8Array} data - File data
     * @returns {number} Entropy value (0-8)
     */
    calculateEntropy(data) {
        const frequency = new Array(256).fill(0);
        const len = Math.min(data.length, 10000); // Sample first 10KB
        
        for (let i = 0; i < len; i++) {
            frequency[data[i]]++;
        }

        let entropy = 0;
        for (let i = 0; i < 256; i++) {
            if (frequency[i] > 0) {
                const p = frequency[i] / len;
                entropy -= p * Math.log2(p);
            }
        }

        return entropy;
    },

    /**
     * Detect if file is compressed
     * @param {Uint8Array} data - File data
     * @returns {boolean} True if likely compressed
     */
    detectCompression(data) {
        const entropy = this.calculateEntropy(data);
        // High entropy (> 7.5) typically indicates compression or encryption
        return entropy > 7.5;
    },

    /**
     * Compare two files
     * @param {File} file1 - First file
     * @param {File} file2 - Second file
     * @returns {Promise<Object>} Comparison result
     */
    async compareFiles(file1, file2) {
        const buffer1 = await Utils.readFileAsArrayBuffer(file1);
        const buffer2 = await Utils.readFileAsArrayBuffer(file2);

        const identical = this.buffersEqual(buffer1, buffer2);
        
        return {
            identical,
            file1: { name: file1.name, size: file1.size },
            file2: { name: file2.name, size: file2.size },
            sizeDiff: Math.abs(file1.size - file2.size)
        };
    },

    /**
     * Check if two buffers are equal
     * @param {ArrayBuffer} buf1 - First buffer
     * @param {ArrayBuffer} buf2 - Second buffer
     * @returns {boolean} True if equal
     */
    buffersEqual(buf1, buf2) {
        if (buf1.byteLength !== buf2.byteLength) return false;
        
        const view1 = new Uint8Array(buf1);
        const view2 = new Uint8Array(buf2);
        
        for (let i = 0; i < view1.length; i++) {
            if (view1[i] !== view2[i]) return false;
        }
        
        return true;
    },

    /**
     * Split file into chunks
     * @param {File} file - File to split
     * @param {number} chunkSize - Size of each chunk
     * @returns {Promise<Array>} Array of chunks
     */
    async splitFile(file, chunkSize) {
        const chunks = [];
        let offset = 0;

        while (offset < file.size) {
            const end = Math.min(offset + chunkSize, file.size);
            const chunk = file.slice(offset, end);
            chunks.push(chunk);
            offset = end;
        }

        return chunks;
    },

    /**
     * Merge chunks into single file
     * @param {Array<Blob>} chunks - Array of chunks
     * @returns {Blob} Merged file
     */
    mergeChunks(chunks) {
        return new Blob(chunks);
    },

    /**
     * Extract metadata from image
     * @param {File} imageFile - Image file
     * @returns {Promise<Object>} Metadata
     */
    async extractImageMetadata(imageFile) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(imageFile);

            img.onload = () => {
                const metadata = {
                    width: img.naturalWidth,
                    height: img.naturalHeight,
                    aspectRatio: (img.naturalWidth / img.naturalHeight).toFixed(2),
                    megapixels: ((img.naturalWidth * img.naturalHeight) / 1000000).toFixed(2)
                };
                URL.revokeObjectURL(url);
                resolve(metadata);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load image'));
            };

            img.src = url;
        });
    },

    /**
     * Compress image before disguising
     * @param {File} imageFile - Image file
     * @param {number} quality - Compression quality (0-1)
     * @returns {Promise<Blob>} Compressed image
     */
    async compressImage(imageFile, quality = 0.8) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(imageFile);

            img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.naturalWidth;
                canvas.height = img.naturalHeight;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);

                canvas.toBlob((blob) => {
                    URL.revokeObjectURL(url);
                    resolve(blob);
                }, 'image/jpeg', quality);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load image'));
            };

            img.src = url;
        });
    },

    /**
     * Generate thumbnail
     * @param {File} imageFile - Image file
     * @param {number} maxSize - Maximum dimension
     * @returns {Promise<Blob>} Thumbnail
     */
    async generateThumbnail(imageFile, maxSize = 200) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const url = URL.createObjectURL(imageFile);

            img.onload = () => {
                let width = img.naturalWidth;
                let height = img.naturalHeight;

                if (width > height) {
                    if (width > maxSize) {
                        height *= maxSize / width;
                        width = maxSize;
                    }
                } else {
                    if (height > maxSize) {
                        width *= maxSize / height;
                        height = maxSize;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                    URL.revokeObjectURL(url);
                    resolve(blob);
                }, 'image/jpeg', 0.8);
            };

            img.onerror = () => {
                URL.revokeObjectURL(url);
                reject(new Error('Failed to load image'));
            };

            img.src = url;
        });
    },

    /**
     * Verify file integrity using checksum
     * @param {File} file - File to verify
     * @returns {Promise<string>} SHA-256 checksum
     */
    async calculateChecksum(file) {
        const buffer = await Utils.readFileAsArrayBuffer(file);
        return await Utils.calculateHash(buffer);
    },

    /**
     * Create backup of file
     * @param {Blob} blob - File blob
     * @param {string} filename - File name
     * @returns {Object} Backup info
     */
    createBackup(blob, filename) {
        const backup = {
            blob,
            filename,
            timestamp: new Date(),
            size: blob.size
        };

        // Store in memory (could be localStorage for persistent backup)
        if (!window.fileBackups) {
            window.fileBackups = [];
        }
        window.fileBackups.push(backup);

        return backup;
    },

    /**
     * Restore from backup
     * @param {number} index - Backup index
     * @returns {Object|null} Backup data
     */
    restoreBackup(index) {
        if (window.fileBackups && window.fileBackups[index]) {
            return window.fileBackups[index];
        }
        return null;
    },

    /**
     * Generate processing log
     * @param {Object} result - Processing result
     * @returns {string} Log content
     */
    generateLog(result) {
        const log = {
            timestamp: new Date().toISOString(),
            operation: 'File Disguise',
            input: {
                image: result.originalImageName,
                target: result.originalTargetName
            },
            output: {
                filename: result.filename,
                size: result.totalSize
            },
            success: result.success
        };

        return JSON.stringify(log, null, 2);
    }
};

// Export for use in other modules
window.AdvancedFeatures = AdvancedFeatures;

