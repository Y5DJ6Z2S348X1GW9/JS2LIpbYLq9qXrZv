// Utility Functions

const Utils = {
    /**
     * Format file size to human readable format
     * @param {number} bytes - File size in bytes
     * @returns {string} Formatted file size
     */
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    },

    /**
     * Get file extension from filename
     * @param {string} filename - File name
     * @returns {string} File extension
     */
    getFileExtension(filename) {
        return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
    },

    /**
     * Get filename without extension
     * @param {string} filename - File name
     * @returns {string} Filename without extension
     */
    getFilenameWithoutExtension(filename) {
        return filename.substring(0, filename.lastIndexOf('.')) || filename;
    },

    /**
     * Generate unique filename
     * @param {string} baseName - Base filename
     * @param {string} extension - File extension
     * @returns {string} Unique filename
     */
    generateUniqueFilename(baseName, extension) {
        const timestamp = new Date().getTime();
        const random = Math.random().toString(36).substring(2, 8);
        return `${baseName}_${timestamp}_${random}.${extension}`;
    },

    /**
     * Check if file is an image
     * @param {File} file - File object
     * @returns {boolean} True if file is an image
     */
    isImageFile(file) {
        const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
        return imageTypes.includes(file.type);
    },

    /**
     * Check if file is a video
     * @param {File} file - File object
     * @returns {boolean} True if file is a video
     */
    isVideoFile(file) {
        return file.type.startsWith('video/') || this.isVideoExtension(file.name);
    },

    /**
     * Check if file is a compressed archive
     * @param {File} file - File object
     * @returns {boolean} True if file is an archive
     */
    isArchiveFile(file) {
        const archiveTypes = [
            'application/zip',
            'application/x-zip-compressed',
            'application/x-rar-compressed',
            'application/x-7z-compressed',
            'application/x-tar',
            'application/gzip',
            'application/x-bzip2'
        ];
        return archiveTypes.includes(file.type) || this.isArchiveExtension(file.name);
    },

    /**
     * Check if filename has video extension
     * @param {string} filename - File name
     * @returns {boolean} True if video extension
     */
    isVideoExtension(filename) {
        const videoExts = ['mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v', 'mpg', 'mpeg', '3gp', 'ogv'];
        const ext = this.getFileExtension(filename);
        return videoExts.includes(ext);
    },

    /**
     * Check if filename has archive extension
     * @param {string} filename - File name
     * @returns {boolean} True if archive extension
     */
    isArchiveExtension(filename) {
        const archiveExts = ['zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'iso', 'cab', 'arj', 'ace'];
        const ext = this.getFileExtension(filename);
        return archiveExts.includes(ext);
    },

    /**
     * Read file as ArrayBuffer
     * @param {File} file - File object
     * @returns {Promise<ArrayBuffer>} File content as ArrayBuffer
     */
    readFileAsArrayBuffer(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    },

    /**
     * Read file as Data URL
     * @param {File} file - File object
     * @returns {Promise<string>} File content as Data URL
     */
    readFileAsDataURL(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = (e) => reject(new Error('Failed to read file'));
            reader.readAsDataURL(file);
        });
    },

    /**
     * Download file from blob
     * @param {Blob} blob - Blob data
     * @param {string} filename - Download filename
     */
    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * Copy text to clipboard
     * @param {string} text - Text to copy
     * @returns {Promise<void>}
     */
    async copyToClipboard(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text);
        } else {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }
    },

    /**
     * Debounce function
     * @param {Function} func - Function to debounce
     * @param {number} wait - Wait time in milliseconds
     * @returns {Function} Debounced function
     */
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    /**
     * Throttle function
     * @param {Function} func - Function to throttle
     * @param {number} limit - Time limit in milliseconds
     * @returns {Function} Throttled function
     */
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },

    /**
     * Format date to readable string
     * @param {Date} date - Date object
     * @returns {string} Formatted date string
     */
    formatDate(date) {
        return new Intl.DateTimeFormat('zh-CN', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        }).format(date);
    },

    /**
     * Generate random ID
     * @param {number} length - ID length
     * @returns {string} Random ID
     */
    generateRandomId(length = 16) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    },

    /**
     * Sleep function
     * @param {number} ms - Milliseconds to sleep
     * @returns {Promise<void>}
     */
    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    /**
     * Sanitize filename
     * @param {string} filename - Filename to sanitize
     * @returns {string} Sanitized filename
     */
    sanitizeFilename(filename) {
        return filename.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_');
    },

    /**
     * Calculate MD5 hash (simplified)
     * @param {ArrayBuffer} buffer - Data buffer
     * @returns {string} Hash string
     */
    async calculateHash(buffer) {
        const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    },

    /**
     * Check if browser supports required features
     * @returns {Object} Support status
     */
    checkBrowserSupport() {
        return {
            fileAPI: !!(window.File && window.FileReader && window.FileList && window.Blob),
            arrayBuffer: typeof ArrayBuffer !== 'undefined',
            uint8Array: typeof Uint8Array !== 'undefined',
            crypto: !!(window.crypto && window.crypto.subtle),
            download: 'download' in document.createElement('a')
        };
    },

    /**
     * Create merged ArrayBuffer from two buffers
     * @param {ArrayBuffer} buffer1 - First buffer
     * @param {ArrayBuffer} buffer2 - Second buffer
     * @returns {ArrayBuffer} Merged buffer
     */
    mergeArrayBuffers(buffer1, buffer2) {
        const tmp = new Uint8Array(buffer1.byteLength + buffer2.byteLength);
        tmp.set(new Uint8Array(buffer1), 0);
        tmp.set(new Uint8Array(buffer2), buffer1.byteLength);
        return tmp.buffer;
    }
};

// Check browser support on load
window.addEventListener('DOMContentLoaded', () => {
    const support = Utils.checkBrowserSupport();
    if (!support.fileAPI || !support.arrayBuffer || !support.uint8Array) {
        console.error('Browser does not support required features');
        alert('您的浏览器不支持必需的功能，请使用现代浏览器（Chrome, Firefox, Edge等）');
    }
});

