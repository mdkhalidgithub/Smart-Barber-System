const express = require('express');
const router = express.Router();
const { getStats, getAllSalons, deleteSalon } = require('../controllers/admin.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('admin'), getStats);
router.get('/salons', protect, authorize('admin'), getAllSalons);
router.delete('/salons/:id', protect, authorize('admin'), deleteSalon);

module.exports = router;
