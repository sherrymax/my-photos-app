# Defensive Error Handling Guide

This document describes the comprehensive error handling and validation systems implemented throughout the My Photos App.

---

## Table of Contents

1. [Overview](#overview)
2. [Error Handler Utility](#error-handler-utility)
3. [Validators](#validators)
4. [Safe Operations](#safe-operations)
5. [Error Boundary](#error-boundary)
6. [Implementation Examples](#implementation-examples)
7. [Best Practices](#best-practices)
8. [Testing Error Scenarios](#testing-error-scenarios)

---

## Overview

The application implements **5 layers of defensive error handling**:

### Layer 1: Type Safety (TypeScript)
- Strict type checking
- Proper interface definitions
- Type guards for runtime validation

### Layer 2: Input Validation
- Validator utility for checking data types
- Sanitization of user inputs
- Safe parsing of external data

### Layer 3: Safe Operations
- Safe array/object manipulation
- Fallback values for missing data
- Graceful degradation

### Layer 4: Error Logging
- Centralized error logging
- Error context and severity levels
- Stack trace preservation

### Layer 5: Error UI
- Error Boundary component
- User-friendly error messages
- Development-only debug information

---

## Error Handler Utility

### Purpose
Provides centralized, context-aware error logging throughout the app.

### Location
`utils/errorHandler.ts`

### Key Methods

#### `log(component, action, error, severity)`
```typescript
ErrorHandler.log(
  'PhotoGridScreen',           // Component name
  'pickPhotos',               // Action/function name
  error,                      // The error object
  'error'                     // Severity: 'info' | 'warning' | 'error' | 'critical'
);
```

**Severity Levels:**
- `info` - Informational log (blue)
- `warning` - Non-critical issue (orange)
- `error` - Recoverable error (red)
- `critical` - App-breaking error (red with highlight)

#### `safeAsync(component, action, asyncFn, defaultValue)`
```typescript
const result = await ErrorHandler.safeAsync(
  'PhotoGridScreen',
  'loadPhotos',
  async () => await ImagePicker.launchImageLibraryAsync(...),
  []  // Default value if error occurs
);
```

#### `safeSync(component, action, syncFn, defaultValue)`
```typescript
const parsed = ErrorHandler.safeSync(
  'PhotoDetailScreen',
  'parseMetadata',
  () => JSON.parse(metadataJson),
  {}  // Default value
);
```

#### `getLogs()`, `getErrorsBySeverity()`, `clearLogs()`
```typescript
const errorLogs = ErrorHandler.getLogs();
const criticalErrors = ErrorHandler.getErrorsBySeverity('critical');
ErrorHandler.clearLogs();
```

### Example Usage

```typescript
import ErrorHandler from '../utils/errorHandler';

// Logging an error
try {
  await imagePickerAsync();
} catch (error) {
  ErrorHandler.log('PhotoGridScreen', 'pickPhotos', error, 'error');
}

// Safe async operation
const photos = await ErrorHandler.safeAsync(
  'PhotoGridScreen',
  'pickPhotos',
  () => ImagePicker.launchImageLibraryAsync(...),
  []  // Returns [] if error occurs
);
```

---

## Validators

### Purpose
Provides type guards and validation functions for runtime type checking.

### Location
`utils/validators.ts`

### Key Methods

#### String Validation
```typescript
Validators.isValidString(value, minLength, maxLength)
Validators.sanitizeString(value, maxLength)
Validators.sanitizeFilename(value)
```

#### Number Validation
```typescript
Validators.isValidNumber(value, min, max)
Validators.isValidRating(value)  // 0-5 only
Validators.parseSafeInt(value, defaultValue)
```

#### Date Validation
```typescript
Validators.isValidDate(value)
```

#### Array Validation
```typescript
Validators.isValidArray<T>(value, expectedLength)
Validators.isValidArray(unknownValue)  // Type guard
```

#### Object Validation
```typescript
Validators.isValidObject(value)
Validators.hasRequiredProps<T>(obj, ['id', 'name'])
```

#### URL Validation
```typescript
Validators.isValidUrl(value)
Validators.isValidFileUri(value)  // file://, data:, or http://
```

#### Domain Validation
```typescript
Validators.isValidPhoto(obj)
Validators.isValidAlbum(obj)
Validators.isValidMetadata(obj)
```

#### JSON Parsing
```typescript
Validators.parseSafeJson<T>(json, defaultValue)
```

### Example Usage

```typescript
import Validators from '../utils/validators';

// Validate user input
if (Validators.isValidString(albumName, 1, 100)) {
  // Create album
}

// Type guard
if (Validators.isValidArray<Photo>(photos)) {
  photos.forEach(p => ...);  // TypeScript knows it's Photo[]
}

// Sanitize filename
const safe = Validators.sanitizeFilename(userInput);

// Domain validation
if (Validators.isValidPhoto(unknownObject)) {
  // Object is a valid Photo
}
```

---

## Safe Operations

### Purpose
Provides defensive array and object manipulation with error handling and fallbacks.

### Location
`utils/safeOps.ts`

### Key Methods

#### Object Operations
```typescript
SafeOps.safeGet(obj, 'nested.property.path', defaultValue)
SafeOps.safeSet(obj, 'nested.property', value)
SafeOps.safeDelete(obj, 'property')
SafeOps.safeHasProperty(obj, 'property')
SafeOps.safeMerge(target, ...sources)
SafeOps.safeClone(obj)
```

#### Array Operations
```typescript
SafeOps.safeArrayGet(arr, index, defaultValue)
SafeOps.safeMap(arr, mapFn, fallbackFn)
SafeOps.safeFilter(arr, predicateFn)
SafeOps.safeReduce(arr, reducerFn, initialValue)
SafeOps.safeSort(arr, compareFn)
SafeOps.safeFind(arr, predicateFn, defaultValue)
```

#### Function Operations
```typescript
SafeOps.safeCall(fn, thisArg, args, defaultValue)
```

#### JSON Operations
```typescript
SafeOps.safeStringify(obj, pretty)
SafeOps.safeJsonParse<T>(json, defaultValue)
```

### Example Usage

```typescript
import SafeOps from '../utils/safeOps';

// Safe nested access
const userId = SafeOps.safeGet(userData, 'profile.user.id', 'unknown');

// Safe array mapping with error handling
const processedPhotos = SafeOps.safeMap(
  photos,
  (photo) => parsePhotoData(photo),
  (error) => {
    console.error('Failed to parse photo:', error);
    return null;  // Skip this photo
  }
);

// Safe find
const myAlbum = SafeOps.safeFind(
  albums,
  (a) => a.name === 'My Album',
  null  // Default if not found
);

// Safe merge
const updated = SafeOps.safeMerge(
  defaultSettings,
  userSettings,
  overrides
);
```

---

## Error Boundary

### Purpose
Catches React component errors and displays graceful error UI instead of crashing the entire app.

### Location
`components/ErrorBoundary.tsx`

### Usage

```typescript
import ErrorBoundary from './components/ErrorBoundary';

export default function App() {
  return (
    <ErrorBoundary onError={(error, info) => {
      // Log to error tracking service
      ErrorHandler.log('App', 'ErrorBoundary', error, 'critical');
    }}>
      <NavigationContainer>
        <MainTabs />
      </NavigationContainer>
    </ErrorBoundary>
  );
}
```

### Features

- ✅ Catches component render errors
- ✅ Displays user-friendly error message
- ✅ Shows debug info in development (`__DEV__`)
- ✅ "Try Again" button to recover
- ✅ Component stack traces
- ✅ Error callbacks for analytics

---

## Implementation Examples

### Example 1: Safe Photo Import

```typescript
const pickPhotos = useCallback(async () => {
  setLoading(true);
  try {
    // 1. Validate permissions
    const permStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permStatus.granted) {
      ErrorHandler.log('PhotoGridScreen', 'pickPhotos', 'Permission denied', 'warning');
      Alert.alert('Permission Denied', '...');
      return;
    }

    // 2. Launch picker
    const result = await ErrorHandler.safeAsync(
      'PhotoGridScreen',
      'launchPicker',
      () => ImagePicker.launchImageLibraryAsync({...}),
      null
    );

    if (!result || result.canceled) return;

    // 3. Validate assets array
    if (!Validators.isValidArray(result.assets) || result.assets.length === 0) {
      Alert.alert('No Photos', 'Please select at least one photo.');
      return;
    }

    // 4. Process photos safely
    const photos = SafeOps.safeMap(
      result.assets,
      (asset, i) => {
        // Validate asset
        if (!Validators.isValidObject(asset)) {
          throw new Error(`Invalid asset at ${i}`);
        }
        
        // Validate URI
        if (!Validators.isValidFileUri(asset.uri)) {
          throw new Error(`Invalid URI at ${i}`);
        }

        // Parse EXIF safely
        let date = new Date();
        if (asset.exif?.DateTimeOriginal) {
          try {
            const parsed = new Date(asset.exif.DateTimeOriginal);
            if (Validators.isValidDate(parsed)) date = parsed;
          } catch (e) {
            ErrorHandler.log('PhotoGridScreen', 'pickPhotos', `Bad EXIF: ${e}`, 'warning');
          }
        }

        return {
          id: `${Date.now()}-${i}`,
          uri: asset.uri,
          name: Validators.sanitizeFilename(asset.fileName || `photo-${i}`),
          date,
          metadata: { keywords: [], rating: 0, description: '' }
        };
      },
      (error, i) => {
        ErrorHandler.log('PhotoGridScreen', 'pickPhotos', `Error processing photo ${i}`, 'warning');
        return null;
      }
    );

    // 5. Filter valid photos
    const valid = photos.filter(p => p !== null);
    if (valid.length === 0) {
      Alert.alert('Error', 'No valid photos could be loaded.');
      return;
    }

    // 6. Update state safely
    setPhotos(prev => Array.isArray(prev) ? [...valid, ...prev] : valid);
    
    ErrorHandler.log('PhotoGridScreen', 'pickPhotos', 
      `Imported ${valid.length} photos`, 'info');

  } catch (error) {
    ErrorHandler.log('PhotoGridScreen', 'pickPhotos', error, 'error');
    Alert.alert('Import Failed', 'Please try again.');
  } finally {
    setLoading(false);
  }
}, []);
```

### Example 2: Safe Album Creation

```typescript
const handleCreateAlbum = useCallback(async () => {
  try {
    setIsCreating(true);

    // 1. Validate input
    const name = Validators.sanitizeString(newAlbumName, 100);
    if (!Validators.isValidString(name, 1, 100)) {
      Alert.alert('Invalid Name', 'Album name must be 1-100 characters.');
      return;
    }

    // 2. Check for duplicates
    if (SafeOps.safeFind(albums, a => a.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert('Duplicate Album', `Album "${name}" already exists.`);
      return;
    }

    // 3. Create album object
    const newAlbum = {
      id: `album-${Date.now()}`,
      name,
      count: 0,
      createdAt: new Date()
    };

    // 4. Validate new album
    if (!Validators.isValidAlbum(newAlbum)) {
      throw new Error('Failed to create valid album object');
    }

    // 5. Update state safely
    setAlbums(prev =>
      Array.isArray(prev) ? [...prev, newAlbum] : [newAlbum]
    );

    ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', 
      `Created album: ${name}`, 'info');

    setNewAlbumName('');
    setShowCreateModal(false);
    Alert.alert('Success', `Album "${name}" created!`);

  } catch (error) {
    ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', error, 'error');
    Alert.alert('Error', 'Failed to create album.');
  } finally {
    setIsCreating(false);
  }
}, [newAlbumName, albums]);
```

### Example 3: Safe Metadata Editing

```typescript
const handleSave = useCallback(async () => {
  setIsSaving(true);
  try {
    // 1. Validate description
    if (!Validators.isValidString(description, 0, 1000)) {
      Alert.alert('Error', 'Description too long (max 1000 chars).');
      return;
    }

    // 2. Validate rating
    if (!Validators.isValidRating(rating)) {
      Alert.alert('Error', 'Rating must be 0-5.');
      return;
    }

    // 3. Parse and validate keywords
    const keywordArray = Validators.sanitizeString(keywords)
      .split(',')
      .map(k => k.trim())
      .filter(k => k.length > 0 && k.length <= 50);

    if (keywordArray.length > 50) {
      Alert.alert('Error', 'Too many keywords (max 50).');
      return;
    }

    // 4. Build metadata object
    const metadata = {
      description: Validators.sanitizeString(description),
      rating: Validators.parseSafeInt(rating, 0),
      keywords: keywordArray
    };

    // 5. Validate metadata object
    if (!Validators.isValidMetadata(metadata)) {
      throw new Error('Invalid metadata object');
    }

    // 6. Log and save
    ErrorHandler.log('PhotoDetailScreen', 'handleSave',
      `Saving: ${SafeOps.safeStringify(metadata)}`, 'info');

    // Simulate save
    await new Promise(resolve => setTimeout(resolve, 500));

    Alert.alert('Success', 'Metadata saved!');

  } catch (error) {
    ErrorHandler.log('PhotoDetailScreen', 'handleSave', error, 'error');
    Alert.alert('Error', 'Failed to save metadata.');
  } finally {
    setIsSaving(false);
  }
}, [description, rating, keywords]);
```

---

## Best Practices

### 1. **Always Validate External Data**
```typescript
// ❌ BAD
const photoId = params.id;

// ✅ GOOD
const photoId = Validators.isValidString(params.id) ? params.id : null;
```

### 2. **Use Type Guards**
```typescript
// ❌ BAD
if (obj) {  // obj could still be wrong shape
  setAlbum(obj);
}

// ✅ GOOD
if (Validators.isValidAlbum(obj)) {
  setAlbum(obj);
}
```

### 3. **Safe Array/Object Access**
```typescript
// ❌ BAD
const name = albums[0].name;  // Could crash if albums empty

// ✅ GOOD
const name = SafeOps.safeArrayGet(albums, 0)?.name ?? 'Unknown';
```

### 4. **Provide Defaults**
```typescript
// ❌ BAD
const rating = metadata.rating;  // Could be undefined

// ✅ GOOD
const rating = SafeOps.safeGet(metadata, 'rating', 0);
```

### 5. **Log Context**
```typescript
// ❌ BAD
console.error('Error:', error);

// ✅ GOOD
ErrorHandler.log('PhotoGridScreen', 'pickPhotos', error, 'error');
```

### 6. **Sanitize User Input**
```typescript
// ❌ BAD
const albumName = userInput;

// ✅ GOOD
const albumName = Validators.sanitizeString(userInput, 100);
```

### 7. **Use Callbacks with Dependencies**
```typescript
// ❌ BAD
const handleClick = () => {
  // Using stale state closure
};

// ✅ GOOD
const handleClick = useCallback(() => {
  // Using current state
}, [dependency]);
```

### 8. **Check State Type**
```typescript
// ❌ BAD
setPhotos([...photos, newPhoto]);  // photos could be wrong type

// ✅ GOOD
setPhotos(prev => {
  if (!Array.isArray(prev)) return [newPhoto];
  return [...prev, newPhoto];
});
```

---

## Testing Error Scenarios

### Test 1: Invalid Photo URI

```typescript
// Manually set invalid URI in PhotoDetailScreen
// Expected: Image shows placeholder, no crash
```

### Test 2: Malformed EXIF Data

```typescript
// Create photo with bad EXIF date
// Expected: Uses current date, logs warning
```

### Test 3: Permission Denied

```typescript
// Deny camera roll permission
// Tap "Import Photos"
// Expected: Alert shown, graceful handling
```

### Test 4: Empty Array Operations

```typescript
// Call SafeOps.safeMap([])
// Expected: Returns [], no error
```

### Test 5: Null/Undefined Nesting

```typescript
// SafeOps.safeGet(null, 'a.b.c')
// Expected: Returns defaultValue, no crash
```

### Test 6: Duplicate Album Names

```typescript
// Try creating two albums with same name
// Expected: Alert shown, second not created
```

### Test 7: XSS Input

```typescript
// Enter "<script>alert('xss')</script>" as album name
// Expected: Sanitized to underscore version
```

### Test 8: Component Error

```typescript
// Manually throw error in render method
// Expected: ErrorBoundary catches, shows error UI
```

---

## Monitoring & Analytics

### Get All Errors
```typescript
const logs = ErrorHandler.getLogs();
console.table(logs);
```

### Get Critical Errors
```typescript
const critical = ErrorHandler.getErrorsBySeverity('critical');
sendToAnalytics(critical);
```

### Error Patterns
```typescript
const errorsByComponent = ErrorHandler.getLogs()
  .reduce((acc, log) => {
    acc[log.component] = (acc[log.component] || 0) + 1;
    return acc;
  }, {});
```

---

## Future Improvements

- [ ] Error tracking service (Sentry, Bugsnag)
- [ ] Crash reporting
- [ ] User feedback for errors
- [ ] Error recovery strategies
- [ ] Network error handling
- [ ] Timeout handling
- [ ] Retry logic
- [ ] Cache invalidation on errors

---

## Conclusion

This defensive error handling system provides:

✅ **Type Safety** - Catch errors at compile time  
✅ **Validation** - Runtime type checking  
✅ **Safe Operations** - Graceful degradation  
✅ **Error Logging** - Context-aware logging  
✅ **Error UI** - User-friendly error handling  

The app now **fails gracefully** instead of crashing, with **clear error messages** and **recovery options**.
