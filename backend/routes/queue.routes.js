const express = require('express');
const router = express.Router();
const { joinQueue, updateCustomerStatus, getQueue } = require('../controllers/queue.controller');
const { protect, authorize } = require('../middleware/auth');

router.get('/:salonId', getQueue);
router.post('/join', protect, joinQueue);
router.put('/status', protect, authorize('owner', 'admin'), updateCustomerStatus);

module.exports = router;
