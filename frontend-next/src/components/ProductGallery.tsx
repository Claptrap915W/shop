'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
}

interface ProductGalleryProps {
  images: GalleryImage[];
}

export default function ProductGallery({ images }: ProductGalleryProps) {
  const t = useTranslations('ProductGallery');
  const tCommon = useTranslations('Common');
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const safeImageIndex =
    activeImageIndex < images.length ? activeImageIndex : 0;
  const currentImage = images[safeImageIndex] ?? null;

  return (
    <div className="space-y-4">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-border bg-muted">
        {currentImage ? (
          <Image
            src={currentImage.src}
            alt={currentImage.alt}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover object-top"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground/70">
            {tCommon('noImage')}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div
          aria-label={t('thumbnailsAria')}
          className="grid grid-cols-4 gap-3 sm:grid-cols-5"
        >
          {images.map((img, index) => {
            const isSelected = index === safeImageIndex;
            return (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveImageIndex(index)}
                aria-label={t('viewImageAria', { index: index + 1 })}
                aria-pressed={isSelected}
                className={`relative aspect-square overflow-hidden rounded-xl border bg-muted transition-colors ${
                  isSelected
                    ? 'border-primary'
                    : 'border-border hover:border-input'
                }`}
              >
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="120px"
                  className="object-cover object-top"
                />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
