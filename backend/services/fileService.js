const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PHOTOS_DIR = process.env.PHOTOS_DIR || '/Users/sherry.mathews/Desktop/Photos_Export';
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.heic', '.heif'];
const METADATA_EXTENSIONS = ['.xmp', '.exif', '.aae'];

class FileService {
  async ensurePhotosDir() {
    try {
      await fs.mkdir(PHOTOS_DIR, { recursive: true });
    } catch (error) {
      throw new Error(`Failed to create photos directory: ${error.message}`);
    }
  }

  async getPhotos() {
    try {
      await this.ensurePhotosDir();
      const files = await fs.readdir(PHOTOS_DIR);

      const photos = [];
      const processedFiles = new Set();

      for (const file of files) {
        const filePath = path.join(PHOTOS_DIR, file);
        const stat = await fs.stat(filePath);

        if (!stat.isFile()) continue;

        const ext = path.extname(file).toLowerCase();

        if (IMAGE_EXTENSIONS.includes(ext) && !processedFiles.has(file)) {
          const photo = await this.getPhotoWithMetadata(file, filePath);
          photos.push(photo);
          processedFiles.add(file);
        }
      }

      return photos.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } catch (error) {
      throw new Error(`Failed to get photos: ${error.message}`);
    }
  }

  async getPhotoWithMetadata(fileName, filePath) {
    try {
      const stat = await fs.stat(filePath);
      const id = this.generatePhotoId(fileName);

      // Try to find and parse metadata files
      let metadata = {};
      const xmpPath = `${filePath}.xmp`;
      const aaePath = `${filePath}.aae`;

      try {
        if (await this.fileExists(xmpPath)) {
          const xmpContent = await fs.readFile(xmpPath, 'utf-8');
          metadata = this.parseXMP(xmpContent);
        }
      } catch (e) {
        console.warn(`Failed to parse XMP for ${fileName}:`, e.message);
      }

      return {
        id,
        name: fileName,
        uri: `file://${filePath}`,
        filePath,
        size: stat.size,
        createdAt: stat.mtime.toISOString(),
        metadata: metadata || {},
        hasXMP: await this.fileExists(xmpPath),
        hasAAE: await this.fileExists(aaePath),
      };
    } catch (error) {
      throw new Error(`Failed to get photo metadata: ${error.message}`);
    }
  }

  async saveMetadata(fileName, metadata) {
    try {
      const filePath = path.join(PHOTOS_DIR, fileName);
      const xmpPath = `${filePath}.xmp`;

      const xmpContent = this.generateXMP(metadata);
      await fs.writeFile(xmpPath, xmpContent, 'utf-8');

      return { success: true, xmpPath };
    } catch (error) {
      throw new Error(`Failed to save metadata: ${error.message}`);
    }
  }

  async savePhoto(fileBuffer, fileName) {
    try {
      await this.ensurePhotosDir();
      const filePath = path.join(PHOTOS_DIR, fileName);

      // Check if file already exists
      if (await this.fileExists(filePath)) {
        throw new Error(`File ${fileName} already exists`);
      }

      await fs.writeFile(filePath, fileBuffer);
      return { success: true, filePath, fileName };
    } catch (error) {
      throw new Error(`Failed to save photo: ${error.message}`);
    }
  }

  async updateMetadata(fileName, metadata) {
    try {
      const filePath = path.join(PHOTOS_DIR, fileName);

      if (!await this.fileExists(filePath)) {
        throw new Error(`Photo ${fileName} not found`);
      }

      await this.saveMetadata(fileName, metadata);
      return { success: true, message: 'Metadata updated' };
    } catch (error) {
      throw new Error(`Failed to update metadata: ${error.message}`);
    }
  }

  async deletePhoto(fileName) {
    try {
      const filePath = path.join(PHOTOS_DIR, fileName);

      if (!await this.fileExists(filePath)) {
        throw new Error(`Photo ${fileName} not found`);
      }

      // Delete photo and associated metadata files
      await fs.unlink(filePath);

      const xmpPath = `${filePath}.xmp`;
      const aaePath = `${filePath}.aae`;

      if (await this.fileExists(xmpPath)) {
        await fs.unlink(xmpPath);
      }
      if (await this.fileExists(aaePath)) {
        await fs.unlink(aaePath);
      }

      return { success: true, message: 'Photo deleted' };
    } catch (error) {
      throw new Error(`Failed to delete photo: ${error.message}`);
    }
  }

  async fileExists(filePath) {
    try {
      await fs.access(filePath);
      return true;
    } catch {
      return false;
    }
  }

  generatePhotoId(fileName) {
    return `${Date.now()}-${fileName}`;
  }

  async getPhotoPath(fileName) {
    try {
      const filePath = path.join(PHOTOS_DIR, fileName);

      // Verify file exists and is within the photos directory
      if (!filePath.startsWith(PHOTOS_DIR)) {
        throw new Error('Invalid file path');
      }

      if (await this.fileExists(filePath)) {
        return filePath;
      }

      return null;
    } catch (error) {
      throw new Error(`Failed to get photo path: ${error.message}`);
    }
  }

  parseXMP(xmpContent) {
    try {
      const metadata = {};

      // Extract title
      const titleMatch = xmpContent.match(/<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/);
      if (titleMatch) metadata.title = titleMatch[1];

      // Extract description
      const descMatch = xmpContent.match(/<dc:description>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/);
      if (descMatch) metadata.description = descMatch[1];

      // Extract rating
      const ratingMatch = xmpContent.match(/<xmp:Rating>(\d+)<\/xmp:Rating>/);
      if (ratingMatch) metadata.rating = parseInt(ratingMatch[1]);

      // Extract keywords
      const keywordsMatches = xmpContent.matchAll(/<rdf:li[^>]*>([^<]+)<\/rdf:li>/g);
      metadata.keywords = [];
      for (const match of keywordsMatches) {
        if (match[1] && !match[1].includes('http')) {
          metadata.keywords.push(match[1]);
        }
      }

      return metadata;
    } catch (error) {
      console.warn('XMP parsing error:', error.message);
      return {};
    }
  }

  generateXMP(metadata) {
    const now = new Date().toISOString();

    let xmp = `<?xml version="1.0" encoding="UTF-8"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 5.6">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
        xmlns:xmp="http://ns.adobe.com/xap/1.0/"
        xmlns:dc="http://purl.org/dc/elements/1.1/">`;

    if (metadata.title) {
      xmp += `\n      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${this.escapeXML(metadata.title)}</rdf:li></rdf:Alt></dc:title>`;
    }

    if (metadata.description) {
      xmp += `\n      <dc:description><rdf:Alt><rdf:li xml:lang="x-default">${this.escapeXML(metadata.description)}</rdf:li></rdf:Alt></dc:description>`;
    }

    if (metadata.keywords && Array.isArray(metadata.keywords) && metadata.keywords.length > 0) {
      xmp += `\n      <dc:subject><rdf:Bag>`;
      metadata.keywords.forEach(kw => {
        xmp += `\n        <rdf:li>${this.escapeXML(kw)}</rdf:li>`;
      });
      xmp += `\n      </rdf:Bag></dc:subject>`;
    }

    if (metadata.rating) {
      xmp += `\n      <xmp:Rating>${metadata.rating}</xmp:Rating>`;
    }

    xmp += `\n      <xmp:MetadataDate>${now}</xmp:MetadataDate>\n    </rdf:Description>\n  </rdf:RDF>\n</x:xmpmeta>`;

    return xmp;
  }

  escapeXML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }
}

module.exports = new FileService();
