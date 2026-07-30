# Quick Start Guide - My Photos App

Get your cross-platform photos app running in 5 minutes!

## Prerequisites

- **Node.js** (v16+) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager
- **For iOS**: macOS + Xcode (optional, for device testing)
- **For Android**: Android Studio + Emulator (optional)

## Step 1: Clone/Download Project

```bash
# If cloning from git
git clone <your-repo-url> my-photos-app
cd my-photos-app

# Or if you have the starter folder
cd photos-app-starter
```

## Step 2: Install Dependencies

```bash
npm install
```

This installs all required packages including Expo, React Native, and dependencies.

## Step 3: Choose Your Platform

### Option A: Run on Web (Easiest)

```bash
npm run web
```

- Opens automatically at `http://localhost:19000`
- No additional setup needed
- Perfect for testing on Mac/Windows/Linux

**Features available on web:**
✅ Grid view  
✅ Timeline  
✅ Albums  
✅ Search  
✅ Metadata editing  

### Option B: Run on iPhone

**Requirements:**
- macOS
- Xcode installed
- iPhone or iOS Simulator

```bash
# Option 1: iOS Simulator (Mac only)
npm run ios

# Option 2: Physical iPhone
npm start
# Scan QR code with Expo Go app
```

### Option C: Run on Android

**Requirements:**
- Android Studio
- Android Emulator running

```bash
npm run android
```

## Step 4: Import Your Photos

Once the app is running:

1. Tap the **"Import Photos"** button (or + icon)
2. Select photos from your device
3. Photos will appear in the Grid view
4. Click a photo to view details and edit metadata

## Step 5: Explore Features

### Grid Tab
- Browse all photos in grid layout
- Tap to view full-size photo

### Timeline Tab
- See photos organized by month/year
- Chronological order

### Albums Tab
- Create custom photo collections
- Organize by event, location, etc.

### Search Tab
- Find photos by keywords
- Filter by tags and dates

### Settings Tab
- View storage stats (13,654 photos, 125.5 GB)
- Enable auto-backup
- Clear cache

## Common Tasks

### Add Photos from Mac's Photos App

```bash
# Export from macOS Photos app
osxphotos export ~/Desktop/Photos_Export --sidecar xmp --export-aae

# Then import in the app using the Import button
```

### Edit Photo Metadata

1. Tap a photo to open details
2. Tap "Show Details"
3. Add:
   - ⭐ Star rating (1-5)
   - 📝 Description
   - 🏷️ Keywords/tags
4. Tap "Save Metadata"

### Create an Album

1. Go to Albums tab
2. Tap the + button
3. Enter album name
4. Photos can be added to albums

### Search for Photos

1. Go to Search tab
2. Type keywords (e.g., "Aurora", "2024", "Favorites")
3. Results appear instantly
4. Tap a result to view full photo

## Troubleshooting

### "npm: command not found"
**Solution**: Install Node.js from https://nodejs.org/

### "Cannot find module 'expo'"
**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

### "Permission denied" on Mac
**Solution**:
```bash
sudo chown -R $(whoami) /usr/local/lib/node_modules
npm install -g expo-cli
```

### App crashes when opening photos
**Solution**:
- Restart Expo: Press `Ctrl+C` then `npm start` again
- Clear cache: `expo cache clean`
- Restart device/emulator

### Web version not loading
**Solution**:
```bash
# Kill any existing process
lsof -i :19000
kill -9 <PID>

# Try again
npm run web
```

## Next Steps

### 1. Customize Styling
Edit colors in `screens/*/styles.jsx`:
```typescript
// Change primary color
backgroundColor: '#007AFF'  // Change to your color
```

### 2. Add More Features
- [ ] Photo editing tools
- [ ] Cloud backup (AWS S3)
- [ ] Facial recognition
- [ ] Sharing features
- [ ] Collaborative albums

### 3. Prepare for App Store
```bash
# For iOS
npm run build:ios

# For Android
npm run build:android
```

### 4. Add a Backend
- Node.js + Express server
- PostgreSQL database
- User authentication
- Cloud storage integration

## Project Structure Explained

```
my-photos-app/
├── App.tsx
│   └── Main app with navigation tabs
│
├── screens/
│   ├── PhotoGridScreen.tsx    ← Where grid view is rendered
│   ├── TimelineScreen.tsx     ← Timeline organization
│   ├── AlbumsScreen.tsx       ← Album management
│   ├── SearchScreen.tsx       ← Search functionality
│   ├── PhotoDetailScreen.tsx  ← Individual photo view
│   └── SettingsScreen.tsx     ← App settings
│
├── app.json                   ← App config (name, icons, permissions)
├── package.json               ← Dependencies list
└── tsconfig.json              ← TypeScript settings
```

## Tips & Tricks

1. **Hot Reload**: Changes save instantly when you edit files
2. **Developer Menu**: Shake device/press Cmd+D (iOS) or Cmd+M (Android)
3. **Web DevTools**: Press F12 in browser
4. **Logs**: Check console output for debugging

## Useful Commands

```bash
# Start development
npm start

# Web only
npm run web

# iOS Simulator
npm run ios

# Android Emulator
npm run android

# Check for errors
npm run lint

# Build for production
npm run build:web
```

## Support

If you get stuck:

1. Check console output for error messages
2. Delete `node_modules` and reinstall
3. Clear Expo cache: `expo cache clean`
4. Check the full README.md for more details
5. Visit https://docs.expo.dev for Expo documentation

## What's Next?

✅ **Step 1: Get it running** ← You are here  
→ **Step 2: Customize it**  
→ **Step 3: Add features**  
→ **Step 4: Deploy to App Store**  

---

**Happy building! 🚀**
