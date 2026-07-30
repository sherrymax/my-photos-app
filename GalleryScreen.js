import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  Platform,
  Button,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { X } from 'lucide-react-native';

export default function GalleryScreen() {
  const [photos, setPhotos] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load photos on mount
  useEffect(() => {
    loadPhotos();
  }, []);

  const loadPhotos = async () => {
    setLoading(true);
    try {
      // For now, show placeholder - will be populated when user imports
      const samplePhotos = [
        { id: '1', uri: null, title: 'Import Photos', empty: true },
      ];
      setPhotos(samplePhotos);
    } catch (error) {
      console.error('Error loading photos:', error);
    }
    setLoading(false);
  };

  const importPhotos = async () => {
    try {
      if (Platform.OS === 'web') {
        // Web implementation - use file input
        const input = document.createElement('input');
        input.type = 'file';
        input.multiple = true;
        input.accept = 'image/*';
        input.onchange = (e) => {
          const files = Array.from(e.target.files);
          const newPhotos = files.map((file, idx) => ({
            id: String(idx),
            uri: URL.createObjectURL(file),
            title: file.name,
            file: file,
          }));
          setPhotos([...photos.filter(p => !p.empty), ...newPhotos]);
        };
        input.click();
      } else {
        // Mobile implementation
        const result = await DocumentPicker.getDocumentAsync({
          type: 'image/*',
          multiple: true,
        });
        if (!result.canceled) {
          const newPhotos = result.assets.map((asset, idx) => ({
            id: String(Date.now() + idx),
            uri: asset.uri,
            title: asset.name,
            size: asset.size,
          }));
          setPhotos([...photos.filter(p => !p.empty), ...newPhotos]);
        }
      }
    } catch (error) {
      console.error('Error importing photos:', error);
    }
  };

  const renderPhotoItem = ({ item }) => {
    if (item.empty) {
      return (
        <TouchableOpacity
          style={styles.emptyCell}
          onPress={importPhotos}
        >
          <View style={styles.emptyContent}>
            <Text style={styles.emptyText}>+</Text>
            <Text style={styles.emptyLabel}>Import Photos</Text>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <TouchableOpacity
        style={styles.photoCell}
        onPress={() => setSelectedPhoto(item)}
      >
        <Image
          source={{ uri: item.uri }}
          style={styles.photoImage}
          resizeMode="cover"
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#007AFF" style={styles.loader} />
      ) : (
        <>
          <FlatList
            data={photos.length === 0 ? [{ id: 'empty', empty: true }] : photos}
            renderItem={renderPhotoItem}
            keyExtractor={(item) => item.id}
            numColumns={3}
            columnWrapperStyle={styles.row}
            scrollEnabled={true}
            contentContainerStyle={styles.listContent}
          />

          {/* Photo Detail Modal */}
          {selectedPhoto && (
            <Modal
              visible={!!selectedPhoto}
              transparent={true}
              animationType="fade"
            >
              <View style={styles.modalOverlay}>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setSelectedPhoto(null)}
                >
                  <X color="#ffffff" size={24} />
                </TouchableOpacity>

                <Image
                  source={{ uri: selectedPhoto.uri }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />

                <View style={styles.photoInfo}>
                  <Text style={styles.photoTitle}>{selectedPhoto.title}</Text>
                  {selectedPhoto.size && (
                    <Text style={styles.photoSize}>
                      Size: {(selectedPhoto.size / 1024 / 1024).toFixed(2)} MB
                    </Text>
                  )}
                </View>
              </View>
            </Modal>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  photoCell: {
    width: '32%',
    aspectRatio: 1,
    marginHorizontal: 2,
    marginVertical: 2,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
  },
  emptyCell: {
    width: '32%',
    aspectRatio: 1,
    marginHorizontal: 2,
    marginVertical: 2,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 32,
    color: '#007AFF',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyLabel: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    right: 20,
    zIndex: 10,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '70%',
    borderRadius: 8,
  },
  photoInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 16,
    borderRadius: 8,
  },
  photoTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  photoSize: {
    color: '#cccccc',
    fontSize: 12,
  },
});
