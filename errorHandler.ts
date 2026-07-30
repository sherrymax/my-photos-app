/**
 * Error Handler Utilities
 * Provides defensive error handling and logging throughout the app
 */

interface ErrorLog {
  timestamp: string;
  component: string;
  action: string;
  error: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  stack?: string;
}

class ErrorHandler {
  private static errorLogs: ErrorLog[] = [];
  private static maxLogs = 100;

  /**
   * Log an error with context
   */
  static log(
    component: string,
    action: string,
    error: unknown,
    severity: 'info' | 'warning' | 'error' | 'critical' = 'error'
  ): void {
    try {
      const errorMessage = this.parseError(error);
      const errorLog: ErrorLog = {
        timestamp: new Date().toISOString(),
        component,
        action,
        error: errorMessage,
        severity,
        stack:
          error instanceof Error ? error.stack : undefined,
      };

      // Add to logs (keep last 100)
      this.errorLogs.push(errorLog);
      if (this.errorLogs.length > this.maxLogs) {
        this.errorLogs.shift();
      }

      // Console output based on severity
      const logStyle = {
        info: '%c[INFO]',
        warning: '%c[WARN]',
        error: '%c[ERROR]',
        critical: '%c[CRITICAL]',
      };

      const consoleColors = {
        info: 'color: #0066cc; font-weight: bold;',
        warning: 'color: #ff9900; font-weight: bold;',
        error: 'color: #cc0000; font-weight: bold;',
        critical: 'color: #ff0000; background: #ffcccc; font-weight: bold;',
      };

      console.log(
        `${logStyle[severity]} %s - %s: %s`,
        consoleColors[severity],
        component,
        action,
        errorMessage
      );

      if (error instanceof Error && error.stack) {
        console.log('Stack trace:', error.stack);
      }
    } catch (e) {
      // Fallback logging if error handler itself fails
      console.error('Error handler failed:', e);
    }
  }

  /**
   * Parse various error types to string
   */
  private static parseError(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (typeof error === 'string') {
      return error;
    }
    if (error && typeof error === 'object') {
      try {
        return JSON.stringify(error);
      } catch {
        return String(error);
      }
    }
    return String(error);
  }

  /**
   * Wrap async functions with error handling
   */
  static async safeAsync<T>(
    component: string,
    action: string,
    asyncFn: () => Promise<T>,
    defaultValue?: T
  ): Promise<T | undefined> {
    try {
      return await asyncFn();
    } catch (error) {
      this.log(component, action, error, 'error');
      return defaultValue;
    }
  }

  /**
   * Wrap sync functions with error handling
   */
  static safeSync<T>(
    component: string,
    action: string,
    syncFn: () => T,
    defaultValue?: T
  ): T | undefined {
    try {
      return syncFn();
    } catch (error) {
      this.log(component, action, error, 'error');
      return defaultValue;
    }
  }

  /**
   * Get all logged errors
   */
  static getLogs(): ErrorLog[] {
    return [...this.errorLogs];
  }

  /**
   * Clear error logs
   */
  static clearLogs(): void {
    this.errorLogs = [];
  }

  /**
   * Get errors by severity
   */
  static getErrorsBySeverity(
    severity: 'info' | 'warning' | 'error' | 'critical'
  ): ErrorLog[] {
    return this.errorLogs.filter((log) => log.severity === severity);
  }
}

export default ErrorHandler;
