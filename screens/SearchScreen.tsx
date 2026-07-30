import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Photo {
  id: string;
  uri: string;
  name: string;
}

export default function SearchScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Photo[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);

    if (!query.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    // Mock search results - disabled to prevent placeholder issues
    // In production, search would query actual photo library
    const mockPhotos: Photo[] = [];

    try {
      const filtered = mockPhotos.filter((photo) =>
        photo.name.toLowerCase().includes(query.toLowerCase())
      );

      setSearchResults(filtered);
      setHasSearched(true);
    } catch (error) {
      console.error('Error during search:', error);
      setSearchResults([]);
      setHasSearched(true);
    }
  };

  const renderResultItem = ({ item }: { item: Photo }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() =>
        navigation.navigate('PhotoDetail', {
          id: item.id,
          uri: item.uri,
          title: item.name,
          source: 'search',
        })
      }
    >
      <Image source={{ uri: item.uri }} style={styles.thumbnail} />
      <Text style={styles.resultName} numberOfLines={1}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search photos by name, tag, date..."
          value={searchQuery}
          onChangeText={handleSearch}
          placeholderTextColor="#ccc"
        />
        {searchQuery && (
          <TouchableOpacity
            onPress={() => {
              setSearchQuery('');
              setSearchResults([]);
              setHasSearched(false);
            }}
          >
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {!hasSearched ? (
        <View style={styles.suggestionsContainer}>
          <Text style={styles.suggestionsTitle}>Recent Searches</Text>
          <View style={styles.tagContainer}>
            <TouchableOpacity
              style={styles.tag}
              onPress={() => handleSearch('Aurora')}
            >
              <Ionicons name="pricetag" size={14} color="#007AFF" />
              <Text style={styles.tagText}>Aurora</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tag}
              onPress={() => handleSearch('2024')}
            >
              <Ionicons name="calendar" size={14} color="#007AFF" />
              <Text style={styles.tagText}>2024</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.tag}
              onPress={() => handleSearch('Favorites')}
            >
              <Ionicons name="heart" size={14} color="#007AFF" />
              <Text style={styles.tagText}>Favorites</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : searchResults.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No results found</Text>
          <Text style={styles.emptySubtext}>Try different keywords</Text>
        </View>
      ) : (
        <FlatList
          data={searchResults}
          renderItem={renderResultItem}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
    color: '#000',
  },
  suggestionsContainer: {
    padding: 16,
  },
  suggestionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  tagContainer: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
  },
  tagText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 6,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  resultItem: {
    flex: 1,
    margin: 4,
    alignItems: 'center',
  },
  thumbnail: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    marginBottom: 8,
    backgroundColor: '#f0f0f0',
  },
  resultName: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
