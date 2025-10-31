// Performance Optimizer Module - Optimize file processing performance

const PerformanceOptimizer = {
    // Worker pool for parallel processing
    workerPool: [],
    maxWorkers: navigator.hardwareConcurrency || 4,

    /**
     * Initialize performance optimizer
     */
    init() {
        this.detectCapabilities();
        this.setupMemoryMonitoring();
    },

    /**
     * Detect browser capabilities
     */
    detectCapabilities() {
        this.capabilities = {
            workers: typeof Worker !== 'undefined',
            sharedArrayBuffer: typeof SharedArrayBuffer !== 'undefined',
            wasm: typeof WebAssembly !== 'undefined',
            offscreenCanvas: typeof OffscreenCanvas !== 'undefined',
            streams: typeof ReadableStream !== 'undefined',
            hardwareConcurrency: navigator.hardwareConcurrency || 2,
            memory: navigator.deviceMemory || 4 // GB
        };

        console.log('Browser capabilities:', this.capabilities);
    },

    /**
     * Setup memory monitoring
     */
    setupMemoryMonitoring() {
        if (performance.memory) {
            setInterval(() => {
                const used = performance.memory.usedJSHeapSize;
                const total = performance.memory.totalJSHeapSize;
                const percentage = (used / total * 100).toFixed(2);
                
                if (percentage > 90) {
                    console.warn(`High memory usage: ${percentage}%`);
                    this.optimizeMemory();
                }
            }, 5000);
        }
    },

    /**
     * Optimize memory usage
     */
    optimizeMemory() {
        // Clear cached data
        if (window.fileBackups && window.fileBackups.length > 10) {
            window.fileBackups = window.fileBackups.slice(-5);
        }

        // Force garbage collection if available (Chrome only)
        if (window.gc) {
            window.gc();
        }
    },

    /**
     * Process large file in chunks
     * @param {File} file - File to process
     * @param {Function} processor - Processing function
     * @param {number} chunkSize - Chunk size in bytes
     * @returns {Promise<any>} Processing result
     */
    async processInChunks(file, processor, chunkSize = 10 * 1024 * 1024) {
        const chunks = Math.ceil(file.size / chunkSize);
        const results = [];

        for (let i = 0; i < chunks; i++) {
            const start = i * chunkSize;
            const end = Math.min(start + chunkSize, file.size);
            const chunk = file.slice(start, end);
            
            const result = await processor(chunk, i, chunks);
            results.push(result);

            // Allow UI to update
            await Utils.sleep(0);
        }

        return results;
    },

    /**
     * Stream-based file processing
     * @param {File} file - File to process
     * @param {Function} transform - Transform function
     * @returns {Promise<Blob>} Processed file
     */
    async streamProcess(file, transform) {
        if (!this.capabilities.streams) {
            // Fallback to regular processing
            const buffer = await Utils.readFileAsArrayBuffer(file);
            return transform(buffer);
        }

        const stream = file.stream();
        const reader = stream.getReader();
        const chunks = [];

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                const transformed = await transform(value);
                chunks.push(transformed);
            }

            return new Blob(chunks);
        } finally {
            reader.releaseLock();
        }
    },

    /**
     * Optimize file reading with appropriate method
     * @param {File} file - File to read
     * @returns {Promise<ArrayBuffer>} File content
     */
    async optimizedRead(file) {
        // For small files (< 10MB), use regular FileReader
        if (file.size < 10 * 1024 * 1024) {
            return Utils.readFileAsArrayBuffer(file);
        }

        // For large files, use chunked reading
        return this.chunkedRead(file);
    },

    /**
     * Chunked file reading
     * @param {File} file - File to read
     * @returns {Promise<ArrayBuffer>} File content
     */
    async chunkedRead(file) {
        const chunkSize = 5 * 1024 * 1024; // 5MB chunks
        const chunks = [];
        let offset = 0;

        while (offset < file.size) {
            const end = Math.min(offset + chunkSize, file.size);
            const chunk = file.slice(offset, end);
            const buffer = await Utils.readFileAsArrayBuffer(chunk);
            chunks.push(new Uint8Array(buffer));
            offset = end;

            // Progress callback could be added here
            if (window.onChunkRead) {
                window.onChunkRead(offset, file.size);
            }
        }

        // Merge all chunks
        const totalLength = chunks.reduce((acc, chunk) => acc + chunk.length, 0);
        const result = new Uint8Array(totalLength);
        let position = 0;

        for (const chunk of chunks) {
            result.set(chunk, position);
            position += chunk.length;
        }

        return result.buffer;
    },

    /**
     * Batch process multiple files with optimization
     * @param {Array} items - Array of {image, target} pairs
     * @returns {Promise<Array>} Results
     */
    async optimizedBatchProcess(items) {
        const results = [];
        const batchSize = Math.min(this.capabilities.hardwareConcurrency, 4);

        // Process in batches to avoid memory issues
        for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);
            
            const batchPromises = batch.map(async (item) => {
                try {
                    return await FileProcessor.disguiseFile(item.image, item.target);
                } catch (error) {
                    return { success: false, error: error.message };
                }
            });

            const batchResults = await Promise.all(batchPromises);
            results.push(...batchResults);

            // Allow GC between batches
            await Utils.sleep(100);
        }

        return results;
    },

    /**
     * Estimate optimal chunk size based on file size and available memory
     * @param {number} fileSize - File size in bytes
     * @returns {number} Optimal chunk size
     */
    estimateChunkSize(fileSize) {
        const availableMemory = this.capabilities.memory * 1024 * 1024 * 1024; // Convert GB to bytes
        const safeMemory = availableMemory * 0.5; // Use 50% of available memory

        if (fileSize < safeMemory) {
            return fileSize; // Process entire file
        }

        // Calculate chunk size (between 1MB and 50MB)
        const chunkSize = Math.max(
            1 * 1024 * 1024,
            Math.min(
                50 * 1024 * 1024,
                Math.floor(safeMemory / 4)
            )
        );

        return chunkSize;
    },

    /**
     * Lazy load large results
     * @param {Blob} blob - Large blob
     * @returns {Object} Lazy-loaded blob wrapper
     */
    lazyBlob(blob) {
        return {
            size: blob.size,
            type: blob.type,
            getData: async () => {
                return blob;
            },
            download: (filename) => {
                Utils.downloadFile(blob, filename);
            }
        };
    },

    /**
     * Benchmark processing speed
     * @param {File} file - Test file
     * @returns {Promise<Object>} Benchmark results
     */
    async benchmark(file) {
        const startTime = performance.now();
        const buffer = await Utils.readFileAsArrayBuffer(file);
        const readTime = performance.now() - startTime;

        const processStart = performance.now();
        // Simulate processing
        const uint8 = new Uint8Array(buffer);
        for (let i = 0; i < uint8.length; i++) {
            uint8[i] = uint8[i]; // No-op
        }
        const processTime = performance.now() - processStart;

        return {
            fileSize: file.size,
            readTime: readTime.toFixed(2) + 'ms',
            processTime: processTime.toFixed(2) + 'ms',
            throughput: ((file.size / (readTime + processTime)) * 1000).toFixed(2) + ' bytes/sec'
        };
    },

    /**
     * Check if large file processing is recommended
     * @param {number} totalSize - Total size of files
     * @returns {Object} Recommendation
     */
    checkLargeFileRecommendation(totalSize) {
        const limit = 100 * 1024 * 1024; // 100MB
        
        if (totalSize > limit) {
            return {
                shouldWarn: true,
                message: `文件较大 (${Utils.formatFileSize(totalSize)})，建议使用桌面应用处理`,
                estimatedTime: FileValidation.estimateProcessingTime(totalSize),
                memoryRequired: Utils.formatFileSize(totalSize * 2)
            };
        }

        return { shouldWarn: false };
    },

    /**
     * Optimize for mobile devices
     */
    optimizeForMobile() {
        const isMobile = /Mobile|Android|iPhone|iPad/i.test(navigator.userAgent);
        
        if (isMobile) {
            // Reduce chunk sizes for mobile
            this.mobileMode = true;
            console.log('Mobile optimization enabled');
        }
    },

    /**
     * Pre-allocate memory for better performance
     * @param {number} size - Size to pre-allocate
     * @returns {ArrayBuffer} Pre-allocated buffer
     */
    preAllocate(size) {
        try {
            return new ArrayBuffer(size);
        } catch (error) {
            console.error('Failed to pre-allocate memory:', error);
            return null;
        }
    }
};

// Initialize on load
window.addEventListener('DOMContentLoaded', () => {
    PerformanceOptimizer.init();
    PerformanceOptimizer.optimizeForMobile();
});

// Export
window.PerformanceOptimizer = PerformanceOptimizer;

