import Image from 'next/image';
import { ChrostItem } from '@/lib/firestore';

interface ChrostItemCardProps {
  item: ChrostItem;
}

export default function ChrostItemCard({ item }: ChrostItemCardProps) {
  const formattedDate = new Date(item.updatedAt).toLocaleDateString();

  return (
    <div className="card">
      {item.imageUrl && (
        <div className="relative h-48 w-full">
          <Image
            src={item.imageUrl}
            alt={item.title}
            fill
            className="object-cover"
            unoptimized={false}
            loading="lazy"
            // Add cache control to ensure browser caching
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
        {item.description && (
          <p className="text-gray-600 dark:text-gray-300 mb-4">{item.description}</p>
        )}
        {item.messages && item.messages.length > 0 && (
          <div className="mb-4">
            <h4 className="text-lg font-medium mb-2">Zprávy:</h4>
            <ul className="list-disc pl-5">
              {item.messages.map((message, index) => (
                <li key={index} className="text-gray-600 dark:text-gray-300">{message}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Poslední zpráva: {formattedDate}
        </div>
      </div>
    </div>
  );
}
