'use client';

import { useState, useEffect } from 'react';
import { getImages } from '@/lib/storage';
import ImageGallery from '@/components/ImageGallery';
import AuthenticatedContent from '@/components/AuthenticatedContent';
import { ImageItem } from '@/lib/storage';

// Loading component
function Loading() {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}

// Client component to fetch images
function ImagesClient() {
  const [result, setResult] = useState<{
    data?: ImageItem[];
    error?: { message: string };
    loading: boolean;
  }>({
    loading: true
  });

  useEffect(() => {
    const fetchImages = async () => {
      try {
        const fetchedResult = await getImages();
        setResult({
          data: fetchedResult.data,
          error: fetchedResult.error,
          loading: false
        });
      } catch (error: any) {
        setResult({
          error: { message: error.message || 'An error occurred while fetching images' },
          loading: false
        });
      }
    };

    fetchImages();
  }, []);

  if (result.loading) {
    return <Loading />;
  }

  if (result.error) {
    return (
      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-4">Fotky</h2>
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Chyba</p>
          <p>{result.error.message}</p>
        </div>
      </div>
    );
  }

  return <ImageGallery images={result.data || []} />;
}

export default function ImagesPage() {
  return (
      <AuthenticatedContent>
        <ImagesClient />
      </AuthenticatedContent>
  );
}
