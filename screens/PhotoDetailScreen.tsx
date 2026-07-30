import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  TextInput,
  Platform,
  SafeAreaView,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';
import Validators from '../utils/validators';
import SafeOps from '../utils/safeOps';
import * as photoService from '../photoService';

interface PhotoDetailRouteParams {
  id?: string;
  uri?: string;
  title?: string;
  metadata?: {
    keywords?: string[];
    rating?: number;
    description?: string;
  };
  source?: 'grid' | 'timeline' | 'album';
  sourceData?: {
    currentPage?: number;
    albumId?: string;
    monthKey?: string;
  };
}

interface PhotoDetailProps {
  route: {
    params?: PhotoDetailRouteParams;
  };
  navigation: any;
}

export default function PhotoDetailScreen({ route, navigation }: PhotoDetailProps) {
  // Safely extract and validate route params
  const params = SafeOps.safeGet<PhotoDetailRouteParams>(route, 'params', {});
  const uri = params.uri && (typeof params.uri === 'string') ? params.uri : '';
  const title = Validators.sanitizeString(params.title || 'Photo', 100);
  const source = params.source || 'grid';
  const sourceData = params.sourceData || {};
  
  // Validate and parse metadata
  const metadata = Validators.isValidMetadata(params.metadata) ? params.metadata : undefined;
  
  const [showMetadata, setShowMetadata] = useState(false);
  const [description, setDescription] = useState(
    Validators.sanitizeString(metadata?.description || '', 1000)
  );
  const [rating, setRating] = useState(
    Validators.isValidRating(metadata?.rating) ? metadata!.rating : 0
  );
  const [keywords, setKeywords] = useState(
    Array.isArray(metadata?.keywords) ? metadata!.keywords.join(', ') : ''
  );
  const [isSaving, setIsSaving] = useState(false);
  const [albums, setAlbums] = useState<any[]>([]);
  const [showAlbumModal, setShowAlbumModal] = useState(false);
  const [loadingAlbums, setLoadingAlbums] = useState(false);
  const [isAddingToAlbum, setIsAddingToAlbum] = useState(false);

  const handleSave = useCallback(async () => {
    setIsSaving(true);
    try {
      // Validate photo ID exists
      if (!params?.id) {
        ErrorHandler.log('PhotoDetailScreen', 'handleSave', 'Photo ID missing', 'error');
        Alert.alert('Error', 'Photo ID is missing. Cannot save metadata.');
        setIsSaving(false);
        return;
      }

      // Validate inputs before saving
      if (!Validators.isValidString(description, 0, 1000)) {
        ErrorHandler.log('PhotoDetailScreen', 'handleSave', 'Invalid description', 'warning');
        Alert.alert('Validation Error', 'Description is too long (max 1000 characters)');
        setIsSaving(false);
        return;
      }

      if (!Validators.isValidRating(rating)) {
        ErrorHandler.log('PhotoDetailScreen', 'handleSave', 'Invalid rating', 'warning');
        Alert.alert('Validation Error', 'Rating must be between 0 and 5');
        setIsSaving(false);
        return;
      }

      // Parse keywords
      const keywordArray = Validators.sanitizeString(keywords)
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k.length > 0 && k.length <= 50);

      if (keywordArray.length > 50) {
        ErrorHandler.log('PhotoDetailScreen', 'handleSave', 'Too many keywords', 'warning');
        Alert.alert('Validation Error', 'Too many keywords (max 50)');
        setIsSaving(false);
        return;
      }

      const metadataToSave = {
        description: Validators.sanitizeString(description),
        rating: Validators.parseSafeInt(rating, 0),
        keywords: keywordArray,
      };

      ErrorHandler.log(
        'PhotoDetailScreen',
        'handleSave',
        `Saving metadata for photo ${params.id}: ${SafeOps.safeStringify(metadataToSave)}`,
        'info'
      );

      // Load current photos
      const currentPhotos = await photoService.loadPhotos();

      // Update metadata for this photo
      await photoService.updatePhotoMetadata(params.id, metadataToSave, currentPhotos);

      Alert.alert('Success', 'Metadata saved successfully!', [{ text: 'OK' }]);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log('PhotoDetailScreen', 'handleSave', errorMessage, 'error');
      Alert.alert('Error', 'Failed to save metadata. Please try again.');
    } finally {
      setIsSaving(false);
    }
  }, [description, rating, keywords, params?.id]);

  const handleImageError = useCallback((error: any) => {
    const errorMsg = error?.message || 'Unknown image error';
    ErrorHandler.log('PhotoDetailScreen', 'handleImageError', errorMsg, 'warning');
  }, []);

  const handleDescriptionChange = useCallback((text: string) => {
    const sanitized = Validators.sanitizeString(text, 1000);
    setDescription(sanitized);
  }, []);

  const handleKeywordsChange = useCallback((text: string) => {
    const sanitized = Validators.sanitizeString(text, 500);
    setKeywords(sanitized);
  }, []);

  const handleRatingChange = useCallback((newRating: number) => {
    if (Validators.isValidRating(newRating)) {
      setRating(newRating);
    }
  }, []);

  const loadAlbums = useCallback(async () => {
    setLoadingAlbums(true);
    try {
      const fetchedAlbums = await photoService.getAlbums();
      if (Array.isArray(fetchedAlbums)) {
        setAlbums(fetchedAlbums);
      }
    } catch (error) {
      ErrorHandler.log('PhotoDetailScreen', 'loadAlbums', error, 'error');
    } finally {
      setLoadingAlbums(false);
    }
  }, []);

  const handleAddToAlbum = useCallback(async (albumId: string) => {
    if (!params?.id) {
      Alert.alert('Error', 'Photo ID is missing');
      return;
    }

    setIsAddingToAlbum(true);
    try {
      await photoService.addPhotosToAlbum(albumId, [params.id]);

      ErrorHandler.log(
        'PhotoDetailScreen',
        'handleAddToAlbum',
        `Added photo to album: ${albumId}`,
        'info'
      );

      Alert.alert('Success', 'Photo added to album!', [{ text: 'OK' }]);
      setShowAlbumModal(false);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log('PhotoDetailScreen', 'handleAddToAlbum', errorMsg, 'error');
      Alert.alert('Error', 'Failed to add photo to album');
    } finally {
      setIsAddingToAlbum(false);
    }
  }, [params?.id]);

  const handleShowAlbumModal = useCallback(async () => {
    setShowAlbumModal(true);
    await loadAlbums();
  }, [loadAlbums]);

  const handleBackPress = useCallback(() => {
    if (source === 'grid' && sourceData.currentPage) {
      // Navigate back to grid with the specific page
      navigation.navigate('Home', {
        screen: 'PhotoGrid',
        params: { targetPage: sourceData.currentPage },
      });
    } else if (source === 'timeline') {
      // Navigate back to timeline
      navigation.navigate('Home', {
        screen: 'Timeline',
      });
    } else {
      // Default back action
      navigation.goBack();
    }
    ErrorHandler.log('PhotoDetailScreen', 'handleBackPress', `Navigated back from ${source}`, 'info');
  }, [navigation, source, sourceData]);

  const renderStars = useCallback(() => {
    return (
      <View style={styles.starsContainer}>
        {[1, 2, 3, 4, 5].map((star) => (
          <TouchableOpacity
            key={star}
            onPress={() => handleRatingChange(star)}
            disabled={isSaving}
          >
            <Ionicons
              name={star <= rating ? 'star' : 'star-outline'}
              size={28}
              color={star <= rating ? '#FFD700' : '#ccc'}
            />
          </TouchableOpacity>
        ))}
      </View>
    );
  }, [rating, isSaving, handleRatingChange]);

  useEffect(() => {
    navigation.setOptions({
      headerShown: true,
      headerTitle: title,
      headerBackVisible: true,
    });
  }, [navigation, title]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageContainer}>
          {uri ? (
            <Image
              source={{ uri }}
              style={styles.image}
              resizeMode="contain"
              onError={handleImageError}
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Ionicons name="image-outline" size={64} color="#ccc" />
              <Text style={styles.placeholderText}>No image</Text>
            </View>
          )}
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.title}>{title}</Text>

          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setShowMetadata(!showMetadata)}
          >
            <Ionicons name="information-circle-outline" size={20} color="#007AFF" />
            <Text style={styles.toggleButtonText}>
              {showMetadata ? 'Hide Details' : 'Show Details'}
            </Text>
            <Ionicons
              name={showMetadata ? 'chevron-up' : 'chevron-down'}
              size={20}
              color="#007AFF"
            />
          </TouchableOpacity>

          {showMetadata && (
            <View style={styles.metadataSection}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Rating</Text>
                {renderStars()}
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.textInput, isSaving && styles.disabledInput]}
                  placeholder="Add a description..."
                  value={description}
                  onChangeText={handleDescriptionChange}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor="#ccc"
                  maxLength={1000}
                  editable={!isSaving}
                />
                <Text style={styles.characterCount}>
                  {description.length}/1000
                </Text>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Keywords/Tags</Text>
                <TextInput
                  style={[styles.textInput, isSaving && styles.disabledInput]}
                  placeholder="Separate with commas..."
                  value={keywords}
                  onChangeText={handleKeywordsChange}
                  placeholderTextColor="#ccc"
                  maxLength={500}
                  editable={!isSaving}
                />
                <Text style={styles.characterCount}>
                  {keywords.length}/500
                </Text>
              </View>

              <TouchableOpacity
                style={[styles.saveButton, isSaving && styles.disabledButton]}
                onPress={handleSave}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text style={styles.saveButtonText}>Saving...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="checkmark" size={20} color="#fff" />
                    <Text style={styles.saveButtonText}>Save Metadata</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.actionBar}>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-social-outline" size={24} color="#007AFF" />
          <Text style={styles.actionLabel}>Share</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleShowAlbumModal}>
          <Ionicons name="albums-outline" size={24} color="#007AFF" />
          <Text style={styles.actionLabel}>Add to Album</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="trash-outline" size={24} color="#FF3B30" />
          <Text style={styles.actionLabel}>Delete</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showAlbumModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAlbumModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.albumModalContent}>
            <View style={styles.albumModalHeader}>
              <Text style={styles.albumModalTitle}>Add to Album</Text>
              <TouchableOpacity onPress={() => setShowAlbumModal(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            {loadingAlbums ? (
              <View style={styles.albumModalLoading}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.albumModalLoadingText}>Loading albums...</Text>
              </View>
            ) : albums.length === 0 ? (
              <View style={styles.albumModalEmpty}>
                <Ionicons name="albums-outline" size={48} color="#ccc" />
                <Text style={styles.albumModalEmptyText}>No albums available</Text>
                <Text style={styles.albumModalEmptySubtext}>Create an album first</Text>
              </View>
            ) : (
              <FlatList
                data={albums}
                renderItem={({ item: album }) => (
                  <TouchableOpacity
                    style={styles.albumListItem}
                    onPress={() => handleAddToAlbum(album.id)}
                    disabled={isAddingToAlbum}
                  >
                    <View style={styles.albumItemContent}>
                      <Text style={styles.albumItemName}>{album.name}</Text>
                      <Text style={styles.albumItemCount}>
                        {album.photos ? album.photos.length : 0} photos
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#ccc" />
                  </TouchableOpacity>
                )}
                keyExtractor={(item) => item.id}
                scrollEnabled={true}
                nestedScrollEnabled={true}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContent: {
    flexGrow: 1,
  },
  imageContainer: {
    width: '100%',
    height: 350,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholderContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
  },
  placeholderText: {
    fontSize: 16,
    color: '#ccc',
    marginTop: 12,
  },
  infoContainer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  toggleButtonText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    flex: 1,
  },
  metadataSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  fieldGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#000',
    backgroundColor: '#f9f9f9',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  saveButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledInput: {
    opacity: 0.6,
  },
  disabledButton: {
    opacity: 0.6,
  },
  characterCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  actionBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingTop: 12,
    paddingBottom: 12,
    justifyContent: 'space-around',
    backgroundColor: '#f9f9f9',
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionLabel: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  albumModalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
    paddingTop: 16,
  },
  albumModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  albumModalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  albumModalLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  albumModalLoadingText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
  },
  albumModalEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  albumModalEmptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  albumModalEmptySubtext: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 8,
  },
  albumListItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  albumItemContent: {
    flex: 1,
  },
  albumItemName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  albumItemCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});
