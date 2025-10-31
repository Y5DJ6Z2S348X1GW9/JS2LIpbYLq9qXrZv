// True Polyglot Creator - Create files that are BOTH valid images AND valid archives
// This is the REAL solution!

const TruePolyglot = {
    /**
     * Create a true polyglot file (valid as both image and ZIP)
     * Method: Create a NEW ZIP that contains the image data
     */
    async createZipPolyglot(imageFile, zipFile) {
        console.log('🎯 Creating TRUE polyglot (image + ZIP)...');
        
        // Read both files
        const imageBuffer = await Utils.readFileAsArrayBuffer(imageFile);
        const zipBuffer = await Utils.readFileAsArrayBuffer(zipFile);
        
        // Strategy: Create a NEW ZIP file that:
        // 1. Starts with the image data (so it displays as image)
        // 2. Has valid ZIP structure pointing to the real data
        
        const imageData = new Uint8Array(imageBuffer);
        const zipData = new Uint8Array(zipBuffer);
        
        // For JPEG/PNG, we can embed at the start and ZIP tools will skip to find the ZIP signature
        // We'll create: [IMAGE DATA][PADDING][ZIP DATA WITH FIXED OFFSETS]
        
        // Check image type
        const isJpeg = imageData[0] === 0xFF && imageData[1] === 0xD8;
        const isPng = imageData[0] === 0x89 && imageData[1] === 0x50;
        
        if (isJpeg) {
            return await this.createJpegZipPolyglot(imageData, zipData, imageFile.type);
        } else if (isPng) {
            return await this.createPngZipPolyglot(imageData, zipData, imageFile.type);
        } else {
            // For other image types, use the append method
            return await this.createAppendPolyglot(imageBuffer, zipBuffer, imageFile.type);
        }
    },

    /**
     * Create JPEG+ZIP polyglot
     * JPEG viewers stop at FF D9, ZIP tools scan for PK signature
     */
    async createJpegZipPolyglot(jpegData, zipData, mimeType) {
        console.log('📸 Creating JPEG+ZIP polyglot...');
        
        // Find JPEG end marker (FF D9)
        let jpegEnd = -1;
        for (let i = jpegData.length - 2; i >= 0; i--) {
            if (jpegData[i] === 0xFF && jpegData[i + 1] === 0xD9) {
                jpegEnd = i + 2;
                break;
            }
        }
        
        if (jpegEnd === -1) {
            console.warn('⚠️ JPEG end marker not found');
            jpegEnd = jpegData.length;
        }
        
        console.log(`✓ JPEG ends at byte ${jpegEnd}`);
        
        // Create: [JPEG (up to FF D9)][ZIP DATA]
        // The ZIP data starts right after JPEG end
        // We need to fix ZIP offsets
        
        const fixedZip = await ZipFixer.fixZipFile(
            jpegData.slice(0, jpegEnd).buffer,
            zipData.buffer
        );
        
        if (!fixedZip) {
            console.warn('⚠️ ZIP fix failed, using direct append');
            const result = new Uint8Array(jpegEnd + zipData.length);
            result.set(jpegData.slice(0, jpegEnd), 0);
            result.set(zipData, jpegEnd);
            return new Blob([result], { type: mimeType });
        }
        
        // Merge JPEG and fixed ZIP
        const result = new Uint8Array(jpegEnd + fixedZip.byteLength);
        result.set(jpegData.slice(0, jpegEnd), 0);
        result.set(new Uint8Array(fixedZip), jpegEnd);
        
        console.log(`✓ Polyglot created: ${result.length} bytes`);
        return new Blob([result], { type: mimeType });
    },

    /**
     * Create PNG+ZIP polyglot
     */
    async createPngZipPolyglot(pngData, zipData, mimeType) {
        console.log('🖼️ Creating PNG+ZIP polyglot...');
        
        // Find PNG IEND chunk
        let pngEnd = -1;
        for (let i = 0; i < pngData.length - 8; i++) {
            if (pngData[i] === 0x49 && pngData[i + 1] === 0x45 &&
                pngData[i + 2] === 0x4E && pngData[i + 3] === 0x44) {
                // IEND found, end is at +8 (4 bytes CRC)
                pngEnd = i + 8;
                break;
            }
        }
        
        if (pngEnd === -1) {
            console.warn('⚠️ PNG IEND not found');
            pngEnd = pngData.length;
        }
        
        console.log(`✓ PNG ends at byte ${pngEnd}`);
        
        // Fix ZIP offsets
        const fixedZip = await ZipFixer.fixZipFile(
            pngData.slice(0, pngEnd).buffer,
            zipData.buffer
        );
        
        if (!fixedZip) {
            const result = new Uint8Array(pngEnd + zipData.length);
            result.set(pngData.slice(0, pngEnd), 0);
            result.set(zipData, pngEnd);
            return new Blob([result], { type: mimeType });
        }
        
        const result = new Uint8Array(pngEnd + fixedZip.byteLength);
        result.set(pngData.slice(0, pngEnd), 0);
        result.set(new Uint8Array(fixedZip), pngEnd);
        
        console.log(`✓ Polyglot created: ${result.length} bytes`);
        return new Blob([result], { type: mimeType });
    },

    /**
     * Fallback: Direct append with offset fixing
     */
    async createAppendPolyglot(imageBuffer, zipBuffer, mimeType) {
        console.log('📦 Creating append-style polyglot...');
        
        const fixedZip = await ZipFixer.fixZipFile(imageBuffer, zipBuffer);
        
        if (!fixedZip) {
            // Last resort: direct concat
            const result = Utils.mergeArrayBuffers(imageBuffer, zipBuffer);
            return new Blob([result], { type: mimeType });
        }
        
        const result = Utils.mergeArrayBuffers(imageBuffer, fixedZip);
        return new Blob([result], { type: mimeType });
    },

    /**
     * Alternative method: Create a zip-with-image
     * Put the image AS A FILE inside a new ZIP, along with original files
     */
    async createZipWithImage(imageFile, zipFile) {
        console.log('🔄 Alternative: Creating ZIP containing image...');
        
        // This would require a full ZIP creation library
        // For now, let's focus on the polyglot method
        
        return null;
    },

    /**
     * Method: Strip ZIP wrapper and embed raw data
     * Extract files from ZIP and create new structure
     */
    async createCustomStructure(imageFile, zipFile) {
        console.log('🛠️ Creating custom structure...');
        
        const imageBuffer = await Utils.readFileAsArrayBuffer(imageFile);
        const zipBuffer = await Utils.readFileAsArrayBuffer(zipFile);
        
        // For maximum compatibility:
        // 1. Keep image data intact at start
        // 2. Append ZIP with ALL offsets fixed
        // 3. Add a custom index at the very end
        
        const imageData = new Uint8Array(imageBuffer);
        const zipData = new Uint8Array(zipBuffer);
        
        // Fix ZIP offsets
        const fixedZip = await ZipFixer.fixZipFile(imageBuffer, zipBuffer);
        
        if (!fixedZip) {
            console.error('❌ Failed to fix ZIP structure');
            return null;
        }
        
        // Create structure: [IMAGE][FIXED_ZIP][INDEX]
        const index = this.createIndex(imageData.length, fixedZip.byteLength);
        
        const totalLength = imageData.length + fixedZip.byteLength + index.length;
        const result = new Uint8Array(totalLength);
        
        result.set(imageData, 0);
        result.set(new Uint8Array(fixedZip), imageData.length);
        result.set(index, imageData.length + fixedZip.byteLength);
        
        console.log(`✓ Custom structure created: ${result.length} bytes`);
        return new Blob([result], { type: imageFile.type });
    },

    /**
     * Create index block
     */
    createIndex(imageSize, zipSize) {
        // Create a 64-byte index
        const index = new Uint8Array(64);
        
        // Signature: "POLYGLOT"
        const sig = new TextEncoder().encode('POLYGLOT');
        index.set(sig, 0);
        
        // Image size (4 bytes, little-endian)
        index[16] = imageSize & 0xFF;
        index[17] = (imageSize >>> 8) & 0xFF;
        index[18] = (imageSize >>> 16) & 0xFF;
        index[19] = (imageSize >>> 24) & 0xFF;
        
        // ZIP size (4 bytes, little-endian)
        index[20] = zipSize & 0xFF;
        index[21] = (zipSize >>> 8) & 0xFF;
        index[22] = (zipSize >>> 16) & 0xFF;
        index[23] = (zipSize >>> 24) & 0xFF;
        
        return index;
    }
};

// Export
window.TruePolyglot = TruePolyglot;

