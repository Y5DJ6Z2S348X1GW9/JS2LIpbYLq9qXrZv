// RAR Fixer Module - Handle RAR files specially

const RarFixer = {
    /**
     * Check if file is RAR
     */
    isRarFile(buffer) {
        const data = new Uint8Array(buffer);
        // RAR 1.5-4.x: 0x52 0x61 0x72 0x21 0x1A 0x07
        if (data.length >= 7 && 
            data[0] === 0x52 && data[1] === 0x61 && data[2] === 0x72 && data[3] === 0x21 &&
            data[4] === 0x1A && data[5] === 0x07) {
            return 'RAR4';
        }
        
        // RAR 5.0+: 0x52 0x61 0x72 0x21 0x1A 0x07 0x01 0x00
        if (data.length >= 8 && 
            data[0] === 0x52 && data[1] === 0x61 && data[2] === 0x72 && data[3] === 0x21 &&
            data[4] === 0x1A && data[5] === 0x07 && data[6] === 0x01 && data[7] === 0x00) {
            return 'RAR5';
        }
        
        return false;
    },

    /**
     * RAR files can usually be directly concatenated
     * RAR is more forgiving than ZIP about extra data at the beginning
     */
    async mergeWithRar(imageBuffer, rarBuffer) {
        console.log('📦 Processing RAR file...');
        
        const rarType = this.isRarFile(rarBuffer);
        console.log(`✓ RAR type: ${rarType}`);
        
        // RAR files are designed to be self-contained
        // They scan for their signature, so prepending data usually works
        const result = new Uint8Array(imageBuffer.byteLength + rarBuffer.byteLength);
        result.set(new Uint8Array(imageBuffer), 0);
        result.set(new Uint8Array(rarBuffer), imageBuffer.byteLength);
        
        console.log('✓ RAR merge complete (direct concatenation)');
        return result.buffer;
    }
};

// Export
window.RarFixer = RarFixer;

