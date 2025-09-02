'use client';

import { useState, useEffect } from 'react';
import { getChrostItems } from '@/lib/firestore';
import ChrostItemCard from '@/components/ChrostItemCard';
import AuthenticatedContent from '@/components/AuthenticatedContent';
import { ChrostItem } from '@/lib/firestore';

// Loading component
function Loading() {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
    </div>
  );
}

// Client component to fetch Chrost items
function ChrostItemsClient() {
  const [result, setResult] = useState<{
    data?: ChrostItem[];
    error?: { message: string };
    loading: boolean;
  }>({
    loading: true
  });

  useEffect(() => {
    const fetchItems = async () => {
      try {
        const fetchedResult = await getChrostItems();
        setResult({
          data: fetchedResult.data,
          error: fetchedResult.error,
          loading: false
        });
      } catch (error: any) {
        setResult({
          error: { message: error.message || 'An error occurred while fetching items' },
          loading: false
        });
      }
    };

    fetchItems();
  }, []);

  if (result.loading) {
    return <Loading />;
  }

  return (
    <div className="mb-12">
      <h2 className="text-2xl font-bold mb-4">Zprávy od jednotlivých účastníku</h2>

      {result.error ? (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-bold">Error</p>
          <p>{result.error.message}</p>
        </div>
      ) : result.data && result.data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {result.data.map((item) => (
            <ChrostItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-gray-500">
          No items found in the Chrost collection.
        </div>
      )}
    </div>
  );
}


export default function Home() {
  return (
      <AuthenticatedContent>
        <ChrostItemsClient />
      </AuthenticatedContent>
  );
}
