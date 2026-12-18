const fs = require('fs');
const path = require('path');
const config = require('../config');

const ALLOWED_IMAGE_EXT = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
const ALLOWED_FILE_EXT = ['.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx', '.txt', '.zip', '.mp4'];

/** 确保上传目录存在 */
function ensureUploadDir(subDir = '') {
  const dir = path.join(__dirname, '..', '..', config.upload.dir, subDir);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

/** 根据原始文件名生成安全的存储文件名 */
function safeFileName(originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const stamp = Date.now();
  const random = Math.random().toString(36).slice(2, 8);
  return `${stamp}_${random}${ext}`;
}

/** 校验文件类型与大小 */
function validateUpload(file, allowedExt = [...ALLOWED_IMAGE_EXT, ...ALLOWED_FILE_EXT]) {
  if (!file) return { valid: false, message: '未上传文件' };
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExt.includes(ext)) {
    return { valid: false, message: `不支持的文件类型: ${ext}` };
  }
  if (file.size > config.upload.maxFileSize) {
    return { valid: false, message: '文件大小超出限制（最大 10MB）' };
  }
  return { valid: true };
}

/** 拼接可访问的静态资源 URL */
function toPublicUrl(fileName, subDir = '') {
  const base = `/uploads/${subDir ? `${subDir}/` : ''}`;
  return `${base}${fileName}`;
}

module.exports = {
  ALLOWED_IMAGE_EXT,
  ALLOWED_FILE_EXT,
  ensureUploadDir,
  safeFileName,
  validateUpload,
  toPublicUrl,
};
