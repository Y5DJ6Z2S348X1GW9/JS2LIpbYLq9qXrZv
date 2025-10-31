// ZIP Fixer Module - Fix ZIP file structure for proper extraction after disguise

const ZipFixer = {
    /**
     * Fix ZIP file by adjusting internal offsets
     * This is THE MOST IMPORTANT function for ensuring ZIP files can be extracted
     */
    async fixZipFile(imageBuffer, zipBuffer) {
        console.log('🔧 Fixing ZIP file structure...');
        
        const imageSize = imageBuffer.byteLength;
        const zipData = new Uint8Array(zipBuffer);
        
        // Find End of Central Directory Record (EOCD)
        const eocdOffset = this.findEOCD(zipData);
        
        if (eocdOffset === -1) {
            console.warn('⚠️ No EOCD found, not a valid ZIP');
            return null;
        }
        
        console.log(`✓ Found EOCD at offset: ${eocdOffset}`);
        
        // Parse EOCD to get Central Directory info
        const eocd = this.parseEOCD(zipData, eocdOffset);
        console.log('✓ Parsed EOCD:', eocd);
        
        // Find and parse Central Directory
        const centralDir = this.parseCentralDirectory(zipData, eocd.cdOffset, eocd.cdSize);
        console.log(`✓ Found ${centralDir.entries.length} entries in Central Directory`);
        
        // Create modified ZIP data
        const modifiedZip = new Uint8Array(zipBuffer.byteLength);
        modifiedZip.set(zipData, 0);
        
        // Fix all offsets in Central Directory entries
        let cdOffset = eocd.cdOffset;
        for (const entry of centralDir.entries) {
            // Each file entry in CD has an offset to local header at position 42
            const offsetPos = cdOffset + 42;
            const currentOffset = this.readUint32LE(modifiedZip, offsetPos);
            const newOffset = currentOffset + imageSize;
            
            this.writeUint32LE(modifiedZip, offsetPos, newOffset);
            console.log(`  Fixed entry offset: ${currentOffset} → ${newOffset}`);
            
            cdOffset += 46 + entry.fileNameLength + entry.extraLength + entry.commentLength;
        }
        
        // Fix Central Directory offset in EOCD (at position 16 from EOCD start)
        const eocdCdOffsetPos = eocdOffset + 16;
        const newCdOffset = eocd.cdOffset + imageSize;
        this.writeUint32LE(modifiedZip, eocdCdOffsetPos, newCdOffset);
        console.log(`✓ Fixed EOCD CD offset: ${eocd.cdOffset} → ${newCdOffset}`);
        
        return modifiedZip.buffer;
    },

    /**
     * Find End of Central Directory Record
     * EOCD signature: 0x06054b50
     */
    findEOCD(data) {
        // Search from end of file backwards
        for (let i = data.length - 22; i >= 0; i--) {
            if (data[i] === 0x50 && data[i + 1] === 0x4b && 
                data[i + 2] === 0x05 && data[i + 3] === 0x06) {
                return i;
            }
        }
        return -1;
    },

    /**
     * Parse EOCD structure
     */
    parseEOCD(data, offset) {
        return {
            signature: this.readUint32LE(data, offset),
            diskNumber: this.readUint16LE(data, offset + 4),
            cdDiskNumber: this.readUint16LE(data, offset + 6),
            cdEntriesOnDisk: this.readUint16LE(data, offset + 8),
            cdEntriesTotal: this.readUint16LE(data, offset + 10),
            cdSize: this.readUint32LE(data, offset + 12),
            cdOffset: this.readUint32LE(data, offset + 16),
            commentLength: this.readUint16LE(data, offset + 20)
        };
    },

    /**
     * Parse Central Directory
     */
    parseCentralDirectory(data, offset, size) {
        const entries = [];
        let pos = offset;
        const endPos = offset + size;
        
        while (pos < endPos) {
            // Check for Central Directory File Header signature: 0x02014b50
            if (data[pos] !== 0x50 || data[pos + 1] !== 0x4b || 
                data[pos + 2] !== 0x01 || data[pos + 3] !== 0x02) {
                break;
            }
            
            const fileNameLength = this.readUint16LE(data, pos + 28);
            const extraLength = this.readUint16LE(data, pos + 30);
            const commentLength = this.readUint16LE(data, pos + 32);
            
            entries.push({
                offset: pos,
                fileNameLength,
                extraLength,
                commentLength,
                localHeaderOffset: this.readUint32LE(data, pos + 42)
            });
            
            pos += 46 + fileNameLength + extraLength + commentLength;
        }
        
        return { entries };
    },

    /**
     * Read 32-bit unsigned integer (little-endian)
     */
    readUint32LE(data, offset) {
        return data[offset] | 
               (data[offset + 1] << 8) | 
               (data[offset + 2] << 16) | 
               (data[offset + 3] << 24);
    },

    /**
     * Read 16-bit unsigned integer (little-endian)
     */
    readUint16LE(data, offset) {
        return data[offset] | (data[offset + 1] << 8);
    },

    /**
     * Write 32-bit unsigned integer (little-endian)
     */
    writeUint32LE(data, offset, value) {
        data[offset] = value & 0xFF;
        data[offset + 1] = (value >>> 8) & 0xFF;
        data[offset + 2] = (value >>> 16) & 0xFF;
        data[offset + 3] = (value >>> 24) & 0xFF;
    },

    /**
     * Check if file is ZIP
     */
    isZipFile(buffer) {
        const data = new Uint8Array(buffer);
        // Check for ZIP local file header signature: 0x04034b50
        return data.length >= 4 && 
               data[0] === 0x50 && data[1] === 0x4b && 
               data[2] === 0x03 && data[3] === 0x04;
    },

    /**
     * Merge with ZIP fixing
     */
    async mergeWithZipFix(imageBuffer, targetBuffer) {
        console.log('🔧 Starting ZIP-aware merge...');
        
        // Check if target is ZIP
        if (this.isZipFile(targetBuffer)) {
            console.log('✓ Target is ZIP file, applying fixes...');
            
            // Fix the ZIP structure
            const fixedZip = await this.fixZipFile(imageBuffer, targetBuffer);
            
            if (fixedZip) {
                // Merge fixed ZIP with image
                const result = new Uint8Array(imageBuffer.byteLength + fixedZip.byteLength);
                result.set(new Uint8Array(imageBuffer), 0);
                result.set(new Uint8Array(fixedZip), imageBuffer.byteLength);
                
                console.log('✓ ZIP fix successful!');
                return result.buffer;
            } else {
                console.warn('⚠️ ZIP fix failed, using fallback...');
            }
        }
        
        // Fallback: direct concatenation for non-ZIP files
        console.log('Using direct concatenation (non-ZIP or fix failed)');
        return Utils.mergeArrayBuffers(imageBuffer, targetBuffer);
    }
};

// Export
window.ZipFixer = ZipFixer;

