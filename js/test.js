// Test Suite for File Disguiser - Run in browser console

const TestSuite = {
    results: [],

    /**
     * Run all tests
     */
    async runAll() {
        console.log('🧪 Starting File Disguiser Test Suite...\n');
        
        await this.testUtils();
        await this.testFileValidation();
        await this.testFileProcessor();
        await this.testPerformance();
        
        this.printResults();
    },

    /**
     * Test utility functions
     */
    async testUtils() {
        console.log('Testing Utils module...');
        
        // Test formatFileSize
        this.assert(
            Utils.formatFileSize(1024) === '1 KB',
            'Format file size (KB)'
        );
        
        this.assert(
            Utils.formatFileSize(1048576) === '1 MB',
            'Format file size (MB)'
        );
        
        // Test getFileExtension
        this.assert(
            Utils.getFileExtension('test.jpg') === 'jpg',
            'Get file extension'
        );
        
        // Test generateRandomId
        const id1 = Utils.generateRandomId(16);
        const id2 = Utils.generateRandomId(16);
        this.assert(
            id1.length === 16 && id1 !== id2,
            'Generate unique random ID'
        );
        
        // Test mergeArrayBuffers
        const buf1 = new Uint8Array([1, 2, 3]).buffer;
        const buf2 = new Uint8Array([4, 5, 6]).buffer;
        const merged = Utils.mergeArrayBuffers(buf1, buf2);
        const mergedArray = new Uint8Array(merged);
        this.assert(
            mergedArray.length === 6 && 
            mergedArray[0] === 1 && 
            mergedArray[5] === 6,
            'Merge array buffers'
        );
    },

    /**
     * Test file validation
     */
    async testFileValidation() {
        console.log('Testing FileValidation module...');
        
        // Create test file objects
        const createTestFile = (name, size, type) => {
            return new File(
                [new ArrayBuffer(size)],
                name,
                { type }
            );
        };
        
        // Test image validation
        const imageFile = createTestFile('test.jpg', 1024 * 1024, 'image/jpeg');
        const imageValidation = FileValidation.validateImageFile(imageFile);
        this.assert(
            imageValidation.valid === true,
            'Validate valid image file'
        );
        
        // Test target file validation
        const zipFile = createTestFile('test.zip', 1024 * 1024, 'application/zip');
        const targetValidation = FileValidation.validateTargetFile(zipFile);
        this.assert(
            targetValidation.valid === true,
            'Validate valid target file'
        );
        
        // Test file type detection
        const isArchive = Utils.isArchiveFile(zipFile);
        this.assert(
            isArchive === true,
            'Detect archive file'
        );
    },

    /**
     * Test file processor
     */
    async testFileProcessor() {
        console.log('Testing FileProcessor module...');
        
        // Create test files
        const imageData = new Uint8Array([0xFF, 0xD8, 0xFF, 0xE0]); // JPEG signature
        const targetData = new Uint8Array([0x50, 0x4B, 0x03, 0x04]); // ZIP signature
        
        const imageFile = new File([imageData], 'test.jpg', { type: 'image/jpeg' });
        const targetFile = new File([targetData], 'test.zip', { type: 'application/zip' });
        
        // Test file disguising
        try {
            const result = await FileProcessor.disguiseFile(imageFile, targetFile);
            this.assert(
                result.success === true,
                'Disguise file successfully'
            );
            
            this.assert(
                result.totalSize === imageData.length + targetData.length,
                'Verify merged file size'
            );
            
            this.assert(
                result.filename.includes('disguised'),
                'Generate disguised filename'
            );
        } catch (error) {
            this.assert(false, 'Disguise file: ' + error.message);
        }
        
        // Test MIME type detection
        const mimeType = FileProcessor.getMimeTypeFromExtension('png');
        this.assert(
            mimeType === 'image/png',
            'Get MIME type from extension'
        );
    },

    /**
     * Test performance features
     */
    async testPerformance() {
        console.log('Testing Performance features...');
        
        // Test browser capability detection
        const capabilities = PerformanceOptimizer.capabilities;
        this.assert(
            typeof capabilities === 'object',
            'Detect browser capabilities'
        );
        
        this.assert(
            capabilities.workers !== undefined,
            'Check Web Workers support'
        );
        
        // Test chunk size estimation
        const chunkSize = PerformanceOptimizer.estimateChunkSize(100 * 1024 * 1024);
        this.assert(
            chunkSize > 0 && chunkSize <= 50 * 1024 * 1024,
            'Estimate optimal chunk size'
        );
    },

    /**
     * Assert test result
     * @param {boolean} condition - Test condition
     * @param {string} message - Test message
     */
    assert(condition, message) {
        const result = {
            message,
            passed: condition,
            timestamp: new Date()
        };
        
        this.results.push(result);
        
        if (condition) {
            console.log(`✅ PASS: ${message}`);
        } else {
            console.error(`❌ FAIL: ${message}`);
        }
    },

    /**
     * Print test results summary
     */
    printResults() {
        console.log('\n' + '='.repeat(50));
        console.log('Test Results Summary');
        console.log('='.repeat(50));
        
        const passed = this.results.filter(r => r.passed).length;
        const failed = this.results.filter(r => !r.passed).length;
        const total = this.results.length;
        const percentage = ((passed / total) * 100).toFixed(2);
        
        console.log(`Total Tests: ${total}`);
        console.log(`✅ Passed: ${passed}`);
        console.log(`❌ Failed: ${failed}`);
        console.log(`Success Rate: ${percentage}%`);
        
        if (failed === 0) {
            console.log('\n🎉 All tests passed!');
        } else {
            console.log('\n⚠️  Some tests failed. Please review.');
        }
        
        console.log('='.repeat(50) + '\n');
    },

    /**
     * Test specific feature manually
     * @param {string} feature - Feature name
     */
    testFeature(feature) {
        const tests = {
            utils: () => this.testUtils(),
            validation: () => this.testFileValidation(),
            processor: () => this.testFileProcessor(),
            performance: () => this.testPerformance()
        };

        if (tests[feature]) {
            console.log(`Testing ${feature}...`);
            tests[feature]();
        } else {
            console.error(`Unknown feature: ${feature}`);
            console.log('Available features:', Object.keys(tests).join(', '));
        }
    }
};

// Export for console use
window.TestSuite = TestSuite;

console.log('Test Suite loaded. Run TestSuite.runAll() to start testing.');
console.log('Or test specific features with TestSuite.testFeature("utils")');

