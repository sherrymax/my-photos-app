import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Linking,
  ActivityIndicator,
  Platform,
  Modal,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';
import Validators from '../utils/validators';
import SafeOps from '../utils/safeOps';
import * as photoService from '../photoService';
import { parseXMP } from '../xmpParser';
import apiService from '../services/apiService';

interface StorageStats {
  totalPhotos: number;
  totalVideos: number;
  totalSize: string;
  lastBackup: string;
}

// Helper function to format bytes to readable size
const formatBytes = (bytes: number): string => {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

export default function SettingsScreen() {
  const [storageStats, setStorageStats] = useState<StorageStats>({
    totalPhotos: 0,
    totalVideos: 0,
    totalSize: '0 B',
    lastBackup: 'Today at 2:30 PM',
  });

  const [settings, setSettings] = useState({
    autoBackup: true,
    cloudSync: false,
    compressPhotos: false,
    notificationsEnabled: true,
  });

  const [isImportingXMP, setIsImportingXMP] = useState(false);
  const [showImportResults, setShowImportResults] = useState(false);
  const [importResults, setImportResultsState] = useState<Array<{ file: string; status: 'success' | 'failed'; message: string }>>([]);
  const [cacheSize, setCacheSize] = useState('0 B');

  useEffect(() => {
    const fetchStorageStats = async () => {
      try {
        const photos = await apiService.getPhotos();

        const videoExtensions = ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv'];
        const videoCount = photos.filter((photo) => {
          const name = photo.name?.toLowerCase() || '';
          return videoExtensions.some((ext) => name.endsWith(ext));
        }).length;

        const photoCount = photos.length - videoCount;

        // Calculate total size
        const totalSizeBytes = photos.reduce((sum, photo) => sum + (photo.size || 0), 0);
        const totalSize = formatBytes(totalSizeBytes);

        setStorageStats((prev) => ({
          ...prev,
          totalPhotos: photoCount,
          totalVideos: videoCount,
          totalSize: totalSize,
        }));

        ErrorHandler.log(
          'SettingsScreen',
          'fetchStorageStats',
          `Loaded ${photoCount} photos, ${videoCount} videos, ${totalSize} total`,
          'info'
        );
      } catch (error) {
        ErrorHandler.log('SettingsScreen', 'fetchStorageStats', error, 'error');
      }
    };

    fetchStorageStats();
  }, []);

  const calculateCacheSize = useCallback(async () => {
    try {
      let totalCacheSize = 0;

      if (Platform.OS === 'web') {
        // Browser cache - web platform
        try {
          // Check IndexedDB size
          if (typeof indexedDB !== 'undefined') {
            const databases = await (indexedDB as any).databases?.();
            for (const db of databases || []) {
              try {
                const estimate = await (navigator as any).storage?.estimate?.();
                if (estimate) {
                  totalCacheSize += estimate.usage || 0;
                }
              } catch (e) {
                // Continue if storage estimation fails
                continue;
              }
            }
          }

          // Check LocalStorage size
          if (typeof localStorage !== 'undefined') {
            let localStorageSize = 0;
            for (const key in localStorage) {
              if (localStorage.hasOwnProperty(key)) {
                localStorageSize += localStorage.getItem(key)?.length || 0;
              }
            }
            totalCacheSize += localStorageSize;
          }

          // Check SessionStorage size
          if (typeof sessionStorage !== 'undefined') {
            let sessionStorageSize = 0;
            for (const key in sessionStorage) {
              if (sessionStorage.hasOwnProperty(key)) {
                sessionStorageSize += sessionStorage.getItem(key)?.length || 0;
              }
            }
            totalCacheSize += sessionStorageSize;
          }

          ErrorHandler.log('SettingsScreen', 'calculateCacheSize', 'Calculated browser cache size', 'info');
        } catch (e) {
          ErrorHandler.log('SettingsScreen', 'calculateCacheSize', 'Error reading browser cache', 'warning');
        }
      } else {
        // Mobile cache - native platforms (iOS, Android)
        const cacheDir = `${FileSystem.cacheDirectory}`;

        try {
          const cacheInfo = await FileSystem.getInfoAsync(cacheDir);
          if (cacheInfo.exists && cacheInfo.isDirectory) {
            // Recursively calculate size of all files in cache
            const files = await FileSystem.readDirectoryAsync(cacheDir);
            for (const file of files) {
              try {
                const fileInfo = await FileSystem.getInfoAsync(`${cacheDir}${file}`);
                if (fileInfo.exists) {
                  totalCacheSize += fileInfo.size || 0;
                }
              } catch (e) {
                // Skip files that can't be accessed
                continue;
              }
            }
          }
          ErrorHandler.log('SettingsScreen', 'calculateCacheSize', 'Calculated mobile cache size', 'info');
        } catch (e) {
          ErrorHandler.log('SettingsScreen', 'calculateCacheSize', 'Error reading cache directory', 'warning');
        }
      }

      const formattedSize = formatBytes(totalCacheSize);
      setCacheSize(formattedSize);

      ErrorHandler.log(
        'SettingsScreen',
        'calculateCacheSize',
        `Calculated cache size: ${formattedSize} on ${Platform.OS}`,
        'info'
      );
    } catch (error) {
      ErrorHandler.log('SettingsScreen', 'calculateCacheSize', error, 'error');
      setCacheSize('Unable to calculate');
    }
  }, []);

  useEffect(() => {
    calculateCacheSize();
  }, [calculateCacheSize]);

  const handleImportXMP = useCallback(async () => {
    setIsImportingXMP(true);
    try {
      // Open document picker for XMP files
      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        multiple: true,
      });

      if (result.canceled) {
        setIsImportingXMP(false);
        return;
      }

      if (!result.assets || result.assets.length === 0) {
        Alert.alert('No Files', 'Please select at least one XMP file.');
        setIsImportingXMP(false);
        return;
      }

      // Load current photos from backend API
      const currentPhotos = await apiService.getPhotos();
      if (!Array.isArray(currentPhotos) || currentPhotos.length === 0) {
        Alert.alert('No Photos', 'No photos found in the backend to attach XMP metadata to.');
        setIsImportingXMP(false);
        return;
      }

      // Track results for each file
      const importResults: Array<{ file: string; status: 'success' | 'failed'; message: string }> = [];
      let updatedCount = 0;

      // Process each XMP file
      for (const asset of result.assets) {
        try {
          let xmpContent: string;

          // Handle different platforms
          if (Platform.OS === 'web') {
            // On web, try to fetch the file content
            const response = await fetch(asset.uri);
            xmpContent = await response.text();
          } else {
            // On native platforms, use FileSystem
            xmpContent = await FileSystem.readAsStringAsync(asset.uri);
          }

          const xmpMetadata = parseXMP(xmpContent);

          // Extract filename from XMP file path (e.g., "photo.jpg.xmp" -> "photo.jpg")
          const xmpFileName = asset.name;
          const baseFileName = xmpFileName.endsWith('.xmp')
            ? xmpFileName.slice(0, -4)
            : xmpFileName;

          // Extract the core photo number from both names (e.g., "IMG_2780" from "IMG_2780 (1).jpeg")
          const getPhotoId = (name: string) => {
            return name
              .replace(/\\/g, '') // Remove escape characters
              .replace(/\s*\([\d\s]*\)/, '') // Remove (1), (2), etc. with any spaces
              .replace(/\.[^.]*$/, '') // Remove extension
              .toLowerCase()
              .trim();
          };

          const xmpPhotoId = getPhotoId(baseFileName);

          // Find matching photo using fuzzy match
          const matchingPhoto = currentPhotos.find((photo) => {
            const photoId = getPhotoId(photo.name);
            return photoId === xmpPhotoId || photo.uri.includes(xmpPhotoId);
          });

          if (matchingPhoto) {
            // Update photo metadata
            const updatedPhotos = currentPhotos.map((photo) =>
              photo.id === matchingPhoto.id
                ? {
                    ...photo,
                    metadata: {
                      ...photo.metadata,
                      ...xmpMetadata,
                    },
                  }
                : photo
            );

            await photoService.savePhotos(updatedPhotos);
            updatedCount++;

            importResults.push({
              file: xmpFileName,
              status: 'success',
              message: `✓ Updated: ${matchingPhoto.name}`,
            });

            ErrorHandler.log(
              'SettingsScreen',
              'handleImportXMP',
              `Updated metadata for ${matchingPhoto.name}`,
              'info'
            );
          } else {
            importResults.push({
              file: xmpFileName,
              status: 'failed',
              message: `✗ No matching photo found for ${baseFileName}`,
            });

            ErrorHandler.log(
              'SettingsScreen',
              'handleImportXMP',
              `No matching photo found for ${baseFileName}`,
              'warning'
            );
          }
        } catch (fileError) {
          const errorMsg = fileError instanceof Error ? fileError.message : 'Unknown error';
          importResults.push({
            file: asset.name,
            status: 'failed',
            message: `✗ Error: ${errorMsg}`,
          });

          ErrorHandler.log(
            'SettingsScreen',
            'handleImportXMP',
            `Error processing ${asset.name}: ${errorMsg}`,
            'warning'
          );
        }
      }

      // Show detailed results in modal
      setImportResultsState(importResults);
      setShowImportResults(true);

      ErrorHandler.log(
        'SettingsScreen',
        'handleImportXMP',
        `XMP import completed: ${updatedCount} photos updated`,
        'info'
      );
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      ErrorHandler.log('SettingsScreen', 'handleImportXMP', errorMsg, 'error');
      Alert.alert('Error', 'Failed to import XMP files. Please try again.');
    } finally {
      setIsImportingXMP(false);
    }
  }, []);

  const handleToggleSetting = useCallback((key: keyof typeof settings) => {
    try {
      // Validate key exists in settings
      if (!(key in settings)) {
        ErrorHandler.log('SettingsScreen', 'handleToggleSetting', `Invalid setting key: ${key}`, 'warning');
        return;
      }

      setSettings((prev) => {
        // Validate previous settings object
        if (!Validators.isValidObject(prev)) {
          ErrorHandler.log('SettingsScreen', 'handleToggleSetting', 'Invalid settings object', 'error');
          return prev;
        }

        const updated = SafeOps.safeMerge(prev, {
          [key]: !prev[key],
        } as typeof settings);

        ErrorHandler.log('SettingsScreen', 'handleToggleSetting', `Toggled ${key}`, 'info');
        return updated;
      });
    } catch (error) {
      ErrorHandler.log('SettingsScreen', 'handleToggleSetting', error, 'error');
    }
  }, []);

  const handleBackup = useCallback(() => {
    try {
      Alert.alert(
        'Backup Photos',
        'Start backing up your photos to cloud storage?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Backup',
            onPress: async () => {
              try {
                ErrorHandler.log('SettingsScreen', 'handleBackup', 'Backup initiated by user', 'info');
                
                // Simulate backup operation
                await new Promise((resolve) => setTimeout(resolve, 1000));

                ErrorHandler.log('SettingsScreen', 'handleBackup', 'Backup completed', 'info');
                Alert.alert(
                  'Success',
                  'Backup started! Check status in notifications.',
                  [{ text: 'OK' }]
                );
              } catch (error) {
                ErrorHandler.log('SettingsScreen', 'handleBackup', error, 'error');
                Alert.alert(
                  'Backup Error',
                  'Failed to start backup. Please check your connection and try again.',
                  [{ text: 'OK' }]
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      ErrorHandler.log('SettingsScreen', 'handleBackup', error, 'error');
      Alert.alert('Error', 'An unexpected error occurred', [{ text: 'OK' }]);
    }
  }, []);

  const handleClearCache = useCallback(() => {
    try {
      Alert.alert(
        'Clear Cache',
        'This will free up space but may slow down browsing temporarily.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Clear',
            style: 'destructive',
            onPress: async () => {
              try {
                ErrorHandler.log('SettingsScreen', 'handleClearCache', `Cache clear initiated on ${Platform.OS}`, 'info');

                if (Platform.OS === 'web') {
                  // Clear browser cache
                  ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Clearing web browser cache...', 'info');

                  // Clear LocalStorage
                  if (typeof localStorage !== 'undefined') {
                    try {
                      localStorage.clear();
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', 'LocalStorage cleared', 'info');
                    } catch (e) {
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error clearing LocalStorage: ${e}`, 'warning');
                    }
                  }

                  // Clear SessionStorage
                  if (typeof sessionStorage !== 'undefined') {
                    try {
                      sessionStorage.clear();
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', 'SessionStorage cleared', 'info');
                    } catch (e) {
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error clearing SessionStorage: ${e}`, 'warning');
                    }
                  }

                  // Clear Service Worker cache
                  if (typeof caches !== 'undefined') {
                    try {
                      const cacheNames = await caches.keys();
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Found ${cacheNames.length} caches to delete`, 'info');
                      await Promise.all(cacheNames.map((name) => caches.delete(name)));
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Service Worker caches cleared', 'info');
                    } catch (e) {
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error clearing Service Worker cache: ${e}`, 'warning');
                    }
                  }

                  // Clear IndexedDB (if supported)
                  if (typeof indexedDB !== 'undefined') {
                    try {
                      const databases = await (indexedDB as any).databases?.();
                      if (databases) {
                        ErrorHandler.log('SettingsScreen', 'handleClearCache', `Found ${databases.length} IndexedDB databases`, 'info');
                        for (const db of databases) {
                          try {
                            indexedDB.deleteDatabase(db.name);
                          } catch (e) {
                            ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error deleting DB ${db.name}: ${e}`, 'warning');
                          }
                        }
                      }
                    } catch (e) {
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error accessing IndexedDB: ${e}`, 'warning');
                    }
                  }

                  ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Browser cache cleared', 'info');
                } else {
                  // Clear mobile cache
                  ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Clearing mobile file system cache...', 'info');
                  const cacheDir = `${FileSystem.cacheDirectory}`;
                  ErrorHandler.log('SettingsScreen', 'handleClearCache', `Cache directory: ${cacheDir}`, 'info');

                  try {
                    const cacheInfo = await FileSystem.getInfoAsync(cacheDir);
                    ErrorHandler.log('SettingsScreen', 'handleClearCache', `Cache directory exists: ${cacheInfo.exists}`, 'info');

                    if (cacheInfo.exists && cacheInfo.isDirectory) {
                      const files = await FileSystem.readDirectoryAsync(cacheDir);
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Found ${files.length} files in cache`, 'info');

                      let deletedCount = 0;
                      for (const file of files) {
                        try {
                          const filePath = `${cacheDir}${file}`;
                          await FileSystem.deleteAsync(filePath, { idempotent: true });
                          deletedCount++;
                          ErrorHandler.log('SettingsScreen', 'handleClearCache', `Deleted: ${file}`, 'info');
                        } catch (e) {
                          ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error deleting ${file}: ${e}`, 'warning');
                        }
                      }
                      ErrorHandler.log('SettingsScreen', 'handleClearCache', `Deleted ${deletedCount}/${files.length} files`, 'info');
                    }
                  } catch (e) {
                    ErrorHandler.log('SettingsScreen', 'handleClearCache', `Error clearing mobile cache: ${e}`, 'error');
                  }
                }

                // Recalculate cache size after clearing
                await calculateCacheSize();

                ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Cache cleared successfully', 'info');

                Alert.alert(
                  'Success',
                  'Cache cleared successfully!',
                  [{ text: 'OK' }]
                );
              } catch (error) {
                const errorMsg = error instanceof Error ? error.message : String(error);
                ErrorHandler.log('SettingsScreen', 'handleClearCache', errorMsg, 'error');
                Alert.alert(
                  'Error',
                  `Failed to clear cache: ${errorMsg}`,
                  [{ text: 'OK' }]
                );
              }
            },
          },
        ]
      );
    } catch (error) {
      ErrorHandler.log('SettingsScreen', 'handleClearCache', error, 'error');
      Alert.alert('Error', 'An unexpected error occurred', [{ text: 'OK' }]);
    }
  }, [calculateCacheSize]);

  const SettingRow = ({ icon, label, value, onPress, isToggle = false }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={isToggle}
    >
      <View style={styles.settingLeft}>
        <Ionicons name={icon} size={20} color="#007AFF" />
        <Text style={styles.settingLabel}>{label}</Text>
      </View>
      <View style={styles.settingRight}>
        {isToggle ? null : (
          <Text style={styles.settingValue}>{value}</Text>
        )}
        {isToggle ? null : (
          <Ionicons name="chevron-forward" size={16} color="#ccc" />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Storage Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Storage</Text>

        <View style={styles.storageCard}>
          <View style={styles.storageRow}>
            <Ionicons name="images" size={32} color="#007AFF" />
            <View style={styles.storageInfo}>
              <Text style={styles.storageLabel}>Total Photos</Text>
              <Text style={styles.storageValue}>
                {storageStats.totalPhotos.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.storageRow}>
            <Ionicons name="play-circle" size={32} color="#FF3B30" />
            <View style={styles.storageInfo}>
              <Text style={styles.storageLabel}>Total Videos</Text>
              <Text style={styles.storageValue}>
                {storageStats.totalVideos.toLocaleString()}
              </Text>
            </View>
          </View>

          <View style={styles.storageRow}>
            <Ionicons name="server" size={32} color="#FF9500" />
            <View style={styles.storageInfo}>
              <Text style={styles.storageLabel}>Total Size</Text>
              <Text style={styles.storageValue}>{storageStats.totalSize}</Text>
            </View>
          </View>

          <View style={styles.storageRow}>
            <Ionicons name="cloud-done" size={32} color="#34C759" />
            <View style={styles.storageInfo}>
              <Text style={styles.storageLabel}>Last Backup</Text>
              <Text style={styles.storageValue}>{storageStats.lastBackup}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.actionButton} onPress={handleBackup}>
          <Ionicons name="cloud-upload" size={18} color="#fff" />
          <Text style={styles.actionButtonText}>Backup Now</Text>
        </TouchableOpacity>
      </View>

      {/* Backup & Sync Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Backup & Sync</Text>

        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="sync" size={20} color="#007AFF" />
              <Text style={styles.settingLabel}>Auto Backup</Text>
            </View>
            <Switch
              value={settings.autoBackup}
              onValueChange={() => handleToggleSetting('autoBackup')}
              trackColor={{ false: '#e0e0e0', true: '#81c784' }}
              thumbColor={settings.autoBackup ? '#007AFF' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="cloud" size={20} color="#007AFF" />
              <Text style={styles.settingLabel}>Cloud Sync</Text>
            </View>
            <Switch
              value={settings.cloudSync}
              onValueChange={() => handleToggleSetting('cloudSync')}
              trackColor={{ false: '#e0e0e0', true: '#81c784' }}
              thumbColor={settings.cloudSync ? '#007AFF' : '#f4f3f4'}
            />
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="compress" size={20} color="#007AFF" />
              <Text style={styles.settingLabel}>Compress Photos</Text>
            </View>
            <Switch
              value={settings.compressPhotos}
              onValueChange={() => handleToggleSetting('compressPhotos')}
              trackColor={{ false: '#e0e0e0', true: '#81c784' }}
              thumbColor={settings.compressPhotos ? '#007AFF' : '#f4f3f4'}
            />
          </View>
        </View>
      </View>

      {/* Preferences Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Preferences</Text>

        <View style={styles.settingsGroup}>
          <View style={styles.settingRow}>
            <View style={styles.settingLeft}>
              <Ionicons name="notifications" size={20} color="#007AFF" />
              <Text style={styles.settingLabel}>Notifications</Text>
            </View>
            <Switch
              value={settings.notificationsEnabled}
              onValueChange={() => handleToggleSetting('notificationsEnabled')}
              trackColor={{ false: '#e0e0e0', true: '#81c784' }}
              thumbColor={
                settings.notificationsEnabled ? '#007AFF' : '#f4f3f4'
              }
            />
          </View>
        </View>
      </View>

      {/* Metadata Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Metadata</Text>

        <TouchableOpacity
          style={[styles.actionButton, isImportingXMP && styles.disabledButton]}
          onPress={handleImportXMP}
          disabled={isImportingXMP}
        >
          {isImportingXMP ? (
            <>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.actionButtonText}>Importing...</Text>
            </>
          ) : (
            <>
              <Ionicons name="document" size={18} color="#fff" />
              <Text style={styles.actionButtonText}>Import XMP Files</Text>
            </>
          )}
        </TouchableOpacity>
        <Text style={styles.helperText}>
          Import XMP sidecar files to update photo metadata in bulk
        </Text>
      </View>

      {/* Storage Management Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Storage Management</Text>

        <View style={styles.cacheCard}>
          <View style={styles.cacheInfo}>
            <Ionicons name="flash" size={24} color="#FF9500" />
            <View style={styles.cacheDetails}>
              <Text style={styles.cacheLabel}>Cache Data</Text>
              <Text style={styles.cacheValue}>{cacheSize}</Text>
              <Text style={styles.cacheDescription}>Image cache and temporary files</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.dangerButton}
          onPress={handleClearCache}
        >
          <Ionicons name="trash" size={18} color="#fff" />
          <Text style={styles.dangerButtonText}>Clear Cache</Text>
        </TouchableOpacity>
      </View>

      {/* About Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>

        <View style={styles.settingsGroup}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Build</Text>
            <Text style={styles.infoValue}>2024.001</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => Linking.openURL('https://github.com')}
        >
          <Ionicons name="open-outline" size={16} color="#007AFF" />
          <Text style={styles.linkButtonText}>View on GitHub</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.spacer} />

      {/* Import Results Modal */}
      <Modal visible={showImportResults} transparent animationType="slide" onRequestClose={() => setShowImportResults(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.importResultsModal}>
            <View style={styles.importResultsHeader}>
              <Text style={styles.importResultsTitle}>Import Results</Text>
              <TouchableOpacity onPress={() => setShowImportResults(false)}>
                <Ionicons name="close" size={24} color="#000" />
              </TouchableOpacity>
            </View>

            <View style={styles.importResultsSummary}>
              <Text style={styles.importResultsSummaryText}>
                Success: {importResults.filter((r) => r.status === 'success').length} | Failed:{' '}
                {importResults.filter((r) => r.status === 'failed').length}
              </Text>
            </View>

            <ScrollView style={styles.importResultsList}>
              {importResults.map((result, index) => (
                <View
                  key={index}
                  style={[
                    styles.importResultItem,
                    result.status === 'success'
                      ? styles.importResultItemSuccess
                      : styles.importResultItemFailed,
                  ]}
                >
                  <Ionicons
                    name={result.status === 'success' ? 'checkmark-circle' : 'close-circle'}
                    size={20}
                    color={result.status === 'success' ? '#34C759' : '#FF3B30'}
                    style={styles.importResultIcon}
                  />
                  <View style={styles.importResultContent}>
                    <Text style={styles.importResultFile} numberOfLines={1}>
                      {result.file}
                    </Text>
                    <Text style={styles.importResultMessage} numberOfLines={2}>
                      {result.message}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>

            <TouchableOpacity
              style={styles.importResultsCloseButton}
              onPress={() => setShowImportResults(false)}
            >
              <Text style={styles.importResultsCloseButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
  },
  section: {
    marginHorizontal: 16,
    marginVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginLeft: 0,
  },
  storageCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  storageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 12,
  },
  storageInfo: {
    flex: 1,
  },
  storageLabel: {
    fontSize: 13,
    color: '#999',
  },
  storageValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginTop: 4,
  },
  settingsGroup: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  settingValue: {
    fontSize: 14,
    color: '#999',
  },
  actionButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dangerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  infoValue: {
    fontSize: 14,
    color: '#999',
  },
  linkButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  linkButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  spacer: {
    height: 40,
  },
  disabledButton: {
    opacity: 0.6,
  },
  helperText: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  importResultsModal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
    paddingTop: 16,
  },
  importResultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  importResultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  importResultsSummary: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  importResultsSummaryText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  importResultsList: {
    maxHeight: 300,
  },
  importResultItem: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'flex-start',
  },
  importResultItemSuccess: {
    backgroundColor: '#f0fff4',
  },
  importResultItemFailed: {
    backgroundColor: '#fef2f2',
  },
  importResultIcon: {
    marginRight: 12,
    marginTop: 2,
  },
  importResultContent: {
    flex: 1,
  },
  importResultFile: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  importResultMessage: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  importResultsCloseButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginHorizontal: 16,
    marginVertical: 16,
    alignItems: 'center',
  },
  importResultsCloseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cacheCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  cacheInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cacheDetails: {
    flex: 1,
  },
  cacheLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  cacheValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF9500',
  },
  cacheDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },
});
