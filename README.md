# My Photos App - React Native + Expo

A cross-platform photos application built with React Native and Expo. Works on web, iOS, and Android with a shared codebase.

## Features

✅ **Photo Grid View** - Browse photos in an organized grid layout  
✅ **Timeline View** - See photos organized chronologically  
✅ **Albums** - Create and manage custom photo collections  
✅ **Search** - Find photos by keywords and tags  
✅ **Metadata** - Edit and store photo metadata (ratings, keywords, descriptions)  
✅ **Cross-Platform** - Web, iOS, Android from one codebase  
✅ **Offline Support** - Works without internet connection  

## Tech Stack

- **Frontend**: React Native + Expo (web, iOS, Android)
- **Language**: TypeScript
- **State Management**: React Hooks
- **Navigation**: React Navigation (Expo Router)
- **Styling**: StyleSheet + NativeWind (CSS-in-JS)
- **Image Handling**: expo-image-picker, expo-file-system
- **Icons**: Ionicons

## Project Structure

```
photos-app-starter/
├── App.tsx                    # Main app entry point, navigation
├── app.json                   # Expo configuration
├── package.json              # Dependencies
├── screens/
│   ├── PhotoGridScreen.tsx    # Grid view of photos
│   ├── TimelineScreen.tsx     # Chronological timeline
│   ├── AlbumsScreen.tsx       # Album management
│   ├── SearchScreen.tsx       # Search functionality
│   ├── PhotoDetailScreen.tsx  # Single photo viewer
│   └── SettingsScreen.tsx     # App settings
├── assets/                    # Icons, images, fonts
└── README.md                  # This file
```

## Quick Start

### 1. Install Dependencies

```bash
npm install
# or
yarn install
```

### 2. Run on Web

```bash
npm run web
# Opens at http://localhost:19000
```

### 3. Run on iPhone Simulator (macOS only)

```bash
npm run ios
```

### 4. Run on Android Emulator

```bash
npm run android
```

### 5. Start Development Server

```bash
npm start
# Scan QR code with Expo Go app on your phone
```

## Building for Production

### Web Build

```bash
npm run build:web
```

### iOS App Store Build

```bash
npm run build:ios
```

You'll need:
- Apple Developer Account
- Xcode installed
- EAS CLI: `npm install -g eas-cli`

## Key Components

### Photo Import
Users can import photos from their device or camera. Metadata is automatically extracted from EXIF data.

```typescript
// Import photos from device
const result = await ImagePicker.launchImageLibraryAsync({
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsMultiple: true,
});
```

### Metadata Handling
Photos store metadata including:
- Keywords/tags
- Star ratings (1-5 stars)
- Descriptions
- Camera settings (from EXIF)
- Location data (GPS)
- Timestamps

### Navigation Flow
```
Tabs
├── Grid (Photo browsing)
├── Timeline (Date-based view)
├── Albums (Collections)
├── Search (Find photos)
└── Settings (Preferences)
  └── Photo Detail (Modal overlay)
```

## Converting Photos from Mac Photos App

To export your macOS Photos library:

```bash
# Using osxphotos
osxphotos export ~/Desktop/Photos_Export \
  --sidecar xmp \
  --export-aae
```

Then import into this app:
1. Tap the **+ Import** button
2. Select photos from ~/Desktop/Photos_Export
3. Metadata from .xmp files is automatically read

## Next Steps to Build Upon

1. **Database Integration**
   - SQLite for local storage
   - PostgreSQL for server-side
   - Sync across devices

2. **Photo Editing**
   - Crop, rotate, brightness/contrast
   - Filters (Sepia, B&W, etc.)
   - Non-destructive edits

3. **Cloud Storage**
   - AWS S3 / Google Cloud Storage
   - Cloudinary integration
   - Automatic backups

4. **Advanced Features**
   - Facial recognition (ML Kit)
   - Auto-tagging (ML)
   - Sharing & collaboration
   - Smart albums (collections by ML)

5. **Performance**
   - Image caching
   - Lazy loading
   - Thumbnail generation
   - Database indexing

## Environment Variables

Create a `.env` file:

```
REACT_APP_API_URL=http://localhost:3000
REACT_APP_STORAGE_TYPE=local
REACT_APP_CLOUD_PROVIDER=aws
```

## Troubleshooting

### "No camera permission"
- Go to Settings > [App Name] > Camera/Photos
- Grant permission and restart app

### Photos not loading
- Check file paths are correct
- Verify image format is supported (JPEG, PNG, HEIC)
- Check device storage space

### Build errors
- Clear cache: `expo cache clean`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Update Expo: `npm install -g expo-cli@latest`

## API Reference

### PhotoGridScreen
- Props: `navigation` (React Navigation)
- Features: Import, grid view, floating button

### TimelineScreen
- Props: `navigation`
- Features: Chronological grouping, section headers

### AlbumsScreen
- Props: `navigation`
- Features: Create albums, delete albums, view collection

### SearchScreen
- Props: `navigation`
- Features: Full-text search, suggestions, tag filtering

### PhotoDetailScreen
- Props: `route` (photo data), `navigation`
- Features: Full-size view, metadata editor, actions (share, edit, delete)

### SettingsScreen
- Props: None
- Features: Storage stats, backup, preferences

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push and create a pull request

## License

MIT

## Support

For issues and questions:
- GitHub Issues: [Create an issue]
- Documentation: See `/docs` folder
- Contact: [Your email]

---

Built with ❤️ using React Native and Expo
