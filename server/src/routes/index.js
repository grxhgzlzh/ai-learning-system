const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const userRoutes = require('./users');
const materialRoutes = require('./materials');
const categoryRoutes = require('./categories');
const tagRoutes = require('./tags');
const noteRoutes = require('./notes');
const collectionRoutes = require('./collections');
const commentRoutes = require('./comments');
const progressRoutes = require('./progress');
const adminRoutes = require('./admin');
const uploadRoutes = require('./upload');

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/materials', materialRoutes);
router.use('/categories', categoryRoutes);
router.use('/tags', tagRoutes);
router.use('/notes', noteRoutes);
router.use('/collections', collectionRoutes);
router.use('/comments', commentRoutes);
router.use('/progress', progressRoutes);
router.use('/admin', adminRoutes);
router.use('/upload', uploadRoutes);

module.exports = router;
