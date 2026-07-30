/**
 * Validation Utilities
 * Provides type guards and data validation functions
 */

export class Validators {
  /**
   * Check if value is a valid string
   */
  static isValidString(value: unknown, minLength = 1, maxLength = 1000): boolean {
    return (
      typeof value === 'string' &&
      value.length >= minLength &&
      value.length <= maxLength
    );
  }

  /**
   * Check if value is a valid number
   */
  static isValidNumber(value: unknown, min = -Infinity, max = Infinity): boolean {
    return (
      typeof value === 'number' &&
      !isNaN(value) &&
      value >= min &&
      value <= max
    );
  }

  /**
   * Check if value is a valid URL
   */
  static isValidUrl(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    try {
      new URL(value);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if value is a valid file URI
   */
  static isValidFileUri(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    return value.startsWith('file://') || value.startsWith('data:') || value.includes('://');
  }

  /**
   * Check if value is a valid date
   */
  static isValidDate(value: unknown): boolean {
    if (value instanceof Date) {
      return !isNaN(value.getTime());
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const date = new Date(value);
      return !isNaN(date.getTime());
    }
    return false;
  }

  /**
   * Check if value is a valid array
   */
  static isValidArray<T>(value: unknown, expectedLength?: number): value is T[] {
    if (!Array.isArray(value)) return false;
    if (expectedLength !== undefined && value.length !== expectedLength) return false;
    return true;
  }

  /**
   * Check if value is a valid object
   */
  static isValidObject(value: unknown): value is Record<string, any> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  /**
   * Check if value is a valid rating (1-5)
   */
  static isValidRating(value: unknown): boolean {
    return this.isValidNumber(value, 0, 5) && Number.isInteger(value as number);
  }

  /**
   * Check if value has required properties
   */
  static hasRequiredProps<T extends Record<string, any>>(
    obj: unknown,
    requiredProps: (keyof T)[]
  ): obj is T {
    if (!this.isValidObject(obj)) return false;
    return requiredProps.every((prop) => prop in obj && obj[prop] !== undefined);
  }

  /**
   * Sanitize string input
   */
  static sanitizeString(value: unknown, maxLength = 1000): string {
    if (typeof value !== 'string') return '';
    return value
      .trim()
      .slice(0, maxLength)
      .replace(/[<>]/g, ''); // Remove potential XSS characters
  }

  /**
   * Sanitize filename
   */
  static sanitizeFilename(value: unknown): string {
    if (typeof value !== 'string') return 'photo';
    return value
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '_')
      .slice(0, 255);
  }

  /**
   * Parse safe integer
   */
  static parseSafeInt(value: unknown, defaultValue = 0): number {
    const num = typeof value === 'string' ? parseInt(value, 10) : value;
    if (this.isValidNumber(num) && Number.isInteger(num)) {
      return num;
    }
    return defaultValue;
  }

  /**
   * Parse safe JSON
   */
  static parseSafeJson<T>(value: unknown, defaultValue: T): T {
    if (typeof value === 'string') {
      try {
        return JSON.parse(value) as T;
      } catch {
        return defaultValue;
      }
    }
    return defaultValue;
  }

  /**
   * Validate photo object
   */
  static isValidPhoto(obj: unknown): boolean {
    return (
      this.isValidObject(obj) &&
      'id' in obj &&
      'uri' in obj &&
      'name' in obj &&
      'date' in obj &&
      typeof (obj as any).id === 'string' &&
      typeof (obj as any).name === 'string' &&
      this.isValidDate((obj as any).date) &&
      this.isValidFileUri((obj as any).uri)
    );
  }

  /**
   * Validate album object
   */
  static isValidAlbum(obj: unknown): boolean {
    return (
      this.isValidObject(obj) &&
      'id' in obj &&
      'name' in obj &&
      'count' in obj &&
      'createdAt' in obj &&
      typeof (obj as any).id === 'string' &&
      typeof (obj as any).name === 'string' &&
      typeof (obj as any).count === 'number' &&
      this.isValidDate((obj as any).createdAt)
    );
  }

  /**
   * Validate metadata object
   */
  static isValidMetadata(obj: unknown): boolean {
    if (!this.isValidObject(obj)) return false;
    const metadata = obj as any;

    if ('keywords' in metadata && !this.isValidArray(metadata.keywords)) {
      return false;
    }
    if ('rating' in metadata && !this.isValidRating(metadata.rating)) {
      return false;
    }
    if ('description' in metadata && typeof metadata.description !== 'string') {
      return false;
    }

    return true;
  }
}

export default Validators;
