const express = require('express');
const router = express.Router();
const { createSalon, getSalons, getSalonById, updateSalon, suggestSalon, addReview } = require('../controllers/salon.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/suggest', suggestSalon);
router.get('/', getSalons);
router.get('/:id', getSalonById);
router.post('/:id/reviews', protect, addReview);
router.post('/', protect, authorize('owner', 'admin'), createSalon);
router.put('/:id', protect, authorize('owner', 'admin'), updateSalon);

module.exports = router;
