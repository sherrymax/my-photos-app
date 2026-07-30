const fileService = require('../services/fileService');

class PhotoController {
  async getAllPhotos(req, res, next) {
    try {
      const photos = await fileService.getPhotos();
      res.json({
        success: true,
        total: photos.length,
        photos,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPaginatedPhotos(req, res, next) {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 50;

      const allPhotos = await fileService.getPhotos();
      const total = allPhotos.length;
      const totalPages = Math.ceil(total / limit);

      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const photos = allPhotos.slice(startIndex, endIndex);

      res.json({
        success: true,
        total,
        totalPages,
        currentPage: page,
        limit,
        photos,
        hasMore: page < totalPages,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPhoto(req, res, next) {
    try {
      const { fileName } = req.params;
      const photos = await fileService.getPhotos();
      const photo = photos.find(p => p.name === fileName);

      if (!photo) {
        return res.status(404).json({ error: 'Photo not found' });
      }

      res.json({ success: true, photo });
    } catch (error) {
      next(error);
    }
  }

  async getPhotoImage(req, res, next) {
    try {
      const { fileName } = req.params;
      const filePath = await fileService.getPhotoPath(fileName);

      if (!filePath) {
        return res.status(404).json({ error: 'Photo not found' });
      }

      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  }

  async uploadPhotos(req, res, next) {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files provided' });
      }

      const uploadResults = [];
      const errors = [];

      for (const file of req.files) {
        try {
          const result = await fileService.savePhoto(file.buffer, file.originalname);
          uploadResults.push({
            fileName: file.originalname,
            success: true,
            ...result,
          });
        } catch (error) {
          errors.push({
            fileName: file.originalname,
            success: false,
            error: error.message,
          });
        }
      }

      res.json({
        success: uploadResults.length > 0,
        uploaded: uploadResults.length,
        failed: errors.length,
        results: uploadResults,
        errors,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateMetadata(req, res, next) {
    try {
      const { fileName } = req.params;
      const { metadata } = req.body;

      if (!metadata) {
        return res.status(400).json({ error: 'Metadata not provided' });
      }

      const result = await fileService.updateMetadata(fileName, metadata);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async deletePhoto(req, res, next) {
    try {
      const { fileName } = req.params;
      const result = await fileService.deletePhoto(fileName);
      res.json({ success: true, ...result });
    } catch (error) {
      next(error);
    }
  }

  async getPhotoStats(req, res, next) {
    try {
      const photos = await fileService.getPhotos();

      const stats = {
        totalPhotos: photos.length,
        totalSize: photos.reduce((sum, p) => sum + (p.size || 0), 0),
        photosWithMetadata: photos.filter(p => Object.keys(p.metadata).length > 0).length,
        photosWithXMP: photos.filter(p => p.hasXMP).length,
        photosWithAAE: photos.filter(p => p.hasAAE).length,
      };

      res.json({ success: true, stats });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new PhotoController();
