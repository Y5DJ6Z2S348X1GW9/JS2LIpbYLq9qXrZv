// 文件验证模块

// 支持的压缩包格式
const ARCHIVE_FORMATS = [
    'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz', 'lz', 'lzma',
    'cab', 'iso', 'ar', 'deb', 'rpm', 'dmg', 'pkg', 'sit', 'sitx',
    'ace', 'arc', 'alz', 'apk', 'arj', 'b1', 'ba', 'bh', 'cab',
    'car', 'cpio', 'dar', 'dd', 'dgc', 'dmg', 'ear', 'gca', 'ha',
    'hki', 'ice', 'kgb', 'lzh', 'lha', 'lzx', 'pak', 'partimg',
    'pea', 'pim', 'pit', 'qda', 'rar', 'rk', 's7z', 'sfx', 'shar',
    'sit', 'sitx', 'sqx', 'tar', 'taz', 'tbz2', 'tgz', 'tlz',
    'tz', 'uc2', 'uha', 'wim', 'xar', 'xp3', 'xz', 'z', 'zipx',
    'zoo', 'zpaq', 'zz', '001', '002', '003', '004', '005', '006',
    '007', '008', '009', '010', 'z01', 'z02', 'z03', 'z04', 'z05',
    'z06', 'z07', 'z08', 'z09', 'z10', 'r00', 'r01', 'r02', 'r03',
    'r04', 'r05', 'r06', 'r07', 'r08', 'r09', 'r10', 'r11', 'r12',
    'r13', 'r14', 'r15', 'r16', 'r17', 'r18', 'r19', 'r20', 'r21',
    'r22', 'r23', 'r24', 'r25', 'r26', 'r27', 'r28', 'r29', 'r30',
    's00', 's01', 's02', 's03', 's04', 's05', 's06', 's07', 's08',
    's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17',
    's18', 's19', 's20', 's21', 's22', 's23', 's24', 's25', 's26',
    's27', 's28', 's29', 's30'
];

// 支持的视频格式
const VIDEO_FORMATS = [
    'mp4', 'avi', 'mkv', 'mov', 'wmv', 'flv', 'webm', 'm4v', '3gp',
    '3g2', 'mpeg', 'mpg', 'm2v', 'ogv', 'rm', 'rmvb', 'asf', 'divx',
    'vob', 'ts', 'mts', 'm2ts', 'f4v', 'amv', 'mxf', 'roq', 'nsv',
    'flv', 'f4v', 'f4p', 'f4a', 'f4b', 'swf', 'vpy', 'h264', 'h265',
    'hevc', 'av1', 'vp8', 'vp9', 'theora', 'xvid', 'divx', 'h263',
    'mjpeg', 'mpeg1', 'mpeg2', 'mpeg4', 'vc1', 'wmv1', 'wmv2', 'wmv3',
    'rv10', 'rv20', 'rv30', 'rv40', 'vp3', 'vp5', 'vp6', 'vp6f',
    'vp7', 'vp8', 'vp9', 'av1', 'h261', 'h262', 'h263', 'h264',
    'h265', 'hevc', 'av1', 'mjpeg', 'mjpg', 'mjpa', 'mjpb', 'mjp2',
    'mjpc', 'mjpf', 'mjpg', 'mjph', 'mjpl', 'mjpm', 'mjpx', 'mjpy',
    'mjpz', 'mjpq', 'mjpr', 'mjps', 'mjpt', 'mjpu', 'mjpv', 'mjpw',
    'mjpx', 'mjpy', 'mjpz', 'mpeg1video', 'mpeg2video', 'mpeg4',
    'msmpeg4v1', 'msmpeg4v2', 'msmpeg4v3', 'wmv1', 'wmv2', 'wmv3',
    'huffyuv', 'ffv1', 'ffvhuff', 'theora', 'vpx', 'libvpx', 'libvpx-vp9',
    'libx264', 'libx265', 'libvpx', 'libtheora', 'libvorbis', 'libopus',
    'aac', 'ac3', 'eac3', 'dts', 'dts-hd', 'truehd', 'mlp', 'mp2',
    'mp3', 'wma', 'vorbis', 'opus', 'flac', 'alac', 'ape', 'tak',
    'tta', 'wavpack', 'speex', 'amr', 'amr-nb', 'amr-wb', 'gsm',
    'qcelp', 'evrc', 'smv', 'g729', 'ilbc', 'siren', 'adpcm',
    'pcm', 'pcm_s16le', 'pcm_s24le', 'pcm_s32le', 'pcm_f32le',
    'pcm_f64le', 'pcm_u8', 'pcm_s8', 'pcm_mulaw', 'pcm_alaw',
    'pcm_dvd', 'pcm_bluray', 'adpcm_ima_qt', 'adpcm_ima_wav',
    'adpcm_ima_dk3', 'adpcm_ima_dk4', 'adpcm_ima_ws', 'adpcm_ima_smjpeg',
    'adpcm_ms', 'adpcm_4xm', 'adpcm_xa', 'adpcm_adx', 'adpcm_ea',
    'adpcm_g726', 'adpcm_ct', 'adpcm_swf', 'adpcm_yamaha', 'adpcm_sbpro_2',
    'adpcm_sbpro_3', 'adpcm_sbpro_4', 'adpcm_thp', 'adpcm_ima_amv',
    'adpcm_ea_r1', 'adpcm_ea_r2', 'adpcm_ea_r3', 'adpcm_ea_xas',
    'adpcm_ea_maxis_xa', 'adpcm_ima_oki', 'adpcm_ima_apc', 'adpcm_ima_dat4',
    'adpcm_mtaf', 'adpcm_agm', 'adpcm_argo', 'adpcm_ima_cunning', 'adpcm_ima_qt',
    'adpcm_ima_ssi', 'adpcm_ima_wav', 'adpcm_ima_dk3', 'adpcm_ima_dk4',
    'adpcm_ima_ws', 'adpcm_ima_smjpeg', 'adpcm_ms', 'adpcm_4xm', 'adpcm_xa',
    'adpcm_adx', 'adpcm_ea', 'adpcm_g726', 'adpcm_ct', 'adpcm_swf',
    'adpcm_yamaha', 'adpcm_sbpro_2', 'adpcm_sbpro_3', 'adpcm_sbpro_4',
    'adpcm_thp', 'adpcm_ima_amv', 'adpcm_ea_r1', 'adpcm_ea_r2', 'adpcm_ea_r3',
    'adpcm_ea_xas', 'adpcm_ea_maxis_xa', 'adpcm_ima_oki', 'adpcm_ima_apc',
    'adpcm_ima_dat4', 'adpcm_mtaf', 'adpcm_agm', 'adpcm_argo', 'adpcm_ima_cunning'
];

// 支持的图片格式
const IMAGE_FORMATS = [
    'jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'ico', 'svg', 'tiff',
    'tif', 'heic', 'heif', 'avif', 'raw', 'cr2', 'nef', 'orf', 'sr2',
    'psd', 'ai', 'eps', 'pdf', 'dng', 'raf', 'arw', 'rw2', 'rwl', 'srw',
    'x3f', 'pef', 'mrw', 'mef', 'mos', 'kdc', 'dcr', 'erf', 'fff', '3fr',
    'bay', 'cap', 'iiq', 'mdc', 'mef', 'mrw', 'nef', 'nrw', 'orf', 'pef',
    'raf', 'raw', 'rw2', 'rwl', 'rwz', 'sr2', 'srf', 'srw', 'x3f', 'arw',
    'cr2', 'crw', 'dng', 'erf', 'fff', 'iiq', 'k25', 'kdc', 'mdc', 'mos',
    'mrw', 'nef', 'nrw', 'orf', 'pef', 'raf', 'raw', 'rw2', 'rwl', 'rwz',
    'sr2', 'srf', 'srw', 'x3f', '3fr', 'ari', 'arw', 'bay', 'cap', 'cr2',
    'crw', 'cs1', 'dc2', 'dcr', 'dng', 'erf', 'fff', 'iiq', 'k25', 'kdc',
    'mdc', 'mef', 'mos', 'mrw', 'nef', 'nrw', 'orf', 'pef', 'ptx', 'pxn',
    'raf', 'raw', 'rw2', 'rwl', 'rwz', 'sr2', 'srf', 'srw', '3fr', 'ari',
    'arw', 'bay', 'cap', 'cr2', 'crw', 'cs1', 'dc2', 'dcr', 'dng', 'erf',
    'fff', 'iiq', 'k25', 'kdc', 'mdc', 'mef', 'mos', 'mrw', 'nef', 'nrw',
    'orf', 'pef', 'ptx', 'pxn', 'raf', 'raw', 'rw2', 'rwl', 'rwz', 'sr2',
    'srf', 'srw', 'x3f'
];

/**
 * 检查文件是否为压缩包
 * @param {File} file - 文件对象
 * @returns {boolean}
 */
function isArchiveFile(file) {
    const ext = window.utils.getFileExtension(file.name);
    return ARCHIVE_FORMATS.includes(ext);
}

/**
 * 检查文件是否为视频
 * @param {File} file - 文件对象
 * @returns {boolean}
 */
function isVideoFile(file) {
    const ext = window.utils.getFileExtension(file.name);
    return VIDEO_FORMATS.includes(ext);
}

/**
 * 检查文件是否为图片
 * @param {File} file - 文件对象
 * @returns {boolean}
 */
function isImageFile(file) {
    const ext = window.utils.getFileExtension(file.name);
    return IMAGE_FORMATS.includes(ext) || file.type.startsWith('image/');
}

/**
 * 验证文件是否可以被伪装
 * @param {File} file - 文件对象
 * @returns {Object} {valid: boolean, message: string}
 */
function validateFileForDisguise(file) {
    if (!file) {
        return { valid: false, message: '请选择文件' };
    }
    
    if (isArchiveFile(file) || isVideoFile(file)) {
        return { valid: true, message: '' };
    }
    
    return { 
        valid: false, 
        message: '只支持压缩包和视频文件，请选择正确的文件格式' 
    };
}

/**
 * 验证图片文件
 * @param {File} file - 文件对象
 * @returns {Object} {valid: boolean, message: string}
 */
function validateImageFile(file) {
    if (!file) {
        return { valid: false, message: '请选择图片文件' };
    }
    
    if (isImageFile(file)) {
        return { valid: true, message: '' };
    }
    
    return { 
        valid: false, 
        message: '请选择有效的图片文件（JPG、PNG、GIF、WEBP等）' 
    };
}

// 导出到全局
window.fileValidation = {
    isArchiveFile,
    isVideoFile,
    isImageFile,
    validateFileForDisguise,
    validateImageFile,
    ARCHIVE_FORMATS,
    VIDEO_FORMATS,
    IMAGE_FORMATS
};

