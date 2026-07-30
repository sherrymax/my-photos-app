# Testing Checklist - My Photos App

Complete this checklist to verify all fixes are working correctly.

---

## Pre-Test Setup

- [ ] Clone/download the project
- [ ] Run `npm install`
- [ ] Create `assets/` folder with placeholder PNGs
  - `assets/icon.png`
  - `assets/splash.png`
  - `assets/favicon.png`

---

## Phase 1: Installation & Dependencies

### Install Dependencies
```bash
npm install
```

**Expected Result**: ✅ No errors, all dependencies installed

- [ ] No "Cannot find module" errors
- [ ] No peer dependency warnings
- [ ] node_modules folder created
- [ ] package-lock.json generated

### Verify Configuration Files
```bash
# Check all configs exist
ls babel.config.js metro.config.js tsconfig.json app.json
```

**Expected Result**: ✅ All files present

- [ ] `babel.config.js` - Babel transpiler config
- [ ] `metro.config.js` - React Native bundler config
- [ ] `tsconfig.json` - TypeScript config
- [ ] `app.json` - Expo app config
- [ ] `package.json` - Dependencies

---

## Phase 2: Run on Web

### Start Web Development Server
```bash
npm run web
```

**Expected Result**: ✅ App opens at http://localhost:19000

- [ ] Terminal shows "Compiled successfully"
- [ ] Browser opens to localhost:19000
- [ ] App loads without white screen
- [ ] No JavaScript errors in console (F12)

### Verify Navigation Tabs

**Bottom navigation should show 5 tabs:**

- [ ] Grid (photo grid icon)
- [ ] Timeline (clock icon)
- [ ] Albums (folder icon)
- [ ] Search (search icon)
- [ ] Settings (gear icon)

All tabs clickable and switch screens? ✅

### Test Grid Screen
1. Tap **Grid** tab
2. Should see empty state with message "No photos yet"
3. **Import Photos** button visible and clickable
4. Tap button → browser file picker opens

**Expected Result**: ✅ Can select photos

- [ ] File picker opens
- [ ] Can select multiple images
- [ ] Photos appear in 3-column grid after selection
- [ ] Each photo is a clickable thumbnail
- [ ] Floating + button appears in bottom-right

### Test Timeline Screen
1. Tap **Timeline** tab
2. Should see empty state

**Expected Result**: ✅ Empty state displays

- [ ] Shows calendar icon
- [ ] Shows "No photos in timeline" message
- [ ] No errors in console

### Test Albums Screen
1. Tap **Albums** tab
2. Should see empty state

**Expected Result**: ✅ Empty state displays

- [ ] Shows folder icon
- [ ] Shows "No albums yet" message
- [ ] **Create Album** button visible
- [ ] Can tap button to open modal
- [ ] Can type album name
- [ ] Can create album (should appear in list)
- [ ] Can delete album (X button)

### Test Search Screen
1. Tap **Search** tab
2. Should see search input and suggestions

**Expected Result**: ✅ Search screen works

- [ ] Search input visible
- [ ] Recent searches section visible
- [ ] Suggestion tags (Aurora, 2024, Favorites)
- [ ] Can type in search
- [ ] Close button (X) appears when typing

### Test Settings Screen
1. Tap **Settings** tab
2. Scroll through options

**Expected Result**: ✅ Settings page loads

- [ ] Shows storage stats section
- [ ] Shows "Total Photos", "Total Size", "Last Backup"
- [ ] Backup button visible and clickable
- [ ] Toggle switches work (Backup, Cloud Sync, etc.)
- [ ] Can scroll through all sections
- [ ] No console errors

---

## Phase 3: Test Photo Import Flow

### Import Photos
1. Go to **Grid** tab
2. Tap **Import Photos** button
3. Select 3-5 images from your computer

**Expected Result**: ✅ Photos imported and displayed

- [ ] Loading spinner appears briefly
- [ ] Photos appear in grid after loading
- [ ] Grid shows 3 columns
- [ ] Correct number of photos displayed
- [ ] Photos are clickable

### Open Photo Detail
1. Tap any photo in grid
2. Photo detail screen opens

**Expected Result**: ✅ Photo detail loads without errors

- [ ] Full-size photo displays
- [ ] Photo filename/title shown
- [ ] "Show Details" button visible
- [ ] No console errors
- [ ] Action buttons at bottom (Share, Edit, Delete)

### Edit Metadata
1. On photo detail, tap "Show Details"
2. Metadata section expands

**Expected Result**: ✅ Can edit metadata

- [ ] Star rating visible (1-5 stars)
- [ ] Can tap stars to set rating
- [ ] Description input visible
- [ ] Keywords input visible
- [ ] "Save Metadata" button visible
- [ ] Can type in inputs
- [ ] Tap Save → "Metadata saved!" alert appears

---

## Phase 4: Test Error Handling

### Test Missing Image Handling
1. Go to **Photo Detail**
2. Manually change URI in code to invalid path
3. Reload screen

**Expected Result**: ✅ Graceful error handling

- [ ] No crash
- [ ] Placeholder message shows: "No image"
- [ ] Placeholder icon visible
- [ ] Other UI elements still functional

### Test Album Creation Edge Cases
1. Go to **Albums** tab
2. Tap **Create Album** button
3. Try to create without entering name
4. Tap **Create** button

**Expected Result**: ✅ Validation works

- [ ] Alert shows: "Please enter an album name"
- [ ] Album not created
- [ ] Modal stays open

### Test Search with No Results
1. Go to **Search** tab
2. Type something like "xyz123xyz"
3. Press search

**Expected Result**: ✅ Empty state shown

- [ ] Shows search icon
- [ ] Shows "No results found"
- [ ] Shows "Try different keywords"
- [ ] No console errors

---

## Phase 5: Test on Mobile (Optional)

### iOS Simulator
```bash
npm run ios
```

**Expected Result**: ✅ App opens in simulator

- [ ] App compiles without errors
- [ ] Simulator launches
- [ ] App appears (may take 1-2 min first time)
- [ ] All tabs accessible
- [ ] Photos import works
- [ ] Photo detail opens
- [ ] No runtime errors

### Android Emulator
```bash
npm run android
```

**Expected Result**: ✅ App opens in Android emulator

- [ ] App compiles without errors
- [ ] Emulator launches (if running)
- [ ] App appears
- [ ] All functionality works

---

## Phase 6: Console & Network Tests

### Check Console for Errors
1. Open app in web browser
2. Press F12 → Console tab
3. Interact with app (tap buttons, import photos, etc.)

**Expected Result**: ✅ No critical errors

- [ ] No red errors in console
- [ ] Warnings are OK (yellow), but not errors (red)
- [ ] Network requests show 200/304 (success)
- [ ] No "undefined is not a function" errors

### Check Network Tab
1. Open Developer Tools (F12)
2. Go to Network tab
3. Import a photo
4. Reload page

**Expected Result**: ✅ Proper network behavior

- [ ] Image files load with 200 status
- [ ] No failed requests (404, 500)
- [ ] Asset files load correctly
- [ ] No hanging requests

---

## Phase 7: Navigation Flow

### Test Navigation Stack
1. **Grid** → Tap photo → Detail screen opens ✅
2. **Grid** → Back arrow/swipe → Returns to Grid ✅
3. **Timeline** → Tap photo → Detail screen opens ✅
4. **Albums** → Tap album → Album detail ✅
5. **Search** → Tap result → Detail screen opens ✅
6. **Settings** → Scroll → All sections visible ✅

### Test Tab Switching
1. Import photos to Grid
2. Switch tabs: Grid → Timeline → Albums → Search → Settings
3. Switch back to Grid

**Expected Result**: ✅ Smooth transitions

- [ ] No lag when switching tabs
- [ ] Data persists (photos still there)
- [ ] Each tab maintains its state
- [ ] No visual glitches

---

## Phase 8: Performance Tests

### Large Photo Import
1. Try importing 20+ photos at once
2. Scroll through grid

**Expected Result**: ✅ Smooth performance

- [ ] Import completes in reasonable time (< 5 sec)
- [ ] Scrolling is smooth (no jank)
- [ ] Grid loads all photos correctly
- [ ] Memory usage is reasonable (< 500MB)

### Metadata Edit
1. Open 5+ photos and edit metadata on each
2. Switch between photos

**Expected Result**: ✅ Fast operations

- [ ] Metadata saves instantly
- [ ] No lag when switching photos
- [ ] All edits persist

---

## Phase 9: Device-Specific Tests (if on mobile)

### iOS Tests
- [ ] Photos import from camera roll
- [ ] Safe area respected (notch/status bar)
- [ ] Scrolling is smooth
- [ ] Tap haptics work (optional)
- [ ] Status bar color correct

### Android Tests
- [ ] Photos import from gallery
- [ ] System navigation buttons work
- [ ] Orientation changes handled
- [ ] Back button closes screens correctly
- [ ] Navigation stack correct

---

## Phase 10: Build & Deployment (Optional)

### Web Build
```bash
npm run build:web
```

**Expected Result**: ✅ Production build created

- [ ] Build completes without errors
- [ ] `dist/` folder created
- [ ] Can serve dist folder locally
- [ ] App works in production build

### iOS Build (requires Xcode + Apple account)
```bash
npm run build:ios
```

**Expected Result**: ✅ Buildable for App Store

- [ ] No build errors
- [ ] IPA file created
- [ ] Ready for TestFlight

---

## Final Verification Checklist

### Critical Functions
- [ ] ✅ App starts without crashes
- [ ] ✅ Can import photos
- [ ] ✅ Photos display in grid
- [ ] ✅ Can view photo details
- [ ] ✅ Can edit metadata
- [ ] ✅ All navigation tabs work
- [ ] ✅ Albums can be created/deleted
- [ ] ✅ Settings page displays
- [ ] ✅ No JavaScript errors in console

### Code Quality
- [ ] ✅ No TypeScript errors
- [ ] ✅ No "Cannot read property" errors
- [ ] ✅ Route params handled safely
- [ ] ✅ Image errors handled gracefully
- [ ] ✅ Empty states display correctly
- [ ] ✅ Error alerts work properly

### UI/UX
- [ ] ✅ All buttons clickable
- [ ] ✅ Text readable (good contrast)
- [ ] ✅ Layout responsive
- [ ] ✅ Icons visible and appropriate
- [ ] ✅ Loading states show (spinner)
- [ ] ✅ Empty states have helpful messages

### Performance
- [ ] ✅ No lag when scrolling
- [ ] ✅ Fast screen transitions
- [ ] ✅ Metadata saves instantly
- [ ] ✅ Memory usage reasonable
- [ ] ✅ No memory leaks (check after 10 min use)

---

## Test Results

### Overall Status
- [ ] ✅ All tests passed - Application is READY FOR DEVELOPMENT
- [ ] ⚠️ Some tests failed - See issues below
- [ ] ❌ Critical tests failed - See critical issues below

### Summary
```
Total Tests: 80+
Passed: ___
Failed: ___
Success Rate: ___%
```

### Known Issues (if any)
```
1. ___________
2. ___________
3. ___________
```

### Notes
```
___________
___________
___________
```

---

## Next Steps

✅ **All tests passed?** → Ready for feature development!

1. **Add Features**
   - Photo editing tools
   - Cloud backup integration
   - Facial recognition
   - Advanced search filters

2. **Optimize**
   - Add database (SQLite/Firebase)
   - Implement image caching
   - Optimize bundle size

3. **Deploy**
   - Submit to App Store
   - Submit to Play Store
   - Deploy web version

---

## Troubleshooting

### App Won't Start
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm run web
```

### Port Already in Use
```bash
# Kill process using port 19000
lsof -i :19000
kill -9 <PID>

# Or use different port
npm start -- --port 19001
```

### Photo Won't Import
- Check file format (JPEG, PNG, HEIC supported)
- Check file size (should be < 50MB)
- Check browser permissions
- Try different image file

### TypeScript Errors
```bash
# Regenerate types
npx tsc --noEmit
```

### Still Having Issues?
1. Check console output (F12)
2. See SMOKE_TEST_REPORT.md for detailed fixes
3. Review error message and search GitHub issues
4. Check Expo documentation at docs.expo.dev

---

**Testing Date**: ___________  
**Tester**: ___________  
**Result**: ✅ PASSED / ⚠️ PARTIAL / ❌ FAILED
