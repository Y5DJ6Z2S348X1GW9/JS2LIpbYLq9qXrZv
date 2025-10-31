// Large File Handler - Handle files of ANY size without limits

const LargeFileHandler = {
    CHUNK_SIZE: 50 * 1024 * 1024, // 50MB chunks for processing
    
    /**
     * Read large file in chunks
     * @param {File} file - File to read
     * @param {Function} onProgress - Progress callback
     * @returns {Promise<ArrayBuffer>} Complete file data
     */
    async readLargeFile(file, onProgress) {
        console.log(`Reading large file: ${file.name} (${Utils.formatFileSize(file.size)})`);
        
        // For files under 100MB, read directly
        if (file.size < 100 * 1024 * 1024) {
            return await Utils.readFileAsArrayBuffer(file);
        }
        
        // For larger files, use chunked reading
        return await this.readInChunks(file, onProgress);
    },

    /**
     * Read file in chunks
     */
    async readInChunks(file, onProgress) {
        const chunks = [];
        let offset = 0;
        const totalSize = file.size;
        
        while (offset < totalSize) {
            const end = Math.min(offset + this.CHUNK_SIZE, totalSize);
            const chunk = file.slice(offset, end);
            
            try {
                const buffer = await Utils.readFileAsArrayBuffer(chunk);
                chunks.push(new Uint8Array(buffer));
                
                offset = end;
                
                if (onProgress) {
                    onProgress((offset / totalSize) * 100);
                }
                
                // Small delay to prevent blocking
                await Utils.sleep(10);
                
            } catch (error) {
                throw new Error(`Failed to read chunk at offset ${offset}: ${error.message}`);
            }
        }
        
        // Merge all chunks
        console.log(`Merging ${chunks.length} chunks...`);
        return this.mergeChunks(chunks);
    },

    /**
     * Merge chunks efficiently
     */
    mergeChunks(chunks) {
        const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
        const result = new Uint8Array(totalLength);
        
        let offset = 0;
        for (const chunk of chunks) {
            result.set(chunk, offset);
            offset += chunk.length;
        }
        
        return result.buffer;
    },

    /**
     * Process large files with streaming
     * @param {File} imageFile - Image file
     * @param {File} targetFile - Target file
     * @param {Function} onProgress - Progress callback
     * @returns {Promise<Blob>} Merged blob
     */
    async processLargeFiles(imageFile, targetFile, onProgress) {
        const totalSize = imageFile.size + targetFile.size;
        console.log(`Processing large files. Total size: ${Utils.formatFileSize(totalSize)}`);
        
        // Strategy 1: Try direct processing if memory allows
        if (totalSize < 500 * 1024 * 1024 && this.hasEnoughMemory(totalSize)) {
            try {
                return await this.directProcess(imageFile, targetFile, onProgress);
            } catch (error) {
                console.warn('Direct processing failed, trying streaming...', error);
            }
        }
        
        // Strategy 2: Streaming approach
        return await this.streamingProcess(imageFile, targetFile, onProgress);
    },

    /**
     * Check if there's enough memory
     */
    hasEnoughMemory(requiredBytes) {
        if (performance.memory) {
            const available = performance.memory.jsHeapSizeLimit - performance.memory.usedJSHeapSize;
            // Need at least 2x the required size (for working space)
            return available > (requiredBytes * 2);
        }
        
        // Assume enough memory if we can't check
        return true;
    },

    /**
     * Direct processing approach
     */
    async directProcess(imageFile, targetFile, onProgress) {
        if (onProgress) onProgress(10, 'Reading image file...');
        const imageBuffer = await this.readLargeFile(imageFile, (p) => {
            if (onProgress) onProgress(10 + p * 0.4, 'Reading image...');
        });
        
        if (onProgress) onProgress(50, 'Reading target file...');
        const targetBuffer = await this.readLargeFile(targetFile, (p) => {
            if (onProgress) onProgress(50 + p * 0.4, 'Reading target...');
        });
        
        if (onProgress) onProgress(90, 'Merging files...');
        const merged = Utils.mergeArrayBuffers(imageBuffer, targetBuffer);
        
        if (onProgress) onProgress(100, 'Complete!');
        return new Blob([merged], { type: imageFile.type });
    },

    /**
     * Streaming processing approach
     */
    async streamingProcess(imageFile, targetFile, onProgress) {
        console.log('Using streaming approach for very large files');
        
        // Read files in chunks and write to blob parts
        const blobParts = [];
        
        // Process image file
        if (onProgress) onProgress(5, 'Streaming image...');
        const imageParts = await this.streamFile(imageFile, (p) => {
            if (onProgress) onProgress(5 + p * 0.45, 'Streaming image...');
        });
        blobParts.push(...imageParts);
        
        // Process target file
        if (onProgress) onProgress(50, 'Streaming target file...');
        const targetParts = await this.streamFile(targetFile, (p) => {
            if (onProgress) onProgress(50 + p * 0.45, 'Streaming target...');
        });
        blobParts.push(...targetParts);
        
        if (onProgress) onProgress(95, 'Creating final file...');
        
        // Create blob from parts
        const blob = new Blob(blobParts, { type: imageFile.type });
        
        if (onProgress) onProgress(100, 'Complete!');
        return blob;
    },

    /**
     * Stream a file into blob parts
     */
    async streamFile(file, onProgress) {
        const parts = [];
        let offset = 0;
        
        while (offset < file.size) {
            const end = Math.min(offset + this.CHUNK_SIZE, file.size);
            const chunk = file.slice(offset, end);
            
            // Read chunk
            const buffer = await Utils.readFileAsArrayBuffer(chunk);
            parts.push(buffer);
            
            offset = end;
            
            if (onProgress) {
                onProgress((offset / file.size) * 100);
            }
            
            // Allow other operations
            await Utils.sleep(5);
        }
        
        return parts;
    },

    /**
     * Save blob efficiently for large files
     * @param {Blob} blob - Blob to save
     * @param {string} filename - Filename
     */
    async saveLargeBlob(blob, filename) {
        // For very large files, use File System Access API if available
        if (window.showSaveFilePicker && blob.size > 500 * 1024 * 1024) {
            try {
                const handle = await window.showSaveFilePicker({
                    suggestedName: filename,
                    types: [{
                        description: 'Disguised File',
                        accept: { 'image/*': ['.jpg', '.png', '.gif'] }
                    }]
                });
                
                const writable = await handle.createWritable();
                
                // Write in chunks if very large
                if (blob.size > 100 * 1024 * 1024) {
                    await this.writeInChunks(blob, writable);
                } else {
                    await writable.write(blob);
                }
                
                await writable.close();
                return { success: true, method: 'FileSystem API' };
                
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error('FileSystem API error:', error);
                }
                // Fall through to regular download
            }
        }
        
        // Regular download
        Utils.downloadFile(blob, filename);
        return { success: true, method: 'Regular Download' };
    },

    /**
     * Write blob in chunks
     */
    async writeInChunks(blob, writable) {
        const chunkSize = 50 * 1024 * 1024;
        let offset = 0;
        
        while (offset < blob.size) {
            const end = Math.min(offset + chunkSize, blob.size);
            const chunk = blob.slice(offset, end);
            
            await writable.write(chunk);
            
            offset = end;
            console.log(`Written ${Utils.formatFileSize(offset)} / ${Utils.formatFileSize(blob.size)}`);
            
            // Small delay
            await Utils.sleep(50);
        }
    },

    /**
     * Estimate if files can be processed
     */
    canProcess(imageSize, targetSize) {
        const totalSize = imageSize + targetSize;
        
        // Check browser limits
        if (performance.memory) {
            const memLimit = performance.memory.jsHeapSizeLimit;
            const memUsed = performance.memory.usedJSHeapSize;
            const available = memLimit - memUsed;
            
            // Need at least 2x size for safe processing
            const required = totalSize * 2;
            
            return {
                canProcess: available > required,
                available: Utils.formatFileSize(available),
                required: Utils.formatFileSize(required),
                recommendation: available > required ? 
                    'Can process directly' : 
                    'Will use streaming (slower but safe)'
            };
        }
        
        // If we can't check memory, assume we can process
        return {
            canProcess: true,
            recommendation: 'Memory check not available, will attempt processing'
        };
    },

    /**
     * Get optimal chunk size based on file size
     */
    getOptimalChunkSize(fileSize) {
        if (fileSize < 100 * 1024 * 1024) {
            return fileSize; // Read entire file
        } else if (fileSize < 500 * 1024 * 1024) {
            return 50 * 1024 * 1024; // 50MB chunks
        } else if (fileSize < 2 * 1024 * 1024 * 1024) {
            return 100 * 1024 * 1024; // 100MB chunks
        } else {
            return 200 * 1024 * 1024; // 200MB chunks for very large files
        }
    },

    /**
     * Memory-efficient blob creation
     */
    async createBlobEfficiently(parts, type) {
        // For small total size, create blob directly
        const totalSize = parts.reduce((sum, part) => {
            return sum + (part.byteLength || part.size);
        }, 0);
        
        if (totalSize < 100 * 1024 * 1024) {
            return new Blob(parts, { type });
        }
        
        // For large size, may need to process differently
        console.log(`Creating large blob: ${Utils.formatFileSize(totalSize)}`);
        return new Blob(parts, { type });
    }
};

// Export
window.LargeFileHandler = LargeFileHandler;

