// Advanced File Merger Module - Multiple merge strategies for maximum compatibility

const AdvancedMerger = {
    /**
     * Method 1: Direct concatenation (most reliable)
     * Simply append target file data after image data
     */
    async method1_DirectConcat(imageBuffer, targetBuffer) {
        console.log('Using Method 1: Direct Concatenation');
        return Utils.mergeArrayBuffers(imageBuffer, targetBuffer);
    },

    /**
     * Method 2: With separator marker
     * Add a recognizable marker between image and target data
     */
    async method2_WithMarker(imageBuffer, targetBuffer) {
        console.log('Using Method 2: With Marker');
        
        // Create marker: "FILE_DATA_START" in hex
        const marker = new Uint8Array([
            0x46, 0x49, 0x4C, 0x45, 0x5F, 0x44, 0x41, 0x54, 0x41, 0x5F, 
            0x53, 0x54, 0x41, 0x52, 0x54
        ]);
        
        const totalLength = imageBuffer.byteLength + marker.length + targetBuffer.byteLength;
        const result = new Uint8Array(totalLength);
        
        result.set(new Uint8Array(imageBuffer), 0);
        result.set(marker, imageBuffer.byteLength);
        result.set(new Uint8Array(targetBuffer), imageBuffer.byteLength + marker.length);
        
        return result.buffer;
    },

    /**
     * Method 3: Align to sector boundary
     * Some tools read better when data is sector-aligned
     */
    async method3_SectorAligned(imageBuffer, targetBuffer) {
        console.log('Using Method 3: Sector Aligned');
        
        const sectorSize = 512; // Standard sector size
        const imageSize = imageBuffer.byteLength;
        const padding = sectorSize - (imageSize % sectorSize);
        
        const totalLength = imageSize + padding + targetBuffer.byteLength;
        const result = new Uint8Array(totalLength);
        
        result.set(new Uint8Array(imageBuffer), 0);
        // Add padding (zeros)
        result.set(new Uint8Array(targetBuffer), imageSize + padding);
        
        return result.buffer;
    },

    /**
     * Method 4: With metadata header
     * Store information about embedded file
     */
    async method4_WithMetadata(imageBuffer, targetBuffer, metadata = {}) {
        console.log('Using Method 4: With Metadata');
        
        // Create metadata JSON
        const metaStr = JSON.stringify({
            originalSize: targetBuffer.byteLength,
            timestamp: Date.now(),
            type: metadata.type || 'unknown',
            ...metadata
        });
        
        const metaBytes = new TextEncoder().encode(metaStr);
        const metaLength = new Uint32Array([metaBytes.length]);
        
        const totalLength = imageBuffer.byteLength + 4 + metaBytes.length + targetBuffer.byteLength;
        const result = new Uint8Array(totalLength);
        
        let offset = 0;
        result.set(new Uint8Array(imageBuffer), offset);
        offset += imageBuffer.byteLength;
        result.set(new Uint8Array(metaLength.buffer), offset);
        offset += 4;
        result.set(metaBytes, offset);
        offset += metaBytes.length;
        result.set(new Uint8Array(targetBuffer), offset);
        
        return result.buffer;
    },

    /**
     * Method 5: ZIP-style appending (for archives)
     * Append data and update ZIP directory if it's a ZIP
     */
    async method5_ZipAppend(imageBuffer, targetBuffer) {
        console.log('Using Method 5: ZIP Append Style');
        
        const targetArray = new Uint8Array(targetBuffer);
        
        // Check if target is ZIP
        const isZip = targetArray[0] === 0x50 && targetArray[1] === 0x4B;
        
        if (isZip) {
            // For ZIP files, we can try to preserve the structure better
            // by ensuring the central directory is at the end
            return this.optimizeZipMerge(imageBuffer, targetBuffer);
        } else {
            // For non-ZIP, use direct concat
            return this.method1_DirectConcat(imageBuffer, targetBuffer);
        }
    },

    /**
     * Optimize ZIP file merging
     */
    async optimizeZipMerge(imageBuffer, targetBuffer) {
        // Simply append - ZIP tools are smart enough to find the data
        // The ZIP central directory at the end will be preserved
        return Utils.mergeArrayBuffers(imageBuffer, targetBuffer);
    },

    /**
     * Method 6: Create polyglot file (valid as both formats)
     * This is the most advanced method
     */
    async method6_Polyglot(imageBuffer, targetBuffer) {
        console.log('Using Method 6: Polyglot Creation');
        
        // For JPEG + ZIP, we can create a valid polyglot
        const imageArray = new Uint8Array(imageBuffer);
        const targetArray = new Uint8Array(targetBuffer);
        
        // Check if image is JPEG
        const isJpeg = imageArray[0] === 0xFF && imageArray[1] === 0xD8;
        
        if (isJpeg) {
            // Find JPEG end marker (FF D9)
            let jpegEnd = -1;
            for (let i = imageArray.length - 2; i >= 0; i--) {
                if (imageArray[i] === 0xFF && imageArray[i + 1] === 0xD9) {
                    jpegEnd = i + 2;
                    break;
                }
            }
            
            if (jpegEnd > 0) {
                // Trim JPEG to exact end, then append target
                const result = new Uint8Array(jpegEnd + targetBuffer.byteLength);
                result.set(imageArray.slice(0, jpegEnd), 0);
                result.set(targetArray, jpegEnd);
                return result.buffer;
            }
        }
        
        // Fallback to direct concat
        return Utils.mergeArrayBuffers(imageBuffer, targetBuffer);
    },

    /**
     * Intelligent merge - tries best method based on file types
     */
    async intelligentMerge(imageFile, targetFile) {
        const imageBuffer = await Utils.readFileAsArrayBuffer(imageFile);
        const targetBuffer = await Utils.readFileAsArrayBuffer(targetFile);
        
        const imageExt = Utils.getFileExtension(imageFile.name).toLowerCase();
        const targetExt = Utils.getFileExtension(targetFile.name).toLowerCase();
        
        // Detect file types
        const imageArray = new Uint8Array(imageBuffer);
        const targetArray = new Uint8Array(targetBuffer);
        
        const isJpeg = imageArray[0] === 0xFF && imageArray[1] === 0xD8;
        const isPng = imageArray[0] === 0x89 && imageArray[1] === 0x50;
        const isZip = targetArray[0] === 0x50 && targetArray[1] === 0x4B;
        const isRar = targetArray[0] === 0x52 && targetArray[1] === 0x61;
        const is7z = targetArray.length >= 6 && 
                     targetArray[0] === 0x37 && targetArray[1] === 0x7A;
        
        console.log(`Image type: ${imageExt}, Target type: ${targetExt}`);
        console.log(`Detected: JPEG=${isJpeg}, PNG=${isPng}, ZIP=${isZip}, RAR=${isRar}, 7Z=${is7z}`);
        
        // 🔥 CRITICAL: Use TRUE POLYGLOT for ZIP files!
        
        // ZIP files - create a true polyglot (valid as both image and ZIP)
        if (isZip) {
            console.log('🎯 Creating TRUE POLYGLOT for maximum compatibility!');
            try {
                const polyglotBlob = await TruePolyglot.createZipPolyglot(imageFile, targetFile);
                const polyglotBuffer = await polyglotBlob.arrayBuffer();
                
                return {
                    success: true,
                    buffer: polyglotBuffer,
                    method: 0,
                    methodName: 'True Polyglot (Image+ZIP) - BEST!'
                };
            } catch (error) {
                console.error('Polyglot creation error:', error);
                // Try ZIP fixer as fallback
                try {
                    const fixedBuffer = await ZipFixer.mergeWithZipFix(imageBuffer, targetBuffer);
                    return {
                        success: true,
                        buffer: fixedBuffer,
                        method: 0,
                        methodName: 'ZIP Structure Fixer (Fallback)'
                    };
                } catch (error2) {
                    console.error('ZIP fixer error:', error2);
                }
            }
        }
        
        // RAR files - usually work with direct concatenation
        if (isRar) {
            console.log('🎯 Using RAR handler!');
            try {
                const fixedBuffer = await RarFixer.mergeWithRar(imageBuffer, targetBuffer);
                return {
                    success: true,
                    buffer: fixedBuffer,
                    method: 0,
                    methodName: 'RAR Direct Merge'
                };
            } catch (error) {
                console.error('RAR handler error:', error);
            }
        }
        
        // 7z files - need header offset fixing
        if (is7z) {
            console.log('🎯 Using 7z fixer!');
            try {
                const fixedBuffer = await SevenZipFixer.mergeWith7z(imageBuffer, targetBuffer);
                return {
                    success: true,
                    buffer: fixedBuffer,
                    method: 0,
                    methodName: '7z Header Fixer'
                };
            } catch (error) {
                console.error('7z fixer error:', error);
            }
        }
        
        // Try methods in order of reliability for the detected types
        const methods = [];
        
        if (isJpeg && isZip) {
            // JPEG+ZIP is ideal for polyglot
            methods.push(() => this.method6_Polyglot(imageBuffer, targetBuffer));
        }
        
        if (isZip) {
            methods.push(() => this.method5_ZipAppend(imageBuffer, targetBuffer));
        }
        
        // Always include these as fallbacks
        methods.push(
            () => this.method1_DirectConcat(imageBuffer, targetBuffer),
            () => this.method3_SectorAligned(imageBuffer, targetBuffer),
            () => this.method2_WithMarker(imageBuffer, targetBuffer)
        );
        
        // Try each method
        for (let i = 0; i < methods.length; i++) {
            try {
                console.log(`Attempting merge method ${i + 1}/${methods.length}`);
                const result = await methods[i]();
                
                // Verify the result
                const isValid = await this.verifyMerge(result, imageBuffer, targetBuffer);
                
                if (isValid) {
                    console.log(`✓ Method ${i + 1} successful!`);
                    return {
                        success: true,
                        buffer: result,
                        method: i + 1,
                        methodName: this.getMethodName(i + 1)
                    };
                } else {
                    console.warn(`✗ Method ${i + 1} validation failed, trying next...`);
                }
            } catch (error) {
                console.error(`Method ${i + 1} error:`, error);
                continue;
            }
        }
        
        // If all methods fail, use the most reliable one anyway
        console.warn('All validations failed, using direct concatenation as final fallback');
        const result = await this.method1_DirectConcat(imageBuffer, targetBuffer);
        return {
            success: true,
            buffer: result,
            method: 1,
            methodName: 'Direct Concatenation (Fallback)',
            warning: 'Validation checks failed but file was merged'
        };
    },

    /**
     * Verify merged file integrity
     */
    async verifyMerge(mergedBuffer, originalImage, originalTarget) {
        try {
            const merged = new Uint8Array(mergedBuffer);
            const image = new Uint8Array(originalImage);
            const target = new Uint8Array(originalTarget);
            
            // Check 1: Image data is intact at the beginning
            const imageIntact = this.compareBytes(merged, image, 0, Math.min(1024, image.length));
            if (!imageIntact) {
                console.warn('Image header verification failed');
                return false;
            }
            
            // Check 2: Target data exists somewhere in the merged file
            const targetExists = this.findPattern(merged, target.slice(0, Math.min(512, target.length)));
            if (targetExists === -1) {
                console.warn('Target data not found in merged file');
                return false;
            }
            
            // Check 3: File size is reasonable
            const expectedMin = image.length + target.length;
            const expectedMax = expectedMin + 4096; // Allow some overhead
            if (merged.length < expectedMin || merged.length > expectedMax) {
                console.warn(`Size mismatch: ${merged.length} (expected ${expectedMin}-${expectedMax})`);
                return false;
            }
            
            console.log('✓ All verification checks passed');
            return true;
            
        } catch (error) {
            console.error('Verification error:', error);
            return false;
        }
    },

    /**
     * Compare bytes in two arrays
     */
    compareBytes(arr1, arr2, start, length) {
        for (let i = 0; i < length; i++) {
            if (arr1[start + i] !== arr2[i]) {
                return false;
            }
        }
        return true;
    },

    /**
     * Find pattern in array
     */
    findPattern(haystack, needle) {
        for (let i = 0; i <= haystack.length - needle.length; i++) {
            let found = true;
            for (let j = 0; j < needle.length; j++) {
                if (haystack[i + j] !== needle[j]) {
                    found = false;
                    break;
                }
            }
            if (found) return i;
        }
        return -1;
    },

    /**
     * Get method name by index
     */
    getMethodName(index) {
        const names = [
            'Direct Concatenation',
            'With Marker',
            'Sector Aligned',
            'With Metadata',
            'ZIP Append',
            'Polyglot Creation'
        ];
        return names[index - 1] || 'Unknown';
    },

    /**
     * Extract embedded file from disguised image
     */
    async extractEmbedded(disguisedBuffer, method = 'auto') {
        const data = new Uint8Array(disguisedBuffer);
        
        // Try to find where the target file starts
        const strategies = [
            () => this.findByImageEnd(data),
            () => this.findByMarker(data),
            () => this.findBySignature(data),
            () => this.findBySectorAlign(data)
        ];
        
        for (const strategy of strategies) {
            try {
                const offset = strategy();
                if (offset > 0 && offset < data.length) {
                    const extracted = data.slice(offset);
                    return {
                        success: true,
                        data: extracted.buffer,
                        offset,
                        size: extracted.length
                    };
                }
            } catch (error) {
                continue;
            }
        }
        
        return { success: false, error: 'Could not locate embedded data' };
    },

    /**
     * Find target data by image end markers
     */
    findByImageEnd(data) {
        // JPEG end: FF D9
        for (let i = 0; i < data.length - 1; i++) {
            if (data[i] === 0xFF && data[i + 1] === 0xD9) {
                return i + 2;
            }
        }
        
        // PNG end: IEND chunk
        for (let i = 0; i < data.length - 8; i++) {
            if (data[i] === 0x49 && data[i + 1] === 0x45 &&
                data[i + 2] === 0x4E && data[i + 3] === 0x44) {
                return i + 8;
            }
        }
        
        return -1;
    },

    /**
     * Find target data by marker
     */
    findByMarker(data) {
        // Look for "FILE_DATA_START" marker
        const marker = [0x46, 0x49, 0x4C, 0x45, 0x5F, 0x44, 0x41, 0x54, 0x41, 0x5F, 0x53, 0x54, 0x41, 0x52, 0x54];
        
        for (let i = 0; i <= data.length - marker.length; i++) {
            let found = true;
            for (let j = 0; j < marker.length; j++) {
                if (data[i + j] !== marker[j]) {
                    found = false;
                    break;
                }
            }
            if (found) return i + marker.length;
        }
        
        return -1;
    },

    /**
     * Find target data by file signature
     */
    findBySignature(data) {
        const signatures = [
            [0x50, 0x4B, 0x03, 0x04], // ZIP
            [0x52, 0x61, 0x72, 0x21], // RAR
            [0x37, 0x7A, 0xBC, 0xAF], // 7Z
            [0x00, 0x00, 0x01, 0xBA], // MPEG
            [0x00, 0x00, 0x01, 0xB3]  // MPEG
        ];
        
        // Skip first 1KB (likely image header)
        for (let i = 1024; i < data.length - 4; i++) {
            for (const sig of signatures) {
                let match = true;
                for (let j = 0; j < sig.length; j++) {
                    if (data[i + j] !== sig[j]) {
                        match = false;
                        break;
                    }
                }
                if (match) return i;
            }
        }
        
        return -1;
    },

    /**
     * Find target data by sector alignment
     */
    findBySectorAlign(data) {
        const sectorSize = 512;
        
        // Check each sector boundary
        for (let i = sectorSize; i < data.length; i += sectorSize) {
            // Check if this looks like start of a file
            if (this.looksLikeFileStart(data.slice(i, i + 16))) {
                return i;
            }
        }
        
        return -1;
    },

    /**
     * Check if bytes look like file start
     */
    looksLikeFileStart(bytes) {
        if (bytes.length < 4) return false;
        
        // Check for common file signatures
        const signatures = [
            [0x50, 0x4B], // ZIP
            [0x52, 0x61], // RAR
            [0x37, 0x7A], // 7Z
            [0x1F, 0x8B], // GZIP
            [0x42, 0x5A], // BZIP2
        ];
        
        for (const sig of signatures) {
            let match = true;
            for (let i = 0; i < sig.length; i++) {
                if (bytes[i] !== sig[i]) {
                    match = false;
                    break;
                }
            }
            if (match) return true;
        }
        
        return false;
    }
};

// Export
window.AdvancedMerger = AdvancedMerger;

