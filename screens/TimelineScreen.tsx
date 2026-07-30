import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Image,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import apiService from '../services/apiService';
import ErrorHandler from '../utils/errorHandler';

interface Photo {
  id: string;
  uri: string;
  name: string;
  date: Date;
}

interface TimelineSection {
  title: string;
  data: Photo[];
}

export default function TimelineScreen({ navigation }) {
  const [sections, setSections] = useState<TimelineSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [allPhotos, setAllPhotos] = useState<Photo[]>([]);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [minYear, setMinYear] = useState<number | null>(null);
  const [isLoadingOlderYears, setIsLoadingOlderYears] = useState(false);

  const PHOTOS_PER_PAGE = 40;

  const groupPhotosByMonth = useCallback((photos: Photo[]) => {
    // Sort by date descending (newest first)
    const sorted = [...photos].sort((a, b) => b.date.getTime() - a.date.getTime());

    // Group photos by month
    const grouped = sorted.reduce((acc, photo) => {
      try {
        const monthKey = photo.date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
        });

        const existing = acc.find((section) => section.title === monthKey);
        if (existing) {
          existing.data.push(photo);
        } else {
          acc.push({ title: monthKey, data: [photo] });
        }

        return acc;
      } catch (error) {
        console.error('Error grouping photos:', error);
        return acc;
      }
    }, [] as TimelineSection[]);

    return grouped;
  }, []);

  const loadPhotos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiService.getPhotosPaginated(1, PHOTOS_PER_PAGE);

      if (!result.photos || result.photos.length === 0) {
        setSections([]);
        setAllPhotos([]);
        return;
      }

      // Convert photos to timeline format
      const timelinePhotos: Photo[] = result.photos.map((photo: any) => ({
        id: photo.id,
        uri: photo.uri,
        name: photo.name,
        date: new Date(photo.createdAt || new Date()),
      }));

      setAllPhotos(timelinePhotos);
      setCurrentPage(1);
      setTotalPages(result.totalPages);

      // Get minimum year from loaded photos
      if (timelinePhotos.length > 0) {
        const years = timelinePhotos.map((p) => p.date.getFullYear());
        setMinYear(Math.min(...years));
      }

      const grouped = groupPhotosByMonth(timelinePhotos);
      setSections(grouped);

      ErrorHandler.log(
        'TimelineScreen',
        'loadPhotos',
        `Loaded page 1: ${result.photos.length} photos (${result.total} total)`,
        'info'
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load photos';
      setError(errorMessage);
      ErrorHandler.log('TimelineScreen', 'loadPhotos', errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [groupPhotosByMonth]);

  const loadOlderYears = useCallback(async () => {
    if (isLoadingOlderYears || !minYear) return;

    setIsLoadingOlderYears(true);
    try {
      // Load the next set of pages to get older items
      const nextPage = currentPage + 1;
      const result = await apiService.getPhotosPaginated(nextPage, PHOTOS_PER_PAGE);

      if (!result.photos || result.photos.length === 0) {
        return;
      }

      // Convert photos to timeline format
      const timelinePhotos: Photo[] = result.photos.map((photo: any) => ({
        id: photo.id,
        uri: photo.uri,
        name: photo.name,
        date: new Date(photo.createdAt || new Date()),
      }));

      // Append to existing photos
      const updatedPhotos = [...allPhotos, ...timelinePhotos];
      setAllPhotos(updatedPhotos);
      setCurrentPage(nextPage);
      setTotalPages(result.totalPages);

      // Update minimum year
      const years = updatedPhotos.map((p) => p.date.getFullYear());
      const newMinYear = Math.min(...years);
      setMinYear(newMinYear);

      const grouped = groupPhotosByMonth(updatedPhotos);
      setSections(grouped);

      ErrorHandler.log(
        'TimelineScreen',
        'loadOlderYears',
        `Loaded older items from year ${newMinYear}`,
        'info'
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load older items';
      ErrorHandler.log('TimelineScreen', 'loadOlderYears', errorMessage, 'error');
    } finally {
      setIsLoadingOlderYears(false);
    }
  }, [isLoadingOlderYears, minYear, currentPage, allPhotos, groupPhotosByMonth]);

  const loadMorePhotos = useCallback(async () => {
    if (isLoadingMore || currentPage >= totalPages) return;

    setIsLoadingMore(true);
    try {
      const nextPage = currentPage + 1;
      const result = await apiService.getPhotosPaginated(nextPage, PHOTOS_PER_PAGE);

      if (!result.photos || result.photos.length === 0) {
        return;
      }

      // Convert photos to timeline format
      const timelinePhotos: Photo[] = result.photos.map((photo: any) => ({
        id: photo.id,
        uri: photo.uri,
        name: photo.name,
        date: new Date(photo.createdAt || new Date()),
      }));

      // Append to existing photos
      const updatedPhotos = [...allPhotos, ...timelinePhotos];
      setAllPhotos(updatedPhotos);
      setCurrentPage(nextPage);

      // Update minimum year
      const years = updatedPhotos.map((p) => p.date.getFullYear());
      setMinYear(Math.min(...years));

      const grouped = groupPhotosByMonth(updatedPhotos);
      setSections(grouped);

      ErrorHandler.log(
        'TimelineScreen',
        'loadMorePhotos',
        `Loaded page ${nextPage}: ${result.photos.length} photos`,
        'info'
      );
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load more photos';
      ErrorHandler.log('TimelineScreen', 'loadMorePhotos', errorMessage, 'error');
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, currentPage, totalPages, allPhotos, groupPhotosByMonth]);

  useFocusEffect(
    useCallback(() => {
      loadPhotos();
    }, [loadPhotos])
  );

  const toggleSection = useCallback((title: string) => {
    setExpandedSections((prev) => {
      const updated = new Set(prev);
      if (updated.has(title)) {
        updated.delete(title);
      } else {
        updated.add(title);
      }
      return updated;
    });
  }, []);

  const renderSectionHeader = ({ section: { title } }) => {
    const isExpanded = expandedSections.has(title);

    return (
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => toggleSection(title)}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isExpanded ? 'chevron-down' : 'chevron-forward'}
          size={16}
          color="#666"
        />
        <Ionicons name="calendar-outline" size={16} color="#666" />
        <Text style={styles.sectionTitle}>{title}</Text>
      </TouchableOpacity>
    );
  };

  const renderLoadingFooter = () => {
    // Show loading indicator while loading more photos
    if (isLoadingMore) {
      return (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.loadingText}>Loading more...</Text>
        </View>
      );
    }

    // Show "Load More Items" button when all current items are loaded
    if (currentPage >= totalPages && totalPages > 0 && !isLoadingOlderYears) {
      return (
        <View style={styles.loadMoreFooter}>
          <TouchableOpacity
            style={styles.loadMoreButton}
            onPress={loadOlderYears}
          >
            <Ionicons name="time-outline" size={18} color="#fff" />
            <Text style={styles.loadMoreButtonText}>Load More Items</Text>
          </TouchableOpacity>
        </View>
      );
    }

    // Show loading indicator while loading older years
    if (isLoadingOlderYears) {
      return (
        <View style={styles.loadingFooter}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.loadingText}>Loading older items...</Text>
        </View>
      );
    }

    return null;
  };

  const renderPhotoItem = ({ item }: { item: Photo }) => {
    const monthKey = item.date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
    });

    return (
    <TouchableOpacity
      style={styles.photoItem}
      onPress={() =>
        navigation.navigate('PhotoDetail', {
          id: item.id,
          uri: item.uri,
          title: item.name,
          source: 'timeline',
          sourceData: {
            monthKey: monthKey,
          },
        })
      }
    >
      <Image source={{ uri: item.uri }} style={styles.thumbnail} />
      <View style={styles.photoInfo}>
        <Text style={styles.photoName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.photoDate}>
          {item.date.toLocaleDateString()}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="#ccc" />
    </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Loading timeline...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="alert-circle-outline" size={64} color="#FF3B30" />
          <Text style={styles.emptyText}>Error Loading Timeline</Text>
          <Text style={styles.emptySubtext}>{error}</Text>
        </View>
      ) : sections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No photos in timeline</Text>
        </View>
      ) : (
        <SectionList
          sections={sections.map((section) => ({
            ...section,
            data: expandedSections.has(section.title) ? section.data : [],
          }))}
          keyExtractor={(item) => item.id}
          renderItem={renderPhotoItem}
          renderSectionHeader={renderSectionHeader}
          contentContainerStyle={styles.listContent}
          onEndReached={loadMorePhotos}
          onEndReachedThreshold={0.6}
          ListFooterComponent={renderLoadingFooter}
          scrollEventThrottle={16}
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
  listContent: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 0,
    gap: 8,
    backgroundColor: '#f9f9f9',
    marginTop: 8,
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  photoItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f0f0f0',
  },
  photoInfo: {
    flex: 1,
  },
  photoName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
  },
  photoDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
  loadingFooter: {
    paddingVertical: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  loadingText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '500',
  },
  loadMoreFooter: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadMoreButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    gap: 8,
  },
  loadMoreButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
