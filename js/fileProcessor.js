// 文件处理模块

/**
 * 处理文件伪装的核心函数
 * 将图片文件和目标文件（压缩包/视频）合并成一个文件
 * 生成的文件可以正常显示为图片，改回后缀名后可以正常使用原始文件
 * 
 * 实现原理：
 * 1. 将图片数据放在文件前面，确保图片可以正常显示
 * 2. 将目标文件数据放在图片数据后面
 * 3. 对于ZIP等格式，文件末尾有目录结构，解压软件可以从末尾读取
 * 4. 对于MP4等格式，Moov atom可能在文件末尾，播放器可以定位
 * 5. 这种方法保证了图片正常显示和文件正常使用
 * 
 * @param {File} imageFile - 图片文件
 * @param {File} targetFile - 目标文件（压缩包或视频）
 * @param {Function} onProgress - 进度回调函数 (progress: number) => void
 * @returns {Promise<Blob>} 伪装后的文件Blob
 */
async function disguiseFile(imageFile, targetFile, onProgress) {
    try {
        // 读取图片文件
        onProgress && onProgress(10);
        const imageBuffer = await window.utils.readFileAsArrayBuffer(imageFile);
        
        // 读取目标文件
        onProgress && onProgress(30);
        const targetBuffer = await window.utils.readFileAsArrayBuffer(targetFile);
        
        // 确保图片格式兼容性 - 如果图片不是JPG，尝试转换或使用JPG作为默认
        let finalImageBuffer = imageBuffer;
        let imageType = imageFile.type || 'image/jpeg';
        
        // 对于PNG等其他格式，我们保持原样，但优先使用JPG以保证最大兼容性
        // 这里我们直接使用原始图片数据，因为现代浏览器和图片查看器都支持
        onProgress && onProgress(50);
        
        // 创建合并后的ArrayBuffer
        // 结构: [图片数据][目标文件数据]
        const totalLength = imageBuffer.byteLength + targetBuffer.byteLength;
        const mergedBuffer = new ArrayBuffer(totalLength);
        const mergedView = new Uint8Array(mergedBuffer);
        
        // 复制图片数据到前面 - 这是关键，图片必须在前面才能正常显示
        onProgress && onProgress(60);
        const imageView = new Uint8Array(imageBuffer);
        mergedView.set(imageView, 0);
        
        // 复制目标文件数据到后面 - 压缩包/视频数据放在后面
        // 这样改回后缀名后，文件可以从正确位置开始读取
        onProgress && onProgress(80);
        const targetView = new Uint8Array(targetBuffer);
        mergedView.set(targetView, imageBuffer.byteLength);
        
        // 创建Blob，使用图片的MIME类型，这样文件会被识别为图片
        onProgress && onProgress(90);
        // 确保使用图片的MIME类型，优先使用JPG以保证兼容性
        if (!imageType || imageType === 'application/octet-stream') {
            imageType = 'image/jpeg';
        }
        const disguisedBlob = new Blob([mergedBuffer], { type: imageType });
        
        onProgress && onProgress(100);
        return disguisedBlob;
    } catch (error) {
        console.error('文件伪装处理失败:', error);
        throw new Error('文件伪装处理失败: ' + error.message);
    }
}

/**
 * 批量处理文件伪装
 * @param {Array<File>} files - 要处理的文件列表
 * @param {File} imageFile - 伪装图片
 * @param {Function} onProgress - 进度回调 (current: number, total: number, progress: number) => void
 * @returns {Promise<Array<{file: File, blob: Blob, filename: string}>>}
 */
async function batchDisguiseFiles(files, imageFile, onProgress) {
    const results = [];
    const total = files.length;
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileProgress = (progress) => {
            const overallProgress = ((i / total) * 100) + (progress / total);
            onProgress && onProgress(i + 1, total, overallProgress);
        };
        
        try {
            const blob = await disguiseFile(imageFile, file, fileProgress);
            const originalExt = window.utils.getFileExtension(file.name);
            const imageExt = window.utils.getFileExtension(imageFile.name) || 'jpg';
            const newFilename = `${window.utils.getFileNameWithoutExtension(file.name)}_disguised.${imageExt}`;
            
            results.push({
                file: file,
                blob: blob,
                filename: newFilename,
                originalFilename: file.name,
                originalExtension: originalExt
            });
        } catch (error) {
            console.error(`处理文件 ${file.name} 失败:`, error);
            throw error;
        }
    }
    
    return results;
}

/**
 * 验证伪装后的文件
 * 检查文件是否可以被正确识别为图片
 * @param {Blob} blob - 伪装后的文件Blob
 * @returns {Promise<boolean>}
 */
async function validateDisguisedFile(blob) {
    return new Promise((resolve) => {
        const img = new Image();
        const url = URL.createObjectURL(blob);
        
        const timeout = setTimeout(() => {
            URL.revokeObjectURL(url);
            resolve(false);
        }, 5000);
        
        img.onload = () => {
            clearTimeout(timeout);
            URL.revokeObjectURL(url);
            resolve(true);
        };
        
        img.onerror = () => {
            clearTimeout(timeout);
            URL.revokeObjectURL(url);
            resolve(false);
        };
        
        img.src = url;
    });
}

/**
 * 获取文件信息用于验证
 * @param {Blob} blob - 文件Blob
 * @returns {Promise<Object>} 文件信息
 */
async function getFileInfo(blob) {
    const buffer = await blob.arrayBuffer();
    const view = new Uint8Array(buffer);
    
    // 检查前几个字节，判断是否为有效的图片格式
    const isJPEG = view[0] === 0xFF && view[1] === 0xD8 && view[2] === 0xFF;
    const isPNG = view[0] === 0x89 && view[1] === 0x50 && view[2] === 0x4E && view[3] === 0x47;
    const isGIF = view[0] === 0x47 && view[1] === 0x49 && view[2] === 0x46;
    const isWEBP = view[8] === 0x57 && view[9] === 0x45 && view[10] === 0x42 && view[11] === 0x50;
    
    return {
        size: blob.size,
        isValidImage: isJPEG || isPNG || isGIF || isWEBP,
        format: isJPEG ? 'JPEG' : isPNG ? 'PNG' : isGIF ? 'GIF' : isWEBP ? 'WEBP' : 'UNKNOWN'
    };
}

// 导出到全局
window.fileProcessor = {
    disguiseFile,
    batchDisguiseFiles,
    validateDisguisedFile,
    getFileInfo
};

