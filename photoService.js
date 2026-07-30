import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Photo Service
 * Handles all photo-related operations: loading, saving, grouping, searching
 */

// Storage keys
const STORAGE_KEYS = {
  PHOTOS: 'app_photos',
  ALBUMS: 'app_albums',
  METADATA: 'app_metadata',
};

/**
 * Save photos to local storage
 */
export const savePhotos = async (photos) => {
  try {
    const photoData = photos.map(photo => ({
      id: photo.id,
      uri: photo.uri,
      title: photo.title,
      size: photo.size,
      createdAt: photo.createdAt || new Date().toISOString(),
      metadata: photo.metadata || {},
    }));
    await AsyncStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photoData));
    return true;
  } catch (error) {
    console.error('Error saving photos:', error);
    return false;
  }
};

/**
 * Load photos from local storage
 */
export const loadPhotos = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.PHOTOS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading photos:', error);
    return [];
  }
};

/**
 * Group photos by date
 * Returns object with dates as keys and photo arrays as values
 */
export const groupPhotosByDate = (photos) => {
  const grouped = {};

  photos.forEach(photo => {
    const date = new Date(photo.createdAt);
    const dateKey = date.toISOString().split('T')[0]; // YYYY-MM-DD
    
    if (!grouped[dateKey]) {
      grouped[dateKey] = [];
    }
    grouped[dateKey].push(photo);
  });

  // Sort dates in descending order (newest first)
  const sorted = {};
  Object.keys(grouped)
    .sort((a, b) => new Date(b) - new Date(a))
    .forEach(key => {
      sorted[key] = grouped[key];
    });

  return sorted;
};

/**
 * Group photos by time period
 */
export const groupPhotosByPeriod = (photos) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const thisWeek = new Date(today);
  thisWeek.setDate(today.getDate() - today.getDay());

  const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const periods = {
    'Today': [],
    'This Week': [],
    'This Month': [],
    'Older': [],
  };

  photos.forEach(photo => {
    const photoDate = new Date(photo.createdAt);
    photoDate.setHours(0, 0, 0, 0);

    if (photoDate.getTime() === today.getTime()) {
      periods['Today'].push(photo);
    } else if (photoDate >= thisWeek && photoDate < today) {
      periods['This Week'].push(photo);
    } else if (photoDate >= thisMonth && photoDate < today) {
      periods['This Month'].push(photo);
    } else {
      periods['Older'].push(photo);
    }
  });

  // Remove empty periods
  return Object.fromEntries(
    Object.entries(periods).filter(([_, photos]) => photos.length > 0)
  );
};

/**
 * Search photos by query
 * Searches in title, metadata, keywords, and description
 */
export const searchPhotos = (photos, query) => {
  if (!query || query.trim() === '') {
    return photos;
  }

  const lowerQuery = query.toLowerCase();

  return photos.filter(photo => {
    const title = (photo.title || '').toLowerCase();
    const keywords = (photo.metadata?.keywords || [])
      .join(' ')
      .toLowerCase();
    const description = (photo.metadata?.description || '').toLowerCase();
    const location = (photo.metadata?.location || '').toLowerCase();

    return (
      title.includes(lowerQuery) ||
      keywords.includes(lowerQuery) ||
      description.includes(lowerQuery) ||
      location.includes(lowerQuery)
    );
  });
};

/**
 * Filter photos by date range
 */
export const filterPhotosByDate = (photos, startDate, endDate) => {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();

  return photos.filter(photo => {
    const photoTime = new Date(photo.createdAt).getTime();
    return photoTime >= start && photoTime <= end;
  });
};

/**
 * Filter photos by rating
 */
export const filterPhotosByRating = (photos, minRating) => {
  return photos.filter(
    photo => (photo.metadata?.rating || 0) >= minRating
  );
};

/**
 * Get photo statistics
 */
export const getPhotoStats = (photos) => {
  const stats = {
    total: photos.length,
    byDate: {},
    byRating: { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    totalSize: 0,
  };

  photos.forEach(photo => {
    // Count by date
    const date = new Date(photo.createdAt).toISOString().split('T')[0];
    stats.byDate[date] = (stats.byDate[date] || 0) + 1;

    // Count by rating
    const rating = photo.metadata?.rating || 0;
    stats.byRating[rating]++;

    // Total size
    stats.totalSize += photo.size || 0;
  });

  return stats;
};

/**
 * Delete a photo
 */
export const deletePhoto = async (photoId, photos) => {
  const updated = photos.filter(p => p.id !== photoId);
  await savePhotos(updated);
  return updated;
};

/**
 * Update photo metadata
 */
export const updatePhotoMetadata = async (photoId, metadata, photos) => {
  const updated = photos.map(photo =>
    photo.id === photoId
      ? { ...photo, metadata: { ...photo.metadata, ...metadata } }
      : photo
  );
  await savePhotos(updated);
  return updated;
};

/**
 * Create a new album
 */
export const createAlbum = async (name) => {
  try {
    const albums = await AsyncStorage.getItem(STORAGE_KEYS.ALBUMS);
    const albumList = albums ? JSON.parse(albums) : [];

    const newAlbum = {
      id: String(Date.now()),
      name,
      photos: [],
      createdAt: new Date().toISOString(),
    };

    albumList.push(newAlbum);
    await AsyncStorage.setItem(STORAGE_KEYS.ALBUMS, JSON.stringify(albumList));
    return newAlbum;
  } catch (error) {
    console.error('Error creating album:', error);
    return null;
  }
};

/**
 * Get all albums
 */
export const getAlbums = async () => {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEYS.ALBUMS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading albums:', error);
    return [];
  }
};

/**
 * Add photos to album
 */
export const addPhotosToAlbum = async (albumId, photoIds) => {
  try {
    const albums = await getAlbums();
    const updated = albums.map(album =>
      album.id === albumId
        ? { ...album, photos: [...new Set([...album.photos, ...photoIds])] }
        : album
    );
    await AsyncStorage.setItem(STORAGE_KEYS.ALBUMS, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error adding photos to album:', error);
    return [];
  }
};

/**
 * Remove photos from album
 */
export const removePhotosFromAlbum = async (albumId, photoIds) => {
  try {
    const albums = await getAlbums();
    const updated = albums.map(album =>
      album.id === albumId
        ? {
            ...album,
            photos: album.photos.filter(id => !photoIds.includes(id)),
          }
        : album
    );
    await AsyncStorage.setItem(STORAGE_KEYS.ALBUMS, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.error('Error removing photos from album:', error);
    return [];
  }
};
