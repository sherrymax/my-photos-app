# 🚀 Quick Start Guide

## What's Changed
- ✅ Frontend now connects to **backend API** (not local storage)
- ✅ Photos are fetched from `/Users/sherry.mathews/Desktop/Photos_Export`
- ✅ Multi-photo upload to backend
- ✅ Metadata saved as XMP files automatically

## How to Run

### Terminal 1: Start Backend Server
```bash
cd my-photos-app
npm run backend:dev
```

Expected output:
```
Photos App Backend running on http://localhost:5000
Photos directory: /Users/sherry.mathews/Desktop/Photos_Export
```

### Terminal 2: Start Frontend App
```bash
cd my-photos-app
npm run web
```

Expected output:
```
Expo DevTools is running at http://localhost:19000
...
```

---

## How to View Your Photos

### Option 1: Put photos in the Photos_Export folder
```bash
# Copy photos to backend folder
cp ~/Downloads/photo1.jpg /Users/sherry.mathews/Desktop/Photos_Export/
cp ~/Downloads/photo2.jpg /Users/sherry.mathews/Desktop/Photos_Export/
```

Then **refresh the app** (or auto-refresh will happen when you navigate).

### Option 2: Upload from the app
1. Open the app in browser (http://localhost:19000)
2. Click the **blue + button** at bottom-right
3. Select photos from your computer
4. Photos upload to the backend folder
5. Metadata is saved as `.xmp` files

---

## What You Can Do Now

✅ **View Photos** - See all photos from Photos_Export folder
✅ **View Metadata** - Tap any photo to see/edit metadata
✅ **Edit Metadata** - Update rating, description, keywords
✅ **Upload Multiple** - Add multiple photos at once
✅ **Auto XMP** - Metadata saves as XMP files automatically

---

## Folder Structure

```
my-photos-app/
├── frontend/               (React Native/Expo app)
│   ├── screens/
│   ├── services/
│   └── PhotoGridScreen.tsx ← Now fetches from backend!
│
└── backend/               (Node.js/Express API)
    ├── server.js          (Running on port 5000)
    ├── services/
    │   └── fileService.js → Reads/writes to Photos_Export
    └── controllers/
```

---

## Backend Folder

```
/Users/sherry.mathews/Desktop/Photos_Export/
├── photo1.jpg
├── photo1.jpg.xmp          (auto-created)
├── photo2.jpg
├── photo2.jpg.xmp          (auto-created)
└── ...
```

---

## Troubleshooting

### Can't see any photos
1. Check if backend is running: `curl http://localhost:5000/api/health`
2. Add a test photo: `cp ~/Downloads/test.jpg /Users/sherry.mathews/Desktop/Photos_Export/`
3. Refresh the app

### Upload fails
1. Check backend terminal for errors
2. Verify Photos_Export folder exists
3. Check folder permissions

### Port already in use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=3001 npm run backend:dev
```

---

## Next Steps

- 🎨 View and edit photo metadata
- 📤 Upload more photos
- 🏷️ Add keywords, ratings, descriptions
- 💾 Changes auto-save as XMP files

Enjoy! 📸
