import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, NativeStackScreenProps } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ErrorBoundary from './components/ErrorBoundary';
import ErrorHandler from './utils/errorHandler';

import PhotoGridScreen from './screens/PhotoGridScreen';
import TimelineScreen from './screens/TimelineScreen';
import AlbumsScreen from './screens/AlbumsScreen';
import SearchScreen from './screens/SearchScreen';
import SettingsScreen from './screens/SettingsScreen';
import PhotoDetailScreen from './screens/PhotoDetailScreen';

// Navigation type definitions
export type RootStackParamList = {
  PhotoGrid: undefined;
  TimelineView: undefined;
  AlbumsList: undefined;
  SearchView: undefined;
  SettingsView: undefined;
  PhotoDetail: {
    id: string;
    uri: string;
    title: string;
    metadata?: {
      keywords?: string[];
      rating?: number;
      description?: string;
    };
  };
};

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Photo Grid Stack
function PhotoGridStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="PhotoGrid"
        component={PhotoGridScreen}
        options={{ title: 'Photos' }}
      />
      <Stack.Screen
        name="PhotoDetail"
        component={PhotoDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Photo',
        })}
      />
    </Stack.Navigator>
  );
}

// Timeline Stack
function TimelineStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="TimelineView"
        component={TimelineScreen}
        options={{ title: 'Timeline' }}
      />
      <Stack.Screen
        name="PhotoDetail"
        component={PhotoDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Photo',
        })}
      />
    </Stack.Navigator>
  );
}

// Albums Stack
function AlbumsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="AlbumsList"
        component={AlbumsScreen}
        options={{ title: 'Albums' }}
      />
      <Stack.Screen
        name="PhotoDetail"
        component={PhotoDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Photo',
        })}
      />
    </Stack.Navigator>
  );
}

// Search Stack
function SearchStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="SearchView"
        component={SearchScreen}
        options={{ title: 'Search' }}
      />
      <Stack.Screen
        name="PhotoDetail"
        component={PhotoDetailScreen}
        options={({ route }) => ({
          title: route.params?.title || 'Photo',
        })}
      />
    </Stack.Navigator>
  );
}

// Settings Stack
function SettingsStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#fff',
        },
        headerTintColor: '#000',
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      }}
    >
      <Stack.Screen
        name="SettingsView"
        component={SettingsScreen}
        options={{ title: 'Settings' }}
      />
    </Stack.Navigator>
  );
}

// Main Tab Navigator
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'photo';

          if (route.name === 'PhotoGridStack') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'TimelineStack') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'AlbumsStack') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'SearchStack') {
            iconName = focused ? 'search' : 'search-outline';
          } else if (route.name === 'SettingsStack') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopColor: '#E5E5EA',
          borderTopWidth: 1,
        },
      })}
    >
      <Tab.Screen
        name="PhotoGridStack"
        component={PhotoGridStack}
        options={{ tabBarLabel: 'Grid' }}
      />
      <Tab.Screen
        name="TimelineStack"
        component={TimelineStack}
        options={{ tabBarLabel: 'Timeline' }}
      />
      <Tab.Screen
        name="AlbumsStack"
        component={AlbumsStack}
        options={{ tabBarLabel: 'Albums' }}
      />
      <Tab.Screen
        name="SearchStack"
        component={SearchStack}
        options={{ tabBarLabel: 'Search' }}
      />
      <Tab.Screen
        name="SettingsStack"
        component={SettingsStack}
        options={{ tabBarLabel: 'Settings' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <ErrorBoundary
      onError={(error, errorInfo) => {
        ErrorHandler.log('App', 'ErrorBoundary', 
          `App crashed: ${error.message}`, 'critical');
      }}
    >
      <NavigationContainer>
        <MainTabs />
      </NavigationContainer>
    </ErrorBoundary>
  );
}
