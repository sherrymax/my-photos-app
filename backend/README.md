# Photos App Backend API

Backend server for the Photos App. Manages photos and metadata stored in a local desktop folder.

## Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
Edit `.env` file:
```
PORT=5000
PHOTOS_DIR=/Users/sherry.mathews/Desktop/Photos_Export
```

### 3. Create Photos Directory
The backend will automatically create the photos directory if it doesn't exist.

### 4. Start Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

Server runs at: `http://localhost:5000`

## API Endpoints

### Photos

#### Get All Photos
```
GET /api/photos
```
Returns all photos with metadata.

#### Get Photo Stats
```
GET /api/photos/stats
```
Returns statistics about photos (total count, size, metadata counts).

#### Get Single Photo
```
GET /api/photos/:fileName
```
Returns a single photo with its metadata.

#### Upload Multiple Photos
```
POST /api/photos/upload
Content-Type: multipart/form-data

Files: [photo1.jpg, photo2.jpg, ...]
```
Uploads multiple photos at once. Returns upload status for each file.

**Response:**
```json
{
  "success": true,
  "uploaded": 2,
  "failed": 0,
  "results": [
    {
      "fileName": "photo1.jpg",
      "success": true,
      "filePath": "/path/to/photo1.jpg"
    }
  ]
}
```

#### Update Photo Metadata
```
PUT /api/photos/:fileName/metadata
Content-Type: application/json

{
  "metadata": {
    "title": "My Photo",
    "description": "A beautiful photo",
    "keywords": ["travel", "beach"],
    "rating": 5
  }
}
```
Updates metadata for a photo. Creates/updates XMP sidecar file.

#### Delete Photo
```
DELETE /api/photos/:fileName
```
Deletes photo and associated metadata files (XMP, AAE).

### Health Check
```
GET /api/health
```
Returns server status and photos directory.

## File Structure

```
backend/
├── server.js              # Main server entry point
├── package.json
├── .env                   # Configuration
├── controllers/
│   └── photoController.js # Business logic
├── routes/
│   └── photoRoutes.js     # API endpoints
├── services/
│   └── fileService.js     # File system operations
├── middleware/
│   └── errorHandler.js    # Error handling
└── README.md
```

## Supported File Types

**Images:** `.jpg`, `.jpeg`, `.png`, `.gif`, `.webp`, `.heic`, `.heif`

**Metadata:** `.xmp`, `.exif`, `.aae`

## Features

✅ **Multi-photo upload** - Upload multiple files at once
✅ **Metadata management** - Read/write XMP metadata files
✅ **AAE support** - Detects Apple edit files
✅ **File validation** - Checks for duplicates and invalid files
✅ **Error handling** - Detailed error messages
✅ **Stats API** - Get photo collection statistics

## Example Usage

### Upload photos with curl
```bash
curl -X POST http://localhost:5000/api/photos/upload \
  -F "photos=@photo1.jpg" \
  -F "photos=@photo2.jpg"
```

### Update metadata
```bash
curl -X PUT http://localhost:5000/api/photos/photo1.jpg/metadata \
  -H "Content-Type: application/json" \
  -d '{
    "metadata": {
      "title": "Beach Sunset",
      "rating": 5,
      "keywords": ["beach", "sunset"]
    }
  }'
```

## Next Steps

1. Install dependencies: `npm install`
2. Start the server: `npm start`
3. Test endpoints with curl or Postman
4. Connect frontend app to these APIs
