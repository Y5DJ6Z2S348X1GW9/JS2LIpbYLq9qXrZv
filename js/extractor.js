// Extractor Module - Extract hidden files from polyglot files

const Extractor = {
    /**
     * Extract ZIP from polyglot file
     * Finds the ZIP data and creates a pure ZIP file
     */
    async extractZipFromPolyglot(polyglotFile) {
        console.log('🔍 Extracting ZIP from polyglot...');
        
        const buffer = await Utils.readFileAsArrayBuffer(polyglotFile);
        const data = new Uint8Array(buffer);
        
        // Method 1: Find ZIP signature (PK\x03\x04)
        const zipOffset = this.findZipSignature(data);
        
        if (zipOffset > 0) {
            console.log(`✓ Found ZIP at offset ${zipOffset}`);
            
            // Extract from ZIP start to end
            const zipData = data.slice(zipOffset);
            
            // Verify it's a valid ZIP
            if (this.isValidZip(zipData)) {
                console.log('✓ Extracted ZIP is valid');
                return new Blob([zipData], { type: 'application/zip' });
            }
        }
        
        // Method 2: Try to find image end and extract after it
        const imageEnd = this.findImageEnd(data);
        if (imageEnd > 0 && imageEnd < data.length) {
            console.log(`✓ Found image end at ${imageEnd}`);
            const extracted = data.slice(imageEnd);
            if (this.isValidZip(extracted)) {
                return new Blob([extracted], { type: 'application/zip' });
            }
        }
        
        console.error('❌ Could not extract valid ZIP');
        return null;
    },

    /**
     * Find ZIP local file header signature
     */
    findZipSignature(data) {
        // Look for PK\x03\x04 (0x50 0x4b 0x03 0x04)
        for (let i = 0; i < data.length - 4; i++) {
            if (data[i] === 0x50 && data[i + 1] === 0x4b &&
                data[i + 2] === 0x03 && data[i + 3] === 0x04) {
                return i;
            }
        }
        return -1;
    },

    /**
     * Find where image data ends
     */
    findImageEnd(data) {
        // JPEG end: FF D9
        for (let i = 0; i < data.length - 2; i++) {
            if (data[i] === 0xFF && data[i + 1] === 0xD9) {
                return i + 2;
            }
        }
        
        // PNG IEND
        for (let i = 0; i < data.length - 8; i++) {
            if (data[i] === 0x49 && data[i + 1] === 0x45 &&
                data[i + 2] === 0x4E && data[i + 3] === 0x44) {
                return i + 8;
            }
        }
        
        return -1;
    },

    /**
     * Check if data is a valid ZIP
     */
    isValidZip(data) {
        if (data.length < 22) return false;
        
        // Check for local file header
        if (data[0] !== 0x50 || data[1] !== 0x4b ||
            data[2] !== 0x03 || data[3] !== 0x04) {
            return false;
        }
        
        // Try to find EOCD
        for (let i = data.length - 22; i >= 0; i--) {
            if (data[i] === 0x50 && data[i + 1] === 0x4b &&
                data[i + 2] === 0x05 && data[i + 3] === 0x06) {
                return true;
            }
        }
        
        return false;
    },

    /**
     * Auto-extract and download
     */
    async autoExtractAndDownload(polyglotFile, originalName) {
        const zipBlob = await this.extractZipFromPolyglot(polyglotFile);
        
        if (zipBlob) {
            // Generate filename
            const baseName = Utils.getFilenameWithoutExtension(originalName);
            const filename = `${baseName}_extracted.zip`;
            
            // Download
            Utils.downloadFile(zipBlob, filename);
            
            return {
                success: true,
                filename,
                size: zipBlob.size
            };
        }
        
        return {
            success: false,
            error: 'Could not extract ZIP from file'
        };
    }
};

// Export
window.Extractor = Extractor;

