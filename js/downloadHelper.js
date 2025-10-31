// Download Helper Module - Enhanced download functionality

const DownloadHelper = {
    /**
     * Download file with progress tracking
     * @param {Blob} blob - File blob
     * @param {string} filename - Download filename
     * @param {Function} onProgress - Progress callback
     */
    async downloadWithProgress(blob, filename, onProgress) {
        try {
            // For small files, use direct download
            if (blob.size < 50 * 1024 * 1024) { // 50MB
                Utils.downloadFile(blob, filename);
                if (onProgress) onProgress(100);
                return;
            }

            // For large files, use chunked reading with progress
            const reader = blob.stream().getReader();
            const chunks = [];
            let receivedLength = 0;

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                chunks.push(value);
                receivedLength += value.length;

                if (onProgress) {
                    const progress = (receivedLength / blob.size) * 100;
                    onProgress(progress);
                }
            }

            const resultBlob = new Blob(chunks);
            Utils.downloadFile(resultBlob, filename);

        } catch (error) {
            console.error('Download error:', error);
            throw error;
        }
    },

    /**
     * Download all batch results as ZIP (concept - simplified)
     * @param {Array} results - Batch results
     */
    async downloadAllAsArchive(results) {
        // Note: Creating actual ZIP would require JSZip library
        // For now, download files individually with delay
        for (let i = 0; i < results.length; i++) {
            const result = results[i];
            if (result.success && result.blob) {
                Utils.downloadFile(result.blob, result.filename);
                await Utils.sleep(500); // Prevent browser blocking
            }
        }
    },

    /**
     * Save file to specified location (File System Access API)
     * @param {Blob} blob - File blob
     * @param {string} suggestedName - Suggested filename
     */
    async saveFileAs(blob, suggestedName) {
        try {
            // Check if File System Access API is available
            if (!window.showSaveFilePicker) {
                // Fallback to regular download
                Utils.downloadFile(blob, suggestedName);
                return;
            }

            const options = {
                suggestedName,
                types: [{
                    description: 'Disguised File',
                    accept: {
                        'image/*': ['.jpg', '.png', '.gif', '.bmp', '.webp']
                    }
                }]
            };

            const handle = await window.showSaveFilePicker(options);
            const writable = await handle.createWritable();
            await writable.write(blob);
            await writable.close();

            return { success: true };

        } catch (error) {
            if (error.name === 'AbortError') {
                return { success: false, cancelled: true };
            }
            console.error('Save error:', error);
            // Fallback to regular download
            Utils.downloadFile(blob, suggestedName);
        }
    },

    /**
     * Copy file to clipboard (experimental)
     * @param {Blob} blob - File blob
     */
    async copyToClipboard(blob) {
        try {
            if (navigator.clipboard && navigator.clipboard.write) {
                const item = new ClipboardItem({ [blob.type]: blob });
                await navigator.clipboard.write([item]);
                return { success: true };
            } else {
                throw new Error('Clipboard API not supported');
            }
        } catch (error) {
            console.error('Copy to clipboard error:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Share file using Web Share API
     * @param {Blob} blob - File blob
     * @param {string} filename - File name
     * @param {string} title - Share title
     */
    async shareFile(blob, filename, title = '分享文件') {
        try {
            if (!navigator.share) {
                throw new Error('Web Share API not supported');
            }

            const file = new File([blob], filename, { type: blob.type });
            
            await navigator.share({
                title,
                text: `分享伪装文件: ${filename}`,
                files: [file]
            });

            return { success: true };

        } catch (error) {
            if (error.name === 'AbortError') {
                return { success: false, cancelled: true };
            }
            console.error('Share error:', error);
            return { success: false, error: error.message };
        }
    },

    /**
     * Generate QR code for download (would need QR library)
     * @param {Blob} blob - File blob
     * @param {string} filename - File name
     * @returns {string} Data URL for blob
     */
    async generateBlobURL(blob, filename) {
        const url = URL.createObjectURL(blob);
        
        // Store URL for cleanup
        if (!window.blobURLs) {
            window.blobURLs = [];
        }
        window.blobURLs.push(url);

        // Auto cleanup after 5 minutes
        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 5 * 60 * 1000);

        return url;
    },

    /**
     * Estimate download time
     * @param {number} fileSize - File size in bytes
     * @param {number} speed - Download speed in bytes/sec (default: 1MB/s)
     * @returns {string} Estimated time
     */
    estimateDownloadTime(fileSize, speed = 1024 * 1024) {
        const seconds = fileSize / speed;
        
        if (seconds < 1) {
            return '不到1秒';
        } else if (seconds < 60) {
            return `约 ${Math.ceil(seconds)} 秒`;
        } else {
            const minutes = Math.ceil(seconds / 60);
            return `约 ${minutes} 分钟`;
        }
    },

    /**
     * Get download statistics
     * @returns {Object} Statistics
     */
    getStatistics() {
        const stats = {
            totalDownloads: localStorage.getItem('totalDownloads') || 0,
            totalSize: localStorage.getItem('totalDownloadSize') || 0,
            lastDownload: localStorage.getItem('lastDownload') || null
        };

        return stats;
    },

    /**
     * Update download statistics
     * @param {number} size - Downloaded file size
     */
    updateStatistics(size) {
        try {
            const stats = this.getStatistics();
            stats.totalDownloads = parseInt(stats.totalDownloads) + 1;
            stats.totalSize = parseInt(stats.totalSize) + size;
            stats.lastDownload = new Date().toISOString();

            localStorage.setItem('totalDownloads', stats.totalDownloads);
            localStorage.setItem('totalDownloadSize', stats.totalSize);
            localStorage.setItem('lastDownload', stats.lastDownload);
        } catch (error) {
            console.warn('Failed to update statistics:', error);
        }
    }
};

// Cleanup blob URLs on page unload
window.addEventListener('beforeunload', () => {
    if (window.blobURLs) {
        window.blobURLs.forEach(url => URL.revokeObjectURL(url));
    }
});

// Export
window.DownloadHelper = DownloadHelper;

