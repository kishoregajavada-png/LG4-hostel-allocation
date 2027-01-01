const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaintStatus,
  getComplaintUpdates,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.post('/', protect, createComplaint);
router.get('/', protect, getComplaints);
router.get('/:id/updates', protect, getComplaintUpdates);
router.get('/:id', protect, getComplaintById);
router.patch(
  '/:id/status',
  protect,
  authorizeRoles('warden', 'maintenance_staff'),
  updateComplaintStatus
);

module.exports = router;
