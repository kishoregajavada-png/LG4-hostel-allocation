const express = require('express');
const {
  getBlocks,
  getRooms,
  createBlock,
  createRoom,
  updateRoom,
  deleteRoom,
} = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const router = express.Router();

router.get('/blocks', protect, getBlocks);
router.post('/blocks', protect, authorizeRoles('warden'), createBlock);

router.get('/rooms', protect, getRooms);
router.post('/rooms', protect, authorizeRoles('warden'), createRoom);
router.patch('/rooms/:id', protect, authorizeRoles('warden'), updateRoom);
router.delete('/rooms/:id', protect, authorizeRoles('warden'), deleteRoom);

module.exports = router;
