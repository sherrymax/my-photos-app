const API_BASE_URL = 'http://localhost:5000/api';

interface Photo {
  id: string;
  name: string;
  uri: string;
  filePath: string;
  size: number;
  createdAt: string;
  metadata: Record<string, any>;
  hasXMP: boolean;
  hasAAE: boolean;
}

interface UploadResponse {
  success: boolean;
  uploaded: number;
  failed: number;
  results: Array<{
    fileName: string;
    success: boolean;
    error?: string;
  }>;
  errors: Array<{
    fileName: string;
    error: string;
  }>;
}

class ApiService {
  private baseURL = API_BASE_URL;

  /**
   * Get all photos from backend
   */
  async getPhotos(): Promise<Photo[]> {
    try {
      const response = await fetch(`${this.baseURL}/photos`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data.photos || [];
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch photos';
      throw new Error(`getPhotos: ${message}`);
    }
  }

  /**
   * Get paginated photos (for lazy loading)
   */
  async getPhotosPaginated(page: number = 1, limit: number = 50) {
    try {
      const response = await fetch(`${this.baseURL}/photos/paginated?page=${page}&limit=${limit}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      // Convert file:// URIs to API endpoints
      const photosWithApiUrls = data.photos.map((photo: any) => ({
        ...photo,
        uri: `${this.baseURL}/photos/image/${encodeURIComponent(photo.name)}`,
      }));

      return {
        photos: photosWithApiUrls,
        total: data.total,
        totalPages: data.totalPages,
        currentPage: data.currentPage,
        hasMore: data.hasMore,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch photos';
      throw new Error(`getPhotosPaginated: ${message}`);
    }
  }

  /**
   * Get single photo metadata
   */
  async getPhoto(fileName: string): Promise<Photo> {
    try {
      const response = await fetch(`${this.baseURL}/photos/${encodeURIComponent(fileName)}`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data.photo;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch photo';
      throw new Error(`getPhoto: ${message}`);
    }
  }

  /**
   * Upload multiple photos
   * @param files File objects or File objects
   * @param onProgress Callback for progress tracking
   */
  async uploadPhotos(
    files: File[],
    onProgress?: (uploaded: number, total: number) => void
  ): Promise<UploadResponse> {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append('photos', file);
      });

      const xhr = new XMLHttpRequest();

      return new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (event) => {
          if (event.lengthComputable && onProgress) {
            const percentComplete = (event.loaded / event.total) * 100;
            onProgress(event.loaded, event.total);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            try {
              const response = JSON.parse(xhr.responseText);
              resolve(response);
            } catch (error) {
              reject(new Error('Invalid response format'));
            }
          } else {
            reject(new Error(`HTTP ${xhr.status}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Upload failed'));
        });

        xhr.open('POST', `${this.baseURL}/photos/upload`);
        xhr.send(formData);
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      throw new Error(`uploadPhotos: ${message}`);
    }
  }

  /**
   * Update photo metadata
   */
  async updateMetadata(fileName: string, metadata: Record<string, any>): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseURL}/photos/${encodeURIComponent(fileName)}/metadata`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ metadata }),
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update metadata';
      throw new Error(`updateMetadata: ${message}`);
    }
  }

  /**
   * Delete photo
   */
  async deletePhoto(fileName: string): Promise<void> {
    try {
      const response = await fetch(
        `${this.baseURL}/photos/${encodeURIComponent(fileName)}`,
        { method: 'DELETE' }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to delete photo';
      throw new Error(`deletePhoto: ${message}`);
    }
  }

  /**
   * Get photo statistics
   */
  async getPhotoStats() {
    try {
      const response = await fetch(`${this.baseURL}/photos/stats`);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      return data.stats;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch stats';
      throw new Error(`getPhotoStats: ${message}`);
    }
  }

  /**
   * Check backend health
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL.replace('/api', '')}/api/health`);
      return response.ok;
    } catch {
      return false;
    }
  }
}

export default new ApiService();
