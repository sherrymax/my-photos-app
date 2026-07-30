# Backend Setup Guide

## Overview

This app now has a **full backend API** that manages photos stored in your desktop folder at:
```
/Users/sherry.mathews/Desktop/Photos_Export
```

## Quick Start

### Step 1: Install Backend Dependencies
```bash
npm run backend:install
```

### Step 2: Start the Backend Server
```bash
# Development mode (with auto-reload)
npm run backend:dev

# Or production mode
npm run backend
```

Server will run at: **http://localhost:5000**

### Step 3: Test the Backend
```bash
# In another terminal, check if backend is running
curl http://localhost:5000/api/health
```

Should return:
```json
{
  "status": "ok",
  "photosDir": "/Users/sherry.mathews/Desktop/Photos_Export"
}
```

### Step 4: Start the Frontend
```bash
# In another terminal
npm run web
```

## Backend Structure

```
backend/
├── server.js                    # Express server entry point
├── package.json                 # Backend dependencies
├── .env                         # Configuration (PHOTOS_DIR, PORT)
│
├── controllers/
│   └── photoController.js       # Photo operations logic
│
├── routes/
│   └── photoRoutes.js          # API endpoint definitions
│
├── services/
│   └── fileService.js          # File system operations
│
├── middleware/
│   └── errorHandler.js         # Error handling
│
└── README.md                    # API documentation
```

## Frontend Integration

The frontend now uses **apiService.ts** to communicate with the backend:

```typescript
import apiService from './services/apiService';

// Get all photos
const photos = await apiService.getPhotos();

// Upload multiple photos
const result = await apiService.uploadPhotos(files, (loaded, total) => {
  console.log(`Uploaded ${loaded}/${total} bytes`);
});

// Update metadata
await apiService.updateMetadata('photo.jpg', {
  title: 'My Photo',
  rating: 5,
  keywords: ['travel', 'beach']
});
```

## API Endpoints

### Photos
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/photos` | Get all photos |
| GET | `/api/photos/stats` | Get statistics |
| GET | `/api/photos/:fileName` | Get single photo |
| POST | `/api/photos/upload` | Upload multiple photos |
| PUT | `/api/photos/:fileName/metadata` | Update metadata (creates XMP file) |
| DELETE | `/api/photos/:fileName` | Delete photo + metadata |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server status |

## Features

✅ **Multi-photo upload** - Upload 100+ photos at once  
✅ **Metadata management** - Auto-generates XMP sidecar files  
✅ **Progress tracking** - Real-time upload progress  
✅ **File validation** - Checks for duplicates  
✅ **AAE support** - Detects Apple edit files  
✅ **Error handling** - Detailed error messages  
✅ **Stats API** - Collection statistics  

## Environment Variables (.env)

```env
PORT=5000
NODE_ENV=development
PHOTOS_DIR=/Users/sherry.mathews/Desktop/Photos_Export
```

**Note:** Create `/Users/sherry.mathews/Desktop/Photos_Export` folder if it doesn't exist. Backend will create it automatically.

## Example Requests

### Get all photos
```bash
curl http://localhost:5000/api/photos
```

### Upload multiple photos
```bash
curl -X POST http://localhost:5000/api/photos/upload \
  -F "photos=@photo1.jpg" \
  -F "photos=@photo2.jpg" \
  -F "photos=@photo3.jpg"
```

### Update photo metadata
```bash
curl -X PUT http://localhost:5000/api/photos/photo1.jpg/metadata \
  -H "Content-Type: application/json" \
  -d '{
    "metadata": {
      "title": "Beach Sunset",
      "description": "Beautiful sunset at the beach",
      "rating": 5,
      "keywords": ["beach", "sunset", "nature"]
    }
  }'
```

Creates/updates `photo1.jpg.xmp` with the metadata.

### Delete photo
```bash
curl -X DELETE http://localhost:5000/api/photos/photo1.jpg
```

Deletes photo1.jpg, photo1.jpg.xmp, and photo1.jpg.aae (if they exist).

## Workflow

1. **User imports photos** via frontend
2. **Photos are uploaded** to backend using multipart/form-data
3. **Backend saves** photos to `/Users/sherry.mathews/Desktop/Photos_Export`
4. **Frontend fetches** photos list via API
5. **User edits metadata** (rating, description, keywords)
6. **Frontend sends update** to backend
7. **Backend creates XMP sidecar** file with updated metadata

## Troubleshooting

### Backend won't start
```bash
# Check if port 5000 is already in use
lsof -i :5000

# Use different port
PORT=3001 npm run backend:dev
```

### Photos directory not found
- Ensure `/Users/sherry.mathews/Desktop/Photos_Export` exists
- Or update `PHOTOS_DIR` in `.env`
- Backend will create it automatically on first request

### CORS errors
- Frontend must run on different port than backend (5000)
- Backend CORS is already configured for all origins

## Next Steps

1. ✅ Backend is ready - start it with `npm run backend:dev`
2. ⏳ Update PhotoGridScreen to use apiService instead of local storage
3. ⏳ Update PhotoDetailScreen to save metadata to backend
4. ⏳ Add progress UI for multi-photo uploads
5. ⏳ Add batch operations (delete multiple, update multiple)

## Files Changed

- **Created:** `backend/` folder with complete API
- **Created:** `services/apiService.ts` - Frontend API client
- **Updated:** `package.json` - Added backend scripts
