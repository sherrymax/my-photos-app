import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Text,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';
import Validators from '../utils/validators';
import SafeOps from '../utils/safeOps';
import { parseXMP, mergeMetadata, extractMetadataFromPath } from '../xmpParser';
import apiService from '../services/apiService';

interface Photo {
  id: string;
  uri: string;
  name: string;
  filePath: string;
  size: number;
  createdAt: string;
  metadata?: {
    keywords?: string[];
    rating?: number;
    description?: string;
  };
}

export default function PhotoGridScreen({ navigation }) {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isUploadingMultiple, setIsUploadingMultiple] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const PHOTOS_PER_PAGE = 50;

  useEffect(() => {
    requestPermissions();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [])
  );

  const requestPermissions = async () => {
    if (Platform.OS !== 'web') {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission to access camera roll is required!');
      }
    }
  };

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Loading first page of photos...');
      const result = await apiService.getPhotosPaginated(1, PHOTOS_PER_PAGE);

      console.log(`Backend returned: ${result.photos.length} photos, ${result.total} total, ${result.totalPages} pages`);

      setPhotos(result.photos as Photo[]);
      setCurrentPage(1);
      setTotalPages(result.totalPages);

      ErrorHandler.log(
        'PhotoGridScreen',
        'loadPhotos',
        `Loaded page 1: ${result.photos.length} photos (${result.total} total)`,
        'info'
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load photos';
      console.error('Error loading photos:', errorMessage);
      setError(errorMessage);
      ErrorHandler.log('PhotoGridScreen', 'loadPhotos', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMorePhotos = useCallback(async () => {
    if (isLoadingMore || currentPage >= totalPages) return;

    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      console.log(`Loading page ${nextPage}...`);

      const result = await apiService.getPhotosPaginated(nextPage, PHOTOS_PER_PAGE);

      console.log(`Page ${nextPage}: Got ${result.photos.length} more photos`);

      setPhotos((prev) => [...prev, ...result.photos]);
      setCurrentPage(nextPage);

      ErrorHandler.log(
        'PhotoGridScreen',
        'loadMorePhotos',
        `Loaded page ${nextPage}: ${result.photos.length} photos`,
        'info'
      );
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load more photos';
      console.error('Error loading more photos:', errorMessage);
      ErrorHandler.log('PhotoGridScreen', 'loadMorePhotos', errorMessage, 'error');
    } finally {
      setIsLoadingMore(false);
    }
  }, [currentPage, totalPages, isLoadingMore]);

  const detectAndParseXMP = async (imageUri: string, fileName: string) => {
    try {
      const pathMetadata = extractMetadataFromPath(imageUri);

      // Try common XMP sidecar naming patterns
      const xmpPatterns = [
        `${imageUri}.xmp`,
        imageUri.replace(/\.[^.]+$/, '.xmp'),
      ];

      for (const xmpPath of xmpPatterns) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(xmpPath);
          if (fileInfo.exists) {
            const xmpContent = await FileSystem.readAsStringAsync(xmpPath);
            const xmpMetadata = parseXMP(xmpContent);
            const merged = mergeMetadata(xmpMetadata, pathMetadata);

            ErrorHandler.log(
              'PhotoGridScreen',
              'detectAndParseXMP',
              `XMP found and parsed for ${fileName}`,
              'info'
            );

            return merged;
          }
        } catch (e) {
          // Try next pattern
          continue;
        }
      }

      // No XMP found, return path-extracted metadata
      return pathMetadata;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log(
        'PhotoGridScreen',
        'detectAndParseXMP',
        `Error parsing XMP for ${fileName}: ${errorMsg}`,
        'warning'
      );
      return {};
    }
  };

  const pickPhotos = useCallback(async () => {
    setIsUploadingMultiple(true);
    try {
      const permStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permStatus.granted) {
        ErrorHandler.log('PhotoGridScreen', 'pickPhotos', 'Permission denied by user', 'warning');
        Alert.alert(
          'Permission Denied',
          'This app needs permission to access your photos.',
          [{ text: 'OK' }]
        );
        setIsUploadingMultiple(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultiple: true,
        quality: 1,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setIsUploadingMultiple(false);
        return;
      }

      // Convert assets to File objects for upload
      const files: File[] = [];
      for (const asset of result.assets) {
        if (!asset.uri || !asset.fileName) continue;

        try {
          const fileData = await FileSystem.readAsStringAsync(asset.uri, {
            encoding: FileSystem.EncodingType.Base64,
          });

          const file = new File(
            [Uint8Array.from(atob(fileData), c => c.charCodeAt(0))],
            asset.fileName,
            { type: 'image/*' }
          );
          files.push(file);
        } catch (e) {
          ErrorHandler.log('PhotoGridScreen', 'pickPhotos', `Failed to read file: ${asset.fileName}`, 'warning');
        }
      }

      if (files.length === 0) {
        Alert.alert('Error', 'Failed to read selected photos.');
        setIsUploadingMultiple(false);
        return;
      }

      // Upload photos to backend
      const uploadResult = await apiService.uploadPhotos(
        files,
        (loaded, total) => {
          const percent = Math.round((loaded / total) * 100);
          console.log(`Upload progress: ${percent}%`);
        }
      );

      if (uploadResult.success && uploadResult.uploaded > 0) {
        ErrorHandler.log('PhotoGridScreen', 'pickPhotos', `Uploaded ${uploadResult.uploaded} photos`, 'info');
        Alert.alert('Success', `Uploaded ${uploadResult.uploaded} photos!`, [
          { text: 'OK', onPress: loadPhotos },
        ]);
      } else if (uploadResult.failed > 0) {
        Alert.alert(
          'Partial Upload',
          `Uploaded ${uploadResult.uploaded} of ${files.length} photos`,
          [{ text: 'OK', onPress: loadPhotos }]
        );
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log('PhotoGridScreen', 'pickPhotos', errorMessage, 'error');
      Alert.alert('Upload Failed', 'Make sure the backend is running on localhost:5000');
    } finally {
      setIsUploadingMultiple(false);
    }
  }, [loadPhotos]);

  const handlePhotoPress = (photo: Photo) => {
    navigation.navigate('PhotoDetail', {
      id: photo.id,
      uri: photo.uri,
      title: photo.name,
      metadata: photo.metadata || {},
    });
  };

  const renderPhotoItem = ({ item }: { item: Photo }) => (
    <TouchableOpacity
      style={styles.photoContainer}
      onPress={() => handlePhotoPress(item)}
    >
      <Image source={{ uri: item.uri }} style={styles.photo} />
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#007AFF" />
        <Text style={styles.footerText}>Loading more...</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {loading && photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Loading photos...</Text>
          <Text style={styles.emptySubtext}>This may take a moment...</Text>
        </View>
      ) : error && photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
          <Text style={styles.emptyText}>Error Loading Photos</Text>
          <Text style={styles.emptySubtext}>{error}</Text>
          <TouchableOpacity
            style={styles.importButton}
            onPress={loadPhotos}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.importButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="images-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No photos found</Text>
          <Text style={styles.emptySubtext}>Add photos from your library</Text>
          <TouchableOpacity
            style={styles.importButton}
            onPress={pickPhotos}
            disabled={isUploadingMultiple}
          >
            <Ionicons name="cloud-upload" size={20} color="#fff" />
            <Text style={styles.importButtonText}>
              {isUploadingMultiple ? 'Uploading...' : 'Import Photos'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={photos}
            renderItem={renderPhotoItem}
            keyExtractor={(item) => item.id}
            numColumns={3}
            columnWrapperStyle={styles.columnWrapper}
            contentContainerStyle={styles.listContent}
            onEndReached={loadMorePhotos}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
            refreshing={loading}
            onRefresh={loadPhotos}
            maxToRenderPerBatch={30}
            updateCellsBatchingPeriod={50}
            initialNumToRender={30}
          />
          <TouchableOpacity
            style={[
              styles.floatingButton,
              isUploadingMultiple && styles.floatingButtonDisabled,
            ]}
            onPress={pickPhotos}
            disabled={isUploadingMultiple}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    color: '#000',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    marginBottom: 24,
  },
  importButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    gap: 8,
  },
  importButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  listContent: {
    paddingBottom: 80,
  },
  photoContainer: {
    flex: 1,
    aspectRatio: 1,
    margin: 2,
    borderRadius: 4,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  floatingButtonDisabled: {
    opacity: 0.6,
  },
  footer: {
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerText: {
    marginTop: 10,
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
});
