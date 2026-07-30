import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { Grid3x3, Calendar, Search, Folder } from 'lucide-react-native';

// Import screens (we'll create these)
import GalleryScreen from './screens/GalleryScreen';
import TimelineScreen from './screens/TimelineScreen';
import SearchScreen from './screens/SearchScreen';
import AlbumsScreen from './screens/AlbumsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize app
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Load photos from local storage or imported folder
      // This will be populated when user imports photos
      setLoading(false);
    } catch (error) {
      console.error('Error initializing app:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading Photos App...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          headerStyle: {
            backgroundColor: '#f5f5f5',
            borderBottomWidth: 1,
            borderBottomColor: '#e0e0e0',
          },
          headerTitleStyle: {
            fontWeight: '600',
            fontSize: 18,
          },
          tabBarStyle: {
            backgroundColor: '#ffffff',
            borderTopWidth: 1,
            borderTopColor: '#e0e0e0',
            height: Platform.OS === 'ios' ? 80 : 60,
            paddingBottom: Platform.OS === 'ios' ? 20 : 8,
          },
          tabBarLabelStyle: {
            marginTop: 4,
            fontSize: 11,
            fontWeight: '500',
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#999999',
        })}
      >
        {/* Gallery Tab */}
        <Tab.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{
            title: 'Gallery',
            tabBarIcon: ({ color, size }) => (
              <Grid3x3 color={color} size={size} strokeWidth={2} />
            ),
          }}
        />

        {/* Timeline Tab */}
        <Tab.Screen
          name="Timeline"
          component={TimelineScreen}
          options={{
            title: 'Timeline',
            tabBarIcon: ({ color, size }) => (
              <Calendar color={color} size={size} strokeWidth={2} />
            ),
          }}
        />

        {/* Search Tab */}
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={{
            title: 'Search',
            tabBarIcon: ({ color, size }) => (
              <Search color={color} size={size} strokeWidth={2} />
            ),
          }}
        />

        {/* Albums Tab */}
        <Tab.Screen
          name="Albums"
          component={AlbumsScreen}
          options={{
            title: 'Albums',
            tabBarIcon: ({ color, size }) => (
              <Folder color={color} size={size} strokeWidth={2} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
  },
});
