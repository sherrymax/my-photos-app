import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { Search, X } from 'lucide-react-native';

export default function SearchScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const handleSearch = (query) => {
    setSearchQuery(query);
    // Implement search logic here
    // Will search through keywords, tags, descriptions from .xmp files
    if (query.length > 0) {
      // Placeholder: show results
      setSearchResults([]);
    }
  };

  const renderPhotoItem = ({ item }) => (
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

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Search size={20} color="#999999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by keywords, tags..."
          placeholderTextColor="#999999"
          value={searchQuery}
          onChangeText={handleSearch}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <X size={20} color="#999999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Filters */}
      <View style={styles.filtersContainer}>
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterText}>All Photos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterText}>By Date</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterText}>By Tag</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {searchQuery.length > 0 ? (
        <FlatList
          data={searchResults}
          renderItem={renderPhotoItem}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No photos found</Text>
              <Text style={styles.emptySubText}>
                Try searching for keywords or tags
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.emptyState}>
          <Search size={48} color="#cccccc" style={{ marginBottom: 12 }} />
          <Text style={styles.emptyText}>Start searching</Text>
          <Text style={styles.emptySubText}>
            Search photos by keywords, location, date, or custom tags
          </Text>
        </View>
      )}

      {/* Photo Detail Modal */}
      {selectedPhoto && (
        <Modal visible={!!selectedPhoto} transparent={true} animationType="fade">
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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f5f5f5',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ffffff',
    borderRadius: 6,
    fontSize: 14,
    color: '#333333',
  },
  filtersContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
  },
  filterText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666666',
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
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
    paddingHorizontal: 24,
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
    top: 50,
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
});
