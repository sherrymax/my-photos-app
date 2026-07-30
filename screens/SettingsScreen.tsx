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
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';
import Validators from '../utils/validators';
import SafeOps from '../utils/safeOps';
import * as photoService from '../photoService';
import { parseXMP } from '../xmpParser';

interface StorageStats {
  totalPhotos: number;
  totalSize: string;
  lastBackup: string;
}

export default function SettingsScreen() {
  const [storageStats, setStorageStats] = useState<StorageStats>({
    totalPhotos: 13654,
    totalSize: '125.5 GB',
    lastBackup: 'Today at 2:30 PM',
  });

  const [settings, setSettings] = useState({
    autoBackup: true,
    cloudSync: false,
    compressPhotos: false,
    notificationsEnabled: true,
  });

  const [isImportingXMP, setIsImportingXMP] = useState(false);

  const handleImportXMP = useCallback(async () => {
    setIsImportingXMP(true);
    try {
      // Open document picker for XMP files
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/xml',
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

      // Load current photos
      const currentPhotos = await photoService.loadPhotos();
      let updatedCount = 0;

      // Process each XMP file
      for (const asset of result.assets) {
        try {
          const xmpContent = await FileSystem.readAsStringAsync(asset.uri);
          const xmpMetadata = parseXMP(xmpContent);

          // Extract filename from XMP file path (e.g., "photo.jpg.xmp" -> "photo.jpg")
          const xmpFileName = asset.name;
          const baseFileName = xmpFileName.endsWith('.xmp')
            ? xmpFileName.slice(0, -4)
            : xmpFileName;

          // Find matching photo
          const matchingPhoto = currentPhotos.find(
            (photo) => photo.name === baseFileName || photo.uri.includes(baseFileName)
          );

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

            ErrorHandler.log(
              'SettingsScreen',
              'handleImportXMP',
              `Updated metadata for ${matchingPhoto.name}`,
              'info'
            );
          } else {
            ErrorHandler.log(
              'SettingsScreen',
              'handleImportXMP',
              `No matching photo found for ${baseFileName}`,
              'warning'
            );
          }
        } catch (fileError) {
          const errorMsg = fileError instanceof Error ? fileError.message : 'Unknown error';
          ErrorHandler.log(
            'SettingsScreen',
            'handleImportXMP',
            `Error processing ${asset.name}: ${errorMsg}`,
            'warning'
          );
        }
      }

      Alert.alert(
        'Import Complete',
        `Updated metadata for ${updatedCount} of ${result.assets.length} photos.`,
        [{ text: 'OK' }]
      );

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
                ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Cache clear initiated by user', 'info');
                
                // Simulate cache clearing
                await new Promise((resolve) => setTimeout(resolve, 1500));

                ErrorHandler.log('SettingsScreen', 'handleClearCache', 'Cache cleared successfully', 'info');
                Alert.alert(
                  'Success',
                  'Cache cleared! Freed ~2.5 GB',
                  [{ text: 'OK' }]
                );
              } catch (error) {
                ErrorHandler.log('SettingsScreen', 'handleClearCache', error, 'error');
                Alert.alert(
                  'Error',
                  'Failed to clear cache. Please try again.',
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
  }, []);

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
});
