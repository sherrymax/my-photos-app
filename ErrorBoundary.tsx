/**
 * Error Boundary Component
 * Catches and displays React component errors gracefully
 */

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ErrorHandler from '../utils/errorHandler';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error to error handler
    ErrorHandler.log('ErrorBoundary', 'componentDidCatch', error, 'critical');
    console.log('Error Info:', errorInfo);

    // Update state with error info
    this.setState({
      error,
      errorInfo,
    });

    // Call optional callback
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return (
        <View style={styles.container}>
          <ScrollView contentContainerStyle={styles.content}>
            <View style={styles.errorIcon}>
              <Ionicons name="alert-circle" size={64} color="#FF3B30" />
            </View>

            <Text style={styles.title}>Something Went Wrong</Text>

            <Text style={styles.message}>
              We encountered an unexpected error. Please try closing and reopening the app.
            </Text>

            {__DEV__ && this.state.error && (
              <>
                <View style={styles.devSection}>
                  <Text style={styles.devTitle}>Error Details (Development Only)</Text>

                  <Text style={styles.errorMessage}>
                    {this.state.error.message}
                  </Text>

                  {this.state.errorInfo?.componentStack && (
                    <>
                      <Text style={styles.stackLabel}>Component Stack:</Text>
                      <Text style={styles.stackTrace}>
                        {this.state.errorInfo.componentStack}
                      </Text>
                    </>
                  )}

                  {this.state.error.stack && (
                    <>
                      <Text style={styles.stackLabel}>Stack Trace:</Text>
                      <Text style={styles.stackTrace}>{this.state.error.stack}</Text>
                    </>
                  )}
                </View>
              </>
            )}
          </ScrollView>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.resetButton} onPress={this.handleReset}>
              <Ionicons name="refresh-outline" size={20} color="#fff" />
              <Text style={styles.resetButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  errorIcon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  devSection: {
    width: '100%',
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
  },
  devTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  errorMessage: {
    fontSize: 13,
    color: '#FF3B30',
    fontFamily: 'Courier',
    marginBottom: 12,
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
  },
  stackLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginTop: 12,
    marginBottom: 4,
  },
  stackTrace: {
    fontSize: 11,
    color: '#999',
    fontFamily: 'Courier',
    padding: 8,
    backgroundColor: '#fff',
    borderRadius: 4,
    maxHeight: 200,
  },
  actions: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  resetButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ErrorBoundary;
