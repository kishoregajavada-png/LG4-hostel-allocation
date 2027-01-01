const fs = require('fs');
const path = require('path');
const express = require('express');
const multer = require('multer');
const {
  getAllocations,
  getMyAllocation,
  savePreferences,
  allocateRoom,
  vacateRoom,
  importCsv,
} = require('../controllers/allocationController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const isCsvExt = path.extname(file.originalname || '').toLowerCase() === '.csv';
    if (!isCsvExt) {
      const err = new Error('Only .csv files are allowed');
      err.statusCode = 400;
      return cb(err, false);
    }
    cb(null, true);
  },
});

const router = express.Router();

router.get('/my-allocation', protect, getMyAllocation);
router.post('/preferences', protect, savePreferences);
router.post('/import-csv', protect, authorizeRoles('warden'), upload.single('file'), importCsv);

router.get('/', protect, authorizeRoles('warden'), getAllocations);
router.post('/', protect, authorizeRoles('warden'), allocateRoom);
router.delete('/:id', protect, authorizeRoles('warden'), vacateRoom);

module.exports = router;
