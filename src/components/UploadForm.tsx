'use client';

import { useState, FormEvent, ChangeEvent } from 'react';
import { uploadImage } from '@/lib/storage';
import { addChrostItem } from '@/lib/firestore';

export default function UploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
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

    if (!title.trim()) {
      setMessage({ text: 'Please enter a title', type: 'error' });
      return;
    }

    try {
      setIsUploading(true);
      setMessage({ text: '', type: '' });

      // Upload image to Firebase Storage
      const imageResult = await uploadImage(file);

      if (imageResult.error) {
        setMessage({ text: imageResult.error.message, type: 'error' });
        return;
      }

      if (!imageResult.data) {
        setMessage({ text: 'Failed to upload image', type: 'error' });
        return;
      }

      // Add item to Firestore with image URL
      const addResult = await addChrostItem({
        title,
        description,
        imageUrl: imageResult.data.url,
      });

      if (addResult.error) {
        setMessage({ text: addResult.error.message, type: 'error' });
        return;
      }

      // Reset form
      setFile(null);
      setTitle('');
      setDescription('');
      setMessage({ text: 'Upload successful!', type: 'success' });

      // Reset file input
      const fileInput = document.getElementById('file-upload') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (error) {
      console.error('Unexpected upload error:', error);
      setMessage({ text: 'An unexpected error occurred. Please try again.', type: 'error' });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="card p-6 max-w-xl mx-auto">
      <h2 className="text-xl font-semibold mb-4">Upload New Item</h2>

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

        <div className="mb-4">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            required
          />
        </div>

        <div className="mb-4">
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input min-h-[100px]"
          />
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
