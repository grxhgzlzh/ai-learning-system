const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config');
const { authenticate } = require('../middleware/auth');
const { success } = require('../utils/response');
const {
  ensureUploadDir,
  safeFileName,
  validateUpload,
  toPublicUrl,
  ALLOWED_IMAGE_EXT,
  ALLOWED_FILE_EXT,
} = require('../utils/file');
const logger = require('../utils/logger');

const UPLOAD_ROOT = path.join(__dirname, '..', '..', config.upload.dir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const subDir = req.routeType === 'image' ? 'images' : 'files';
    const dir = ensureUploadDir(subDir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, safeFileName(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: config.upload.maxFileSize },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = req.routeType === 'image' ? ALLOWED_IMAGE_EXT : ALLOWED_FILE_EXT;
    if (!allowed.includes(ext)) {
      return cb(new Error(`不支持的文件类型: ${ext}`));
    }
    cb(null, true);
  },
});

// 上传图片（封面、头像等）
router.post('/image', authenticate, (req, res, next) => {
  req.routeType = 'image';
  upload.single('file')(req, res, (err) => {
    if (err) {
      logger.error(`图片上传失败: ${err.message}`);
      return res.status(400).json({ code: 40001, message: err.message, timestamp: Date.now() });
    }
    if (!req.file) {
      return res.status(400).json({ code: 40001, message: '未上传图片', timestamp: Date.now() });
    }
    const subDir = 'images';
    success(res, {
      url: toPublicUrl(req.file.filename, subDir),
      originalName: req.file.originalname,
      size: req.file.size,
    }, '上传成功');
  });
});

// 上传资料文件（文档、视频、压缩包等）
router.post('/file', authenticate, (req, res, next) => {
  req.routeType = 'file';
  upload.single('file')(req, res, (err) => {
    if (err) {
      logger.error(`文件上传失败: ${err.message}`);
      return res.status(400).json({ code: 40001, message: err.message, timestamp: Date.now() });
    }
    if (!req.file) {
      return res.status(400).json({ code: 40001, message: '未上传文件', timestamp: Date.now() });
    }
    const subDir = 'files';
    success(res, {
      url: toPublicUrl(req.file.filename, subDir),
      originalName: req.file.originalname,
      size: req.file.size,
    }, '上传成功');
  });
});

module.exports = router;
