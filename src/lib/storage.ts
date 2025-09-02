import { ref, uploadBytes, getDownloadURL, listAll, deleteObject } from 'firebase/storage';
import { storage } from './firebase';

/**
 * Persistent cache for Firebase Storage image URLs
 *
 * This cache prevents redundant requests to Firebase Storage for the same images
 * by storing URLs keyed by their full path in localStorage, allowing them to persist
 * across page refreshes. The cache includes:
 *
 * 1. URL caching in localStorage with expiration (default: 7 days)
 * 2. Browser-level caching via Next.js Image component cache control
 *
 * Benefits:
 * - Reduces Firebase Storage bandwidth usage
 * - Improves page load performance
 * - Persists across page refreshes
 * - Automatically expires old cache entries
 *
 * Usage:
 * - The cache is used automatically by all functions that fetch image URLs
 * - To force a refresh, use the forceRefresh parameter in getCachedUrl
 * - To clear the cache for a specific image, use clearCacheItem(fullPath)
 * - To clear the entire cache, use clearCache()
 */
interface CacheEntry {
  url: string;
  timestamp: number;
  expiry: number;
}

// Cache configuration
const CACHE_PREFIX = 'firebase_img_cache_';
const DEFAULT_CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

// Check if localStorage is available (not available during SSR)
const isLocalStorageAvailable = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    const testKey = `${CACHE_PREFIX}test`;
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch (e) {
    return false;
  }
};

/**
 * Helper function to get a URL from cache or fetch it from Firebase Storage
 * @param storageRef - Firebase Storage reference
 * @param forceRefresh - Whether to bypass cache and force a refresh
 * @returns Promise resolving to the download URL
 */
const getCachedUrl = async (storageRef: any, forceRefresh = false): Promise<string> => {
  const cacheKey = `${CACHE_PREFIX}${storageRef.fullPath}`;
  const hasLocalStorage = isLocalStorageAvailable();

  // Check if we should use the cached version
  if (!forceRefresh && hasLocalStorage) {
    try {
      const cachedData = localStorage.getItem(cacheKey);

      if (cachedData) {
        const cacheEntry: CacheEntry = JSON.parse(cachedData);
        const now = Date.now();

        // Check if the cache entry is still valid
        if (now < cacheEntry.expiry) {
          console.log(`[Cache Hit] Using cached URL for: ${storageRef.fullPath}`);
          return cacheEntry.url;
        } else {
          console.log(`[Cache Expired] Cache expired for: ${storageRef.fullPath}`);
          localStorage.removeItem(cacheKey);
        }
      }
    } catch (error) {
      console.error('[Cache Error] Error reading from cache:', error);
      // If there's an error reading from cache, we'll fetch from Firebase
    }
  }

  // Fetch from Firebase and cache it
  console.log(`[Cache Miss] Fetching URL for: ${storageRef.fullPath}`);
  const url = await getDownloadURL(storageRef);

  // Only attempt to cache if localStorage is available
  if (hasLocalStorage) {
    try {
      // Store in localStorage with expiry
      const cacheEntry: CacheEntry = {
        url,
        timestamp: Date.now(),
        expiry: Date.now() + DEFAULT_CACHE_EXPIRY
      };

      localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
    } catch (error) {
      console.error('[Cache Error] Error writing to cache:', error);
      // If we can't write to cache, just return the URL
    }
  }

  return url;
};

/**
 * Clear a specific item from the image URL cache
 * Use this when a specific image might have changed or been deleted
 * @param fullPath - The full path of the image in Firebase Storage
 */
export const clearCacheItem = (fullPath: string): void => {
  if (!isLocalStorageAvailable()) return;

  const cacheKey = `${CACHE_PREFIX}${fullPath}`;
  try {
    if (localStorage.getItem(cacheKey)) {
      console.log(`[Cache Clear] Removing cached URL for: ${fullPath}`);
      localStorage.removeItem(cacheKey);
    }
  } catch (error) {
    console.error('[Cache Error] Error clearing cache item:', error);
  }
};

/**
 * Clear the entire image URL cache
 * Use this when many images might have changed or when implementing a refresh feature
 */
export const clearCache = (): void => {
  if (!isLocalStorageAvailable()) return;

  console.log('[Cache Clear] Clearing entire image URL cache');
  try {
    // Get all keys from localStorage
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CACHE_PREFIX)) {
        keys.push(key);
      }
    }

    // Remove all cache entries
    keys.forEach(key => {
      localStorage.removeItem(key);
    });

    console.log(`[Cache Clear] Removed ${keys.length} cached items`);
  } catch (error) {
    console.error('[Cache Error] Error clearing cache:', error);
  }
};

/**
 * Get the cache expiration time for an item
 * @param fullPath - The full path of the image in Firebase Storage
 * @returns The expiration time in milliseconds since epoch, or null if not in cache
 */
export const getCacheExpiry = (fullPath: string): number | null => {
  if (!isLocalStorageAvailable()) return null;

  const cacheKey = `${CACHE_PREFIX}${fullPath}`;
  try {
    const cachedData = localStorage.getItem(cacheKey);
    if (cachedData) {
      const cacheEntry: CacheEntry = JSON.parse(cachedData);
      return cacheEntry.expiry;
    }
  } catch (error) {
    console.error('[Cache Error] Error getting cache expiry:', error);
  }
  return null;
};

// Type for image metadata
export interface ImageItem {
  name: string;
  url: string;
  fullPath: string;
  contentType?: string;
  createdAt?: Date;
}

// Type for operation result with error handling
export interface StorageResult<T> {
  data?: T;
  error?: {
    message: string;
    code?: string;
    original?: any;
  };
}

// Upload an image to Firebase Storage (images folder)
export async function uploadImage(file: File, customFileName?: string): Promise<StorageResult<ImageItem>> {
  try {
    const now = new Date();
    const fileName = customFileName || `${Date.now()}-${file.name}`;
    const storageRef = ref(storage, `images/${fileName}`);

    const snapshot = await uploadBytes(storageRef, file);
    const url = await getCachedUrl(snapshot.ref);

    return {
      data: {
        name: fileName,
        url,
        fullPath: snapshot.ref.fullPath,
        contentType: file.type,
        createdAt: now,
      }
    };
  } catch (error: any) {
    console.error('Error uploading image:', error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to upload images',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while uploading the image',
        code: error.code,
        original: error
      }
    };
  }
}

// Get all images from the images folder and subfolders (up to depth 1)
export async function getImages(): Promise<StorageResult<ImageItem[]>> {
  try {
    const imagesRef = ref(storage, 'images');
    const result = await listAll(imagesRef);

    // Get images from root folder
    const rootImagePromises = result.items.map(async (itemRef) => {
      try {
        const url = await getCachedUrl(itemRef);
        // Extract timestamp from filename if it exists (format: timestamp-filename)
        let createdAt: Date | undefined;
        const timestampMatch = itemRef.name.match(/^(\d+)-/);
        if (timestampMatch && timestampMatch[1]) {
          const timestamp = parseInt(timestampMatch[1]);
          if (!isNaN(timestamp)) {
            createdAt = new Date(timestamp);
          }
        }

        return {
          name: itemRef.name,
          url,
          fullPath: itemRef.fullPath,
          createdAt: createdAt || new Date(0), // Default to epoch if no timestamp found
        };
      } catch (error: any) {
        console.error(`Error getting URL for ${itemRef.fullPath}:`, error);
        // Instead of throwing, we'll return null and filter these out later
        return null;
      }
    });

    // Get images from subfolders (userId folders)
    const subfolderPromises = result.prefixes.map(async (prefix) => {
      try {
        const subfolderResult = await listAll(prefix);

        return Promise.all(
          subfolderResult.items.map(async (itemRef) => {
            try {
              const url = await getCachedUrl(itemRef);
              // Extract timestamp from filename if it exists (format: timestamp-filename)
              let createdAt: Date | undefined;
              const timestampMatch = itemRef.name.match(/^(\d+)-/);
              if (timestampMatch && timestampMatch[1]) {
                const timestamp = parseInt(timestampMatch[1]);
                if (!isNaN(timestamp)) {
                  createdAt = new Date(timestamp);
                }
              }

              return {
                name: itemRef.name,
                url,
                fullPath: itemRef.fullPath,
                createdAt: createdAt || new Date(0), // Default to epoch if no timestamp found
              };
            } catch (error: any) {
              console.error(`Error getting URL for ${itemRef.fullPath}:`, error);
              // Instead of throwing, we'll return null and filter these out later
              return null;
            }
          })
        );
      } catch (error: any) {
        console.error(`Error listing subfolder ${prefix.fullPath}:`, error);
        // Instead of throwing, we'll return an empty array
        return [];
      }
    });

    // Combine and filter out null values (from permission errors)
    const rootImages = await Promise.all(rootImagePromises);
    const subfolderImagesArrays = await Promise.all(subfolderPromises);
    const subfolderImages = subfolderImagesArrays.flat();

    const allImages = [...rootImages, ...subfolderImages].filter(Boolean) as ImageItem[];

    // Sort images by createdAt in descending order (newest first)
    allImages.sort((a, b) => {
      const dateA = a.createdAt ? a.createdAt.getTime() : 0;
      const dateB = b.createdAt ? b.createdAt.getTime() : 0;
      return dateB - dateA; // Descending order
    });

    return { data: allImages };
  } catch (error: any) {
    console.error('Error getting images:', error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to access the images',
          code: error.code,
          original: error
        },
        data: [] // Return empty array instead of null
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while fetching images',
        code: error.code,
        original: error
      },
      data: [] // Return empty array instead of null
    };
  }
}

// Delete an image from Firebase Storage
export async function deleteImage(fullPath: string): Promise<StorageResult<void>> {
  try {
    const imageRef = ref(storage, fullPath);
    await deleteObject(imageRef);

    // Clear the cache for this image
    clearCacheItem(fullPath);

    return { data: undefined };
  } catch (error: any) {
    console.error(`Error deleting image ${fullPath}:`, error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to delete this image',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while deleting the image',
        code: error.code,
        original: error
      }
    };
  }
}

// Get a single image URL by name
export async function getImageUrl(imageName: string): Promise<StorageResult<string>> {
  try {
    const imageRef = ref(storage, `images/${imageName}`);
    const url = await getCachedUrl(imageRef);
    return { data: url };
  } catch (error: any) {
    console.error(`Error getting URL for image ${imageName}:`, error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to access this image',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while accessing the image',
        code: error.code,
        original: error
      }
    };
  }
}

// CHROST FOLDER FUNCTIONS

// Upload an image to Firebase Storage (chrost folder)
export async function uploadChrostImage(file: File, customFileName?: string): Promise<StorageResult<ImageItem>> {
  try {
    const now = new Date();
    const fileName = customFileName || `${Date.now()}-${file.name}`;
    const storageRef = ref(storage, `chrost/${fileName}`);

    const snapshot = await uploadBytes(storageRef, file);
    const url = await getCachedUrl(snapshot.ref);

    return {
      data: {
        name: fileName,
        url,
        fullPath: snapshot.ref.fullPath,
        contentType: file.type,
        createdAt: now,
      }
    };
  } catch (error: any) {
    console.error('Error uploading image to chrost folder:', error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to upload images to chrost folder',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while uploading the image to chrost folder',
        code: error.code,
        original: error
      }
    };
  }
}

// Get all images from the chrost folder
export async function getChrostImages(): Promise<StorageResult<ImageItem[]>> {
  try {
    const imagesRef = ref(storage, 'chrost');
    const result = await listAll(imagesRef);

    // Get images from root folder
    const rootImagePromises = result.items.map(async (itemRef) => {
      try {
        const url = await getCachedUrl(itemRef);
        // Extract timestamp from filename if it exists (format: timestamp-filename)
        let createdAt: Date | undefined;
        const timestampMatch = itemRef.name.match(/^(\d+)-/);
        if (timestampMatch && timestampMatch[1]) {
          const timestamp = parseInt(timestampMatch[1]);
          if (!isNaN(timestamp)) {
            createdAt = new Date(timestamp);
          }
        }

        return {
          name: itemRef.name,
          url,
          fullPath: itemRef.fullPath,
          createdAt: createdAt || new Date(0), // Default to epoch if no timestamp found
        };
      } catch (error: any) {
        console.error(`Error getting URL for ${itemRef.fullPath}:`, error);
        // Instead of throwing, we'll return null and filter these out later
        return null;
      }
    });

    // Get images from subfolders
    const subfolderPromises = result.prefixes.map(async (prefix) => {
      try {
        const subfolderResult = await listAll(prefix);

        return Promise.all(
          subfolderResult.items.map(async (itemRef) => {
            try {
              const url = await getCachedUrl(itemRef);
              // Extract timestamp from filename if it exists (format: timestamp-filename)
              let createdAt: Date | undefined;
              const timestampMatch = itemRef.name.match(/^(\d+)-/);
              if (timestampMatch && timestampMatch[1]) {
                const timestamp = parseInt(timestampMatch[1]);
                if (!isNaN(timestamp)) {
                  createdAt = new Date(timestamp);
                }
              }

              return {
                name: itemRef.name,
                url,
                fullPath: itemRef.fullPath,
                createdAt: createdAt || new Date(0), // Default to epoch if no timestamp found
              };
            } catch (error: any) {
              console.error(`Error getting URL for ${itemRef.fullPath}:`, error);
              // Instead of throwing, we'll return null and filter these out later
              return null;
            }
          })
        );
      } catch (error: any) {
        console.error(`Error listing subfolder ${prefix.fullPath}:`, error);
        // Instead of throwing, we'll return an empty array
        return [];
      }
    });

    // Combine and filter out null values (from permission errors)
    const rootImages = await Promise.all(rootImagePromises);
    const subfolderImagesArrays = await Promise.all(subfolderPromises);
    const subfolderImages = subfolderImagesArrays.flat();

    const allImages = [...rootImages, ...subfolderImages].filter(Boolean) as ImageItem[];

    // Sort images by createdAt in descending order (newest first)
    allImages.sort((a, b) => {
      const dateA = a.createdAt ? a.createdAt.getTime() : 0;
      const dateB = b.createdAt ? b.createdAt.getTime() : 0;
      return dateB - dateA; // Descending order
    });

    return { data: allImages };
  } catch (error: any) {
    console.error('Error getting images from chrost folder:', error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to access the images in chrost folder',
          code: error.code,
          original: error
        },
        data: [] // Return empty array instead of null
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while fetching images from chrost folder',
        code: error.code,
        original: error
      },
      data: [] // Return empty array instead of null
    };
  }
}

// Delete an image from Firebase Storage (chrost folder)
export async function deleteChrostImage(fullPath: string): Promise<StorageResult<void>> {
  try {
    const imageRef = ref(storage, fullPath);
    await deleteObject(imageRef);

    // Clear the cache for this image
    clearCacheItem(fullPath);

    return { data: undefined };
  } catch (error: any) {
    console.error(`Error deleting image ${fullPath} from chrost folder:`, error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to delete this image from chrost folder',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while deleting the image from chrost folder',
        code: error.code,
        original: error
      }
    };
  }
}

// Get a single image URL by name from chrost folder
export async function getChrostImageUrl(imageName: string): Promise<StorageResult<string>> {
  try {
    const imageRef = ref(storage, `chrost/${imageName}`);
    const url = await getCachedUrl(imageRef);
    return { data: url };
  } catch (error: any) {
    console.error(`Error getting URL for image ${imageName} from chrost folder:`, error);
    if (error.code === 'storage/unauthorized') {
      return {
        error: {
          message: 'You do not have permission to access this image from chrost folder',
          code: error.code,
          original: error
        }
      };
    }
    return {
      error: {
        message: error.message || 'An error occurred while accessing the image from chrost folder',
        code: error.code,
        original: error
      }
    };
  }
}
