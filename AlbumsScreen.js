import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
} from 'react-native';
import { Plus, X } from 'lucide-react-native';

export default function AlbumsScreen() {
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');

  const createAlbum = () => {
    if (newAlbumName.trim()) {
      const newAlbum = {
        id: String(Date.now()),
        name: newAlbumName,
        photos: [],
        coverImage: null,
      };
      setAlbums([...albums, newAlbum]);
      setNewAlbumName('');
      setShowCreateModal(false);
    }
  };

  const renderAlbumItem = ({ item }) => (
    <TouchableOpacity
      style={styles.albumCard}
      onPress={() => setSelectedAlbum(item)}
    >
      {item.coverImage ? (
        <Image
          source={{ uri: item.coverImage }}
          style={styles.albumCover}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.albumCover, styles.placeholderCover]}>
          <Text style={styles.placeholderText}>📷</Text>
        </View>
      )}
      <View style={styles.albumInfo}>
        <Text style={styles.albumName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.photoCount}>
          {item.photos.length} photos
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header with Create Button */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Albums</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setShowCreateModal(true)}
        >
          <Plus size={24} color="#007AFF" />
        </TouchableOpacity>
      </View>

      {/* Albums List */}
      {albums.length > 0 ? (
        <FlatList
          data={albums}
          renderItem={renderAlbumItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={styles.emptyText}>No albums yet</Text>
          <Text style={styles.emptySubText}>
            Create an album to organize your photos
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setShowCreateModal(true)}
          >
            <Plus size={20} color="#ffffff" />
            <Text style={styles.emptyButtonText}>Create Album</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Create Album Modal */}
      <Modal
        visible={showCreateModal}
        transparent={true}
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Album</Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
              >
                <X size={24} color="#333333" />
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Album name"
              placeholderTextColor="#999999"
              value={newAlbumName}
              onChangeText={setNewAlbumName}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.createButtonPrimary]}
                onPress={createAlbum}
              >
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Album Detail Modal */}
      {selectedAlbum && (
        <Modal
          visible={!!selectedAlbum}
          transparent={true}
          animationType="slide"
        >
          <View style={styles.container}>
            <View style={styles.detailHeader}>
              <TouchableOpacity onPress={() => setSelectedAlbum(null)}>
                <X size={24} color="#333333" />
              </TouchableOpacity>
              <Text style={styles.detailTitle}>{selectedAlbum.name}</Text>
              <View style={{ width: 24 }} />
            </View>

            {selectedAlbum.photos.length > 0 ? (
              <FlatList
                data={selectedAlbum.photos}
                renderItem={({ item }) => (
                  <Image
                    source={{ uri: item }}
                    style={styles.detailPhoto}
                  />
                )}
                keyExtractor={(item, idx) => String(idx)}
                numColumns={3}
              />
            ) : (
              <View style={styles.emptyAlbumState}>
                <Text style={styles.emptyIcon}>📸</Text>
                <Text style={styles.emptyText}>No photos in this album</Text>
                <Text style={styles.emptySubText}>
                  Add photos from your gallery
                </Text>
              </View>
            )}
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  createButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  albumCard: {
    width: '48%',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    overflow: 'hidden',
  },
  albumCover: {
    width: '100%',
    height: 150,
    backgroundColor: '#e0e0e0',
  },
  placeholderCover: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 48,
  },
  albumInfo: {
    padding: 12,
  },
  albumName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333333',
    marginBottom: 4,
  },
  photoCount: {
    fontSize: 12,
    color: '#999999',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 13,
    color: '#999999',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    alignItems: 'center',
  },
  emptyButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    marginLeft: 8,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    width: '80%',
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
    color: '#333333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 20,
    fontSize: 14,
    color: '#333333',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666666',
    fontWeight: '500',
  },
  createButtonPrimary: {
    backgroundColor: '#007AFF',
  },
  createButtonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  // Detail view styles
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333333',
  },
  detailPhoto: {
    width: '33.33%',
    aspectRatio: 1,
  },
  emptyAlbumState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
