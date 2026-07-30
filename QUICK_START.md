# Quick Start Guide - 5 Minutes to First App

## ✅ Step 1: Install Expo CLI & Create Project (2 min)

```bash
# Install globally
npm install -g expo-cli

# Create new project
npx create-expo-app MyPhotosApp
cd MyPhotosApp
```

## ✅ Step 2: Install Dependencies (2 min)

```bash
npm install
npm install @react-navigation/native @react-navigation/bottom-tabs \
  react-native-screens react-native-safe-area-context \
  expo-file-system expo-document-picker expo-image-picker \
  @react-native-async-storage/async-storage lucide-react-native
```

## ✅ Step 3: Copy Files

Copy these files into your project:

```
MyPhotosApp/
├── App.js (replace existing)
├── screens/
│   ├── GalleryScreen.js
│   ├── TimelineScreen.js
│   ├── SearchScreen.js
│   └── AlbumsScreen.js
└── utils/
    ├── photoService.js
    └── xmpParser.js
```

Create directories if needed:
```bash
mkdir -p screens utils
```

## ✅ Step 4: Run the App (1 min)

### Web (Easiest - starts immediately in browser)
```bash
npm run web
```

### iOS Simulator (if on Mac)
```bash
npm run ios
```

### Android Emulator
```bash
npm run android
```

## 🎉 Done!

Your photos app is now running! 

**What works:**
- ✅ Gallery grid view
- ✅ Timeline by date
- ✅ Search and filter
- ✅ Album management
- ✅ Photo import
- ✅ Cross-platform (web + iOS + Android)

---

## 🚀 Next Steps

### 1. Import Your Photos
- Click "Import Photos" in Gallery tab
- Select photos from `~/Desktop/Photos_Export`
- Photos appear in grid immediately

### 2. Read XMP Metadata
Edit `GalleryScreen.js` to use the `xmpParser.js`:

```javascript
import { parseXMP } from '../utils/xmpParser';

// When loading photos, also load their .xmp files:
const xmpPath = photoPath.replace('.jpg', '.xmp');
const xmpContent = await FileSystem.readAsStringAsync(xmpPath);
const metadata = parseXMP(xmpContent);
```

### 3. Connect Photo Service
Use `photoService.js` for operations:

```javascript
import { 
  savePhotos, 
  groupPhotosByDate, 
  searchPhotos 
} from '../utils/photoService';

// Group photos by date
const grouped = groupPhotosByDate(photos);

// Search photos
const results = searchPhotos(photos, 'vacation');

// Save to storage
await savePhotos(updatedPhotos);
```

### 4. Add More Features
Uncomment and implement features as needed:
- Photo editing (crop, rotate, filters)
- Cloud sync (Firebase, Supabase)
- Face recognition
- Auto-tagging with ML
- Advanced search with full-text index

---

## 📱 Testing on Real Devices

### iOS Device
```bash
npm install -g eas-cli
eas build --platform ios --device
```

### Android Device
```bash
npm install -g eas-cli
eas build --platform android --device
```

---

## 🎨 Customize Colors

Edit color values in each screen's `StyleSheet`:

```javascript
const styles = StyleSheet.create({
  container: {
    backgroundColor: '#007AFF', // Change primary color here
  },
});
```

Common color variables:
- Primary: `#007AFF` (iOS Blue)
- Success: `#34C759` (Green)
- Danger: `#FF3B30` (Red)
- Gray: `#999999`

---

## 📚 Useful Commands

```bash
# Clear cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json && npm install

# Update Expo
npm install -g expo-cli@latest

# Check Expo status
expo status

# Build for production (web)
npm run build:web

# Build for App Store (iOS)
eas build --platform ios

# Build for Google Play (Android)
eas build --platform android
```

---

## ⚠️ Common Issues & Fixes

**Port 19006 already in use:**
```bash
npm run web -- --port 3000
```

**Module not found errors:**
```bash
npm install
```

**Simulator won't start:**
```bash
xcrun simctl erase all
npm run ios
```

**Photos not loading:**
- Check file paths are correct
- Verify browser console for errors
- Ensure file permissions allow reading

---

## 🎯 After Setup

1. **Test Web Version** - Open http://localhost:19006 in browser
2. **Import Some Photos** - Use the import button
3. **Explore Tabs** - Try Gallery, Timeline, Search, Albums
4. **Read the README** - Full documentation in README.md
5. **Customize Colors** - Make it your own!
6. **Deploy** - Build for App Store or deploy web version

---

## 💡 Pro Tips

- Use `npm run web` during development (fastest feedback)
- Test on device before submission
- Keep backup of `Photos_Export` folder
- Use `.gitignore` to exclude node_modules
- Version control your code!

---

**Enjoy building! 📸🚀**

Have questions? Check README.md for full documentation.
