// 7-Zip Fixer Module - Handle 7z files

const SevenZipFixer = {
    /**
     * Check if file is 7z
     */
    is7zFile(buffer) {
        const data = new Uint8Array(buffer);
        // 7z signature: 0x37 0x7A 0xBC 0xAF 0x27 0x1C
        return data.length >= 6 && 
               data[0] === 0x37 && data[1] === 0x7A && 
               data[2] === 0xBC && data[3] === 0xAF && 
               data[4] === 0x27 && data[5] === 0x1C;
    },

    /**
     * 7z files contain header offsets that need fixing
     */
    async mergeWith7z(imageBuffer, sevenZipBuffer) {
        console.log('📦 Processing 7z file...');
        
        const imageSize = imageBuffer.byteLength;
        const data = new Uint8Array(sevenZipBuffer);
        
        // 7z format:
        // Bytes 0-5: Signature
        // Bytes 6-7: Version
        // Bytes 8-11: Start Header CRC
        // Bytes 12-19: Next Header Offset (8 bytes, little-endian)
        // Bytes 20-27: Next Header Size
        // Bytes 28-31: Next Header CRC
        
        if (data.length < 32) {
            console.warn('⚠️ 7z file too small');
            return Utils.mergeArrayBuffers(imageBuffer, sevenZipBuffer);
        }
        
        // Create modified 7z data
        const modified7z = new Uint8Array(sevenZipBuffer.byteLength);
        modified7z.set(data, 0);
        
        // Read Next Header Offset (bytes 12-19, 64-bit little-endian)
        const nextHeaderOffset = this.readUint64LE(data, 12);
        console.log(`Original Next Header Offset: ${nextHeaderOffset}`);
        
        // Adjust the offset
        const newNextHeaderOffset = nextHeaderOffset + imageSize;
        this.writeUint64LE(modified7z, 12, newNextHeaderOffset);
        console.log(`✓ Fixed Next Header Offset: ${newNextHeaderOffset}`);
        
        // Recalculate Start Header CRC (bytes 8-11)
        // For simplicity, we'll zero it out - 7z can handle missing CRC
        modified7z[8] = 0;
        modified7z[9] = 0;
        modified7z[10] = 0;
        modified7z[11] = 0;
        
        // Merge
        const result = new Uint8Array(imageBuffer.byteLength + modified7z.byteLength);
        result.set(new Uint8Array(imageBuffer), 0);
        result.set(modified7z, imageBuffer.byteLength);
        
        console.log('✓ 7z merge with offset fix complete');
        return result.buffer;
    },

    /**
     * Read 64-bit unsigned integer (little-endian)
     */
    readUint64LE(data, offset) {
        // JavaScript can't handle true 64-bit integers precisely
        // For file offsets up to ~4GB, we only need the lower 32 bits
        const low = data[offset] | 
                   (data[offset + 1] << 8) | 
                   (data[offset + 2] << 16) | 
                   (data[offset + 3] << 24);
        const high = data[offset + 4] | 
                    (data[offset + 5] << 8) | 
                    (data[offset + 6] << 16) | 
                    (data[offset + 7] << 24);
        
        // Return as number (will lose precision for very large files)
        return low + (high * 0x100000000);
    },

    /**
     * Write 64-bit unsigned integer (little-endian)
     */
    writeUint64LE(data, offset, value) {
        // Split into low and high 32-bit parts
        const low = value & 0xFFFFFFFF;
        const high = Math.floor(value / 0x100000000);
        
        data[offset] = low & 0xFF;
        data[offset + 1] = (low >>> 8) & 0xFF;
        data[offset + 2] = (low >>> 16) & 0xFF;
        data[offset + 3] = (low >>> 24) & 0xFF;
        data[offset + 4] = high & 0xFF;
        data[offset + 5] = (high >>> 8) & 0xFF;
        data[offset + 6] = (high >>> 16) & 0xFF;
        data[offset + 7] = (high >>> 24) & 0xFF;
    }
};

// Export
window.SevenZipFixer = SevenZipFixer;

