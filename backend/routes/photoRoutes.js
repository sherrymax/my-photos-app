const express = require('express');
const multer = require('multer');
const photoController = require('../controllers/photoController');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 500 * 1024 * 1024, // 500MB per file
  },
});

// Get all photos (with pagination)
router.get('/', photoController.getAllPhotos);

// Get paginated photos
router.get('/paginated', photoController.getPaginatedPhotos);

// Get photo stats
router.get('/stats', photoController.getPhotoStats);

// Get image file (must be before :fileName route)
router.get('/image/:fileName', photoController.getPhotoImage);

// Get single photo metadata
router.get('/:fileName', photoController.getPhoto);

// Upload multiple photos
router.post('/upload', upload.array('photos', 100), photoController.uploadPhotos);

// Update photo metadata
router.put('/:fileName/metadata', photoController.updateMetadata);

// Delete photo
router.delete('/:fileName', photoController.deletePhoto);

module.exports = router;
