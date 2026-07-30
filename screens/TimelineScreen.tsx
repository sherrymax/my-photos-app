import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  Image,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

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

  useEffect(() => {
    // Initialize with empty sections - in real app, fetch from storage
    // Mock data disabled to prevent placeholder issues
    const mockPhotos: Photo[] = [];
    
    if (mockPhotos.length > 0) {
      // Group photos by month
      const grouped = mockPhotos.reduce((acc, photo) => {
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

      setSections(grouped);
    }
  }, []);

  const renderSectionHeader = ({ section: { title } }) => (
    <View style={styles.sectionHeader}>
      <Ionicons name="calendar-outline" size={16} color="#666" />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );

  const renderPhotoItem = ({ item }: { item: Photo }) => (
    <TouchableOpacity
      style={styles.photoItem}
      onPress={() =>
        navigation.navigate('PhotoDetail', {
          uri: item.uri,
          title: item.name,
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

  return (
    <View style={styles.container}>
      {sections.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>No photos in timeline</Text>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          renderItem={renderPhotoItem}
          renderSectionHeader={renderSectionHeader}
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
  listContent: {
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 0,
    gap: 8,
    backgroundColor: '#f9f9f9',
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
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
});
