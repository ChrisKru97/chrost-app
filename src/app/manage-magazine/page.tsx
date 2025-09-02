'use client';

import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { getChrostImages, uploadChrostImage, deleteChrostImage, ImageItem } from '@/lib/storage';
import Image from 'next/image';
import AuthenticatedContent from '@/components/AuthenticatedContent';
import { useAuth } from '@/contexts/AuthContext';

// Loading component
function Loading() {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}

// Upload Form Component
function UploadForm({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!file) {
      setMessage({ text: 'Please select a file to upload', type: 'error' });
      return;
    }

    try {
      setIsUploading(true);
      setMessage({ text: '', type: '' });

      // Upload image to Firebase Storage (chrost bucket)
      const imageResult = await uploadChrostImage(file);

      if (imageResult.error) {
        setMessage({ text: imageResult.error.message, type: 'error' });
        return;
      }

      if (!imageResult.data) {
        setMessage({ text: 'Failed to upload image', type: 'error' });
        return;
      }

      // Reset form
      setFile(null);
      setMessage({ text: 'Upload successful!', type: 'success' });

      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

      // Notify parent component
      onUploadSuccess();

    } catch (error) {
      console.error('Unexpected upload error:', error);
      setMessage({ text: 'An unexpected error occurred. Please try again.', type: 'error' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="card p-6 max-w-xl mx-auto mb-8">
      <h2 className="text-xl font-semibold mb-4">Upload New Image</h2>

      {message.text && (
        <div className={`p-3 mb-4 rounded ${message.type === 'error' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 mb-1">
            Image
          </label>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-md file:border-0
              file:text-sm file:font-semibold
              file:bg-primary file:text-white
              hover:file:bg-primary/90"
            required
          />
          {file && (
            <p className="mt-1 text-sm text-gray-500">
              Selected file: {file.name}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isUploading}
          className={`btn btn-primary w-full ${isUploading ? 'opacity-70 cursor-not-allowed' : ''}`}
        >
          {isUploading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Uploading...
            </span>
          ) : 'Upload'}
        </button>
      </form>
    </div>
  );
}

// Image Gallery with Delete Functionality
function ManageImageGallery({ images, onDelete, refreshImages }: {
  images: ImageItem[],
  onDelete: (image: ImageItem) => Promise<void>,
  refreshImages: () => void
}) {
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Manage Images</h2>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((image) => (
          <div key={image.fullPath} className="relative group">
            <div className="relative h-64 rounded-lg overflow-hidden">
              <Image
                src={image.url}
                alt={image.name}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
            <div className="mt-2">
              <p className="text-sm font-medium truncate">{image.name}</p>
              <button
                onClick={async () => {
                  if (confirm('Are you sure you want to delete this image?')) {
                    try {
                      setDeleting(image.fullPath);
                      await onDelete(image);
                      refreshImages();
                    } catch (err: any) {
                      setError(err.message || 'Failed to delete image');
                    } finally {
                      setDeleting(null);
                    }
                  }
                }}
                disabled={deleting === image.fullPath}
                className="mt-2 px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded disabled:opacity-50"
              >
                {deleting === image.fullPath ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {images.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No images found. Upload some images to get started.
        </div>
      )}
    </div>
  );
}

// Main component
function ManageImagesClient() {
  const { user } = useAuth();
  const [images, setImages] = useState<ImageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const result = await getChrostImages();

      if (result.error) {
        setError(result.error.message || 'Failed to fetch images');
      } else {
        setImages(result.data || []);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching images');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchImages();
  }, []);

  const handleDelete = async (image: ImageItem) => {
    const result = await deleteChrostImage(image.fullPath);
    if (result.error) {
      throw new Error(result.error.message || 'Failed to delete image');
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (error) {
    return (
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4">Manage Images</h2>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <UploadForm onUploadSuccess={fetchImages} />
      <ManageImageGallery
        images={images}
        onDelete={handleDelete}
        refreshImages={fetchImages}
      />
    </div>
  );
}

export default function ManageImagesPage() {
  return (
    <AuthenticatedContent>
      <ManageImagesClient />
    </AuthenticatedContent>
  );
}
