'use client'

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { ImageItem, deleteImage } from '@/lib/storage';
import { useAuth } from '@/contexts/AuthContext';

interface ImageGalleryProps {
  images: ImageItem[];
}

interface LazyImageProps {
  image: ImageItem;
  onClick: () => void;
}

// LazyImage component that loads images only when they're visible
function LazyImage({ image, onClick }: LazyImageProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={imgRef}
      className="relative h-64 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
      onClick={onClick}
    >
      {isVisible ? (
        <>
          {!isLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-200 dark:bg-gray-700">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          )}
          <Image
            src={image.url}
            alt={image.name}
            fill
            loading="lazy"
            className="object-cover"
            onLoad={() => setIsLoaded(true)}
            unoptimized={false}
            priority={false}
            // Add cache control to ensure browser caching
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </>
      ) : (
        <div className="absolute inset-0 bg-gray-200 dark:bg-gray-700"></div>
      )}
    </div>
  );
}

export default function ImageGallery({ images }: ImageGalleryProps) {
  const { user } = useAuth();
  const [selectedImage, setSelectedImage] = useState<ImageItem | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const openModal = (image: ImageItem) => {
    setSelectedImage(image);
    setError(null);
  };

  const closeModal = () => {
    setSelectedImage(null);
    setError(null);
  };

  const handleDownload = (image: ImageItem) => {
    try {
      // Create a temporary anchor element
      const link = document.createElement('a');
      link.href = image.url;
      link.download = image.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading image:', error);
      setError('Failed to download image');
    }
  };

  const handleDelete = async (image: ImageItem) => {
    if (!user) {
      setError('You must be logged in to delete images');
      return;
    }

    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      setDeleting(image.fullPath);
      const result = await deleteImage(image.fullPath);

      if (result.error) {
        setError(result.error.message || 'Failed to delete image');
      } else {
        closeModal();
        // Remove the image from the list (would require prop update in parent)
        window.location.reload(); // Simple solution to refresh the page
      }
    } catch (error: any) {
      console.error('Unexpected error deleting image:', error);
      setError('An unexpected error occurred while deleting the image');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Fotky</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((image) => (
          <LazyImage
            key={image.fullPath}
            image={image}
            onClick={() => openModal(image)}
          />
        ))}
      </div>

      {/* Modal for displaying selected image */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={closeModal}>
          <div className="relative max-w-4xl max-h-[90vh] w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="relative h-[70vh] w-full">
              <Image
                src={selectedImage.url}
                alt={selectedImage.name}
                fill
                priority
                className="object-contain"
                unoptimized={false}
                // Add cache control to ensure browser caching
                sizes="100vw"
              />
            </div>
            <button
              className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full w-8 h-8 flex items-center justify-center"
              onClick={closeModal}
            >
              ✕
            </button>

            {/* Image details and actions */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              {error && (
                <div className="mb-4 p-2 bg-red-100 text-red-700 rounded">
                  {error}
                </div>
              )}

              <h3 className="text-xl font-semibold mb-2">{selectedImage.name}</h3>

              <div className="mb-4 text-sm text-gray-600 dark:text-gray-300">
                <p><strong>Path:</strong> {selectedImage.fullPath}</p>
                {selectedImage.contentType && (
                  <p><strong>Type:</strong> {selectedImage.contentType}</p>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleDownload(selectedImage)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded"
                >
                  Download
                </button>

                {user && (
                  <button
                    onClick={() => handleDelete(selectedImage)}
                    disabled={deleting === selectedImage.fullPath}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded disabled:opacity-50"
                  >
                    {deleting === selectedImage.fullPath ? 'Deleting...' : 'Delete'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {images.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No images found in the gallery.
        </div>
      )}
    </div>
  );
}
