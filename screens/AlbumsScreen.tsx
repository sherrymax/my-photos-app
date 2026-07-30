import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';
import Validators from '../utils/validators';
import SafeOps from '../utils/safeOps';
import * as photoService from '../photoService';

interface Album {
  id: string;
  name: string;
  count: number;
  thumbnail?: string;
  createdAt: Date;
}

export default function AlbumsScreen({ navigation }) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const fetchedAlbums = await photoService.getAlbums();

      if (!Array.isArray(fetchedAlbums) || fetchedAlbums.length === 0) {
        setAlbums([]);
        return;
      }

      // Convert fetched albums to Album interface
      const formattedAlbums: Album[] = fetchedAlbums.map((album: any) => ({
        id: album.id,
        name: album.name,
        count: album.photos ? album.photos.length : 0,
        thumbnail: album.thumbnail,
        createdAt: new Date(album.createdAt || new Date()),
      }));

      setAlbums(formattedAlbums);
      ErrorHandler.log('AlbumsScreen', 'loadAlbums', `Loaded ${formattedAlbums.length} albums`, 'info');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load albums';
      setError(errorMessage);
      ErrorHandler.log('AlbumsScreen', 'loadAlbums', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadAlbums();
    }, [loadAlbums])
  );

  const handleCreateAlbum = useCallback(async () => {
    try {
      setIsCreating(true);

      // Validate album name
      const sanitizedName = Validators.sanitizeString(newAlbumName, 100);

      if (!Validators.isValidString(sanitizedName, 1, 100)) {
        ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', 'Invalid album name', 'warning');
        Alert.alert(
          'Invalid Name',
          'Album name must be between 1 and 100 characters.',
          [{ text: 'OK' }]
        );
        setIsCreating(false);
        return;
      }

      // Check if album with same name already exists
      const existingAlbum = SafeOps.safeFind(
        albums,
        (a) => a.name.toLowerCase() === sanitizedName.toLowerCase()
      );

      if (existingAlbum) {
        ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', 'Album already exists', 'warning');
        Alert.alert(
          'Duplicate Album',
          `An album named "${sanitizedName}" already exists.`,
          [{ text: 'OK' }]
        );
        setIsCreating(false);
        return;
      }

      // Create album in backend
      const createdAlbum = await photoService.createAlbum(sanitizedName);

      if (!createdAlbum) {
        throw new Error('Failed to create album');
      }

      // Update state with new album
      const newAlbum: Album = {
        id: createdAlbum.id,
        name: createdAlbum.name,
        count: 0,
        createdAt: new Date(createdAlbum.createdAt || new Date()),
      };

      setAlbums((prevAlbums) => {
        if (!Array.isArray(prevAlbums)) {
          return [newAlbum];
        }
        return [...prevAlbums, newAlbum];
      });

      ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', `Created album: ${sanitizedName}`, 'info');

      setNewAlbumName('');
      setShowCreateModal(false);
      Alert.alert('Success', `Album "${sanitizedName}" created!`, [{ text: 'OK' }]);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log('AlbumsScreen', 'handleCreateAlbum', errorMsg, 'error');
      Alert.alert(
        'Error',
        'Failed to create album. Please try again.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsCreating(false);
    }
  }, [newAlbumName, albums]);

  const handleDeleteAlbum = useCallback((albumId: string) => {
    try {
      // Validate album ID
      if (!Validators.isValidString(albumId)) {
        ErrorHandler.log('AlbumsScreen', 'handleDeleteAlbum', 'Invalid album ID', 'warning');
        return;
      }

      // Find album to show in confirmation
      const albumToDelete = SafeOps.safeFind(albums, (a) => a.id === albumId);
      if (!albumToDelete) {
        ErrorHandler.log('AlbumsScreen', 'handleDeleteAlbum', 'Album not found', 'warning');
        return;
      }

      Alert.alert(
        'Delete Album',
        `Are you sure you want to delete "${albumToDelete.name}"? This will not delete the photos.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              try {
                setAlbums((prevAlbums) => {
                  if (!Array.isArray(prevAlbums)) {
                    return [];
                  }
                  return prevAlbums.filter((a) => a.id !== albumId);
                });

                ErrorHandler.log(
                  'AlbumsScreen',
                  'handleDeleteAlbum',
                  `Deleted album: ${albumToDelete.name}`,
                  'info'
                );

                Alert.alert('Success', 'Album deleted!', [{ text: 'OK' }]);
              } catch (error) {
                ErrorHandler.log('AlbumsScreen', 'handleDeleteAlbum', error, 'error');
                Alert.alert('Error', 'Failed to delete album', [{ text: 'OK' }]);
              }
            },
          },
        ]
      );
    } catch (error) {
      ErrorHandler.log('AlbumsScreen', 'handleDeleteAlbum', error, 'error');
      Alert.alert('Error', 'An error occurred while deleting the album', [{ text: 'OK' }]);
    }
  }, [albums]);

  const renderAlbumItem = ({ item }: { item: Album }) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() =>
        navigation.navigate('AlbumDetail', {
          albumId: item.id,
          albumName: item.name,
        })
      }
    >
      <Image
        source={{ uri: item.thumbnail }}
        style={styles.albumThumbnail}
      />
      <View style={styles.albumInfo}>
        <Text style={styles.albumName} numberOfLines={2}>
          {item.name}
        </Text>
        <Text style={styles.albumCount}>{item.count} photos</Text>
      </View>
      <TouchableOpacity
        onPress={() => handleDeleteAlbum(item.id)}
        style={styles.deleteButton}
      >
        <Ionicons name="close-circle-outline" size={24} color="#FF3B30" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Loading albums...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
          <Text style={styles.emptyText}>Error Loading Albums</Text>
          <Text style={styles.emptySubtext}>{error}</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={loadAlbums}
          >
            <Ionicons name="refresh" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : albums.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="albums-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No albums yet</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Create Album</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={albums}
            renderItem={renderAlbumItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
          />
          <TouchableOpacity
            style={styles.floatingButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Ionicons name="add" size={28} color="#fff" />
          </TouchableOpacity>
        </>
      )}

      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Album</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
              >
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Album name"
              value={newAlbumName}
              onChangeText={setNewAlbumName}
              placeholderTextColor="#ccc"
            />

            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleCreateAlbum}
            >
              <Text style={styles.confirmButtonText}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  listContent: {
    padding: 16,
  },
  albumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  albumThumbnail: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#e0e0e0',
  },
  albumInfo: {
    flex: 1,
  },
  albumName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  albumCount: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginVertical: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  createButton: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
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
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 16,
    backgroundColor: '#f9f9f9',
    color: '#000',
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
