/**
 * ImagePreview Component - Display image preview
 */

import Image from 'next/image';

export default function ImagePreview({ file, previewUrl, alt = 'Preview' }) {
  if (!previewUrl && !file) {
    return (
      <div className="w-full h-48 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300">
        <div className="text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <p className="mt-2 text-sm text-gray-500">No image selected</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-300">
      <Image
        src={previewUrl}
        alt={alt}
        fill
        quality={85}
        className="object-contain"
        unoptimized={previewUrl?.startsWith('blob:')}
      />
    </div>
  );
}
