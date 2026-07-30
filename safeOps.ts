/**
 * Safe Operations Utilities
 * Defensive programming helpers for safe data manipulation
 */

import Validators from './validators';
import ErrorHandler from './errorHandler';

export class SafeOps {
  /**
   * Safely get nested object property
   */
  static safeGet<T>(
    obj: any,
    path: string,
    defaultValue?: T
  ): T | undefined {
    try {
      const value = path
        .split('.')
        .reduce((current, prop) => current?.[prop], obj);

      if (value === undefined || value === null) {
        return defaultValue;
      }

      return value as T;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeGet', error, 'warning');
      return defaultValue;
    }
  }

  /**
   * Safely set nested object property
   */
  static safeSet<T extends Record<string, any>>(
    obj: T,
    path: string,
    value: any
  ): T {
    try {
      const keys = path.split('.');
      let current = obj;

      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        if (!(key in current) || typeof current[key] !== 'object') {
          current[key] = {};
        }
        current = current[key];
      }

      const lastKey = keys[keys.length - 1];
      current[lastKey] = value;

      return obj;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeSet', error, 'error');
      return obj;
    }
  }

  /**
   * Safely access array element with bounds checking
   */
  static safeArrayGet<T>(arr: unknown[], index: number, defaultValue?: T): T | undefined {
    try {
      if (!Array.isArray(arr)) {
        return defaultValue;
      }
      if (index < 0 || index >= arr.length) {
        return defaultValue;
      }
      return arr[index] as T;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeArrayGet', error, 'warning');
      return defaultValue;
    }
  }

  /**
   * Safely map over array with error handling
   */
  static safeMap<T, U>(
    arr: unknown[],
    fn: (item: T, index: number) => U,
    fallbackFn?: (error: Error, index: number) => U
  ): U[] {
    try {
      if (!Array.isArray(arr)) {
        return [];
      }

      return arr
        .map((item, index) => {
          try {
            return fn(item as T, index);
          } catch (error) {
            if (fallbackFn) {
              return fallbackFn(error as Error, index);
            }
            ErrorHandler.log('SafeOps', 'safeMap', error, 'warning');
            throw error;
          }
        })
        .filter((item) => item !== undefined);
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeMap', error, 'error');
      return [];
    }
  }

  /**
   * Safely filter array
   */
  static safeFilter<T>(
    arr: unknown[],
    predicate: (item: T) => boolean
  ): T[] {
    try {
      if (!Array.isArray(arr)) {
        return [];
      }

      return arr.filter((item) => {
        try {
          return predicate(item as T);
        } catch (error) {
          ErrorHandler.log('SafeOps', 'safeFilter', error, 'warning');
          return false;
        }
      }) as T[];
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeFilter', error, 'error');
      return [];
    }
  }

  /**
   * Safely reduce array
   */
  static safeReduce<T, U>(
    arr: unknown[],
    reducer: (acc: U, item: T, index: number) => U,
    initialValue: U
  ): U {
    try {
      if (!Array.isArray(arr)) {
        return initialValue;
      }

      return arr.reduce((acc, item, index) => {
        try {
          return reducer(acc, item as T, index);
        } catch (error) {
          ErrorHandler.log('SafeOps', 'safeReduce', error, 'warning');
          return acc;
        }
      }, initialValue);
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeReduce', error, 'error');
      return initialValue;
    }
  }

  /**
   * Safely sort array
   */
  static safeSort<T>(
    arr: unknown[],
    compareFn: (a: T, b: T) => number
  ): T[] {
    try {
      if (!Array.isArray(arr)) {
        return [];
      }

      return [...arr].sort((a, b) => {
        try {
          return compareFn(a as T, b as T);
        } catch (error) {
          ErrorHandler.log('SafeOps', 'safeSort', error, 'warning');
          return 0;
        }
      }) as T[];
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeSort', error, 'error');
      return [];
    }
  }

  /**
   * Safely find item in array
   */
  static safeFind<T>(
    arr: unknown[],
    predicate: (item: T) => boolean,
    defaultValue?: T
  ): T | undefined {
    try {
      if (!Array.isArray(arr)) {
        return defaultValue;
      }

      for (const item of arr) {
        try {
          if (predicate(item as T)) {
            return item as T;
          }
        } catch (error) {
          ErrorHandler.log('SafeOps', 'safeFind', error, 'warning');
          continue;
        }
      }

      return defaultValue;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeFind', error, 'error');
      return defaultValue;
    }
  }

  /**
   * Safely clone object
   */
  static safeClone<T>(obj: T): T {
    try {
      if (obj === null || typeof obj !== 'object') {
        return obj;
      }

      if (obj instanceof Date) {
        return new Date(obj.getTime()) as any;
      }

      if (Array.isArray(obj)) {
        return [...obj].map((item) => this.safeClone(item)) as any;
      }

      const cloned = {} as T;
      for (const key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          (cloned as any)[key] = this.safeClone((obj as any)[key]);
        }
      }

      return cloned;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeClone', error, 'error');
      return obj;
    }
  }

  /**
   * Safely merge objects
   */
  static safeMerge<T extends Record<string, any>>(
    target: T,
    ...sources: Partial<T>[]
  ): T {
    try {
      const result = this.safeClone(target);

      for (const source of sources) {
        if (!Validators.isValidObject(source)) {
          continue;
        }

        for (const key in source) {
          if (Object.prototype.hasOwnProperty.call(source, key)) {
            (result as any)[key] = (source as any)[key];
          }
        }
      }

      return result;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeMerge', error, 'error');
      return target;
    }
  }

  /**
   * Safely check if object has property
   */
  static safeHasProperty<T extends Record<string, any>>(
    obj: unknown,
    property: string
  ): boolean {
    try {
      return (
        Validators.isValidObject(obj) &&
        property in obj &&
        (obj as T)[property as keyof T] !== undefined
      );
    } catch {
      return false;
    }
  }

  /**
   * Safely delete object property
   */
  static safeDelete<T extends Record<string, any>>(
    obj: T,
    property: string
  ): T {
    try {
      if (Validators.isValidObject(obj) && property in obj) {
        const result = this.safeClone(obj);
        delete (result as any)[property];
        return result;
      }
      return obj;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeDelete', error, 'warning');
      return obj;
    }
  }

  /**
   * Safely call function with arguments
   */
  static safeCall<T>(
    fn: Function,
    thisArg?: any,
    args: any[] = [],
    defaultValue?: T
  ): T | undefined {
    try {
      if (typeof fn !== 'function') {
        return defaultValue;
      }

      return fn.apply(thisArg, args) as T;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeCall', error, 'error');
      return defaultValue;
    }
  }

  /**
   * Safely stringify object
   */
  static safeStringify(obj: any, pretty = false): string {
    try {
      if (pretty) {
        return JSON.stringify(obj, null, 2);
      }
      return JSON.stringify(obj);
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeStringify', error, 'warning');
      return '';
    }
  }

  /**
   * Safely parse JSON
   */
  static safeJsonParse<T>(json: string, defaultValue: T): T {
    try {
      return JSON.parse(json) as T;
    } catch (error) {
      ErrorHandler.log('SafeOps', 'safeJsonParse', error, 'warning');
      return defaultValue;
    }
  }
}

export default SafeOps;
