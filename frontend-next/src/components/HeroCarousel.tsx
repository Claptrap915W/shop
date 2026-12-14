'use client';

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ButtonLink } from '@/components/ui/Button';
import { formatPrice, toProxyMediaPath } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { ProductListItem } from '@/types/api';

interface HeroCarouselProps {
  products: ProductListItem[];
}

const AUTO_ADVANCE_MS = 3500;
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return () => {};
  }
  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

export default function HeroCarousel({ products }: HeroCarouselProps) {
  const t = useTranslations('HomePage');
  const tCommon = useTranslations('Common');

  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const slideCount = products.length;
  const currentIndex = slideCount > 0 ? activeIndex % slideCount : 0;
  const isPaused =
    isHovered || isFocused || prefersReducedMotion || slideCount <= 1;

  useEffect(() => {
    if (isPaused) {
      return;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slideCount);
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(timerId);
  }, [isPaused, slideCount]);

  if (slideCount === 0) {
    return null;
  }

  function goToPrev() {
    setActiveIndex((prev) => (prev - 1 + slideCount) % slideCount);
  }

  function goToNext() {
    setActiveIndex((prev) => (prev + 1) % slideCount);
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsFocused(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (slideCount <= 1) return;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrev();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
    }
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('heroAria')}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="overflow-hidden rounded-3xl border border-border bg-surface shadow-sm"
    >
      <div className="grid grid-cols-1 lg:h-[580px] lg:min-h-[520px] lg:max-h-[680px] lg:grid-cols-2">
        <div className="flex flex-col justify-center bg-nav px-6 py-8 sm:px-10 sm:py-12 lg:px-14">
          <div className="grid grid-cols-1 grid-rows-1">
            {products.map((product, index) => {
              const isActive = index === currentIndex;
              const HeadingTag = isActive ? 'h1' : 'p';

              return (
                <div
                  key={product.id}
                  aria-hidden={!isActive || undefined}
                  className={cn(
                    'col-start-1 row-start-1 flex flex-col justify-center transition-opacity duration-500 ease-in-out motion-reduce:transition-none',
                    isActive
                      ? 'pointer-events-auto z-10 opacity-100'
                      : 'pointer-events-none z-0 opacity-0',
                  )}
                >
                  {product.category && (
                    <Link
                      href={`/products?category=${encodeURIComponent(product.category.slug)}`}
                      tabIndex={isActive ? undefined : -1}
                      className="self-start rounded-full border border-input bg-surface px-3.5 py-1 text-xs font-semibold tracking-wider text-accent transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {product.category.name}
                    </Link>
                  )}

                  <HeadingTag className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
                    {product.name}
                  </HeadingTag>

                  <div className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {t('heroPriceLabel')}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">
                      {formatPrice(product.base_price)}
                    </p>
                  </div>

                  <div className="mt-8">
                    <ButtonLink
                      href={`/products/${product.slug}`}
                      variant="primary"
                      size="lg"
                      tabIndex={isActive ? undefined : -1}
                    >
                      <span>{t('heroViewDetail')}</span>
                      <ArrowRight aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative aspect-[3/4] max-h-[520px] w-full overflow-hidden bg-muted lg:aspect-auto lg:h-full lg:max-h-none">
          {products.map((product, index) => {
            const isActive = index === currentIndex;
            const imgSrc = toProxyMediaPath(product.image);

            return (
              <div
                key={product.id}
                aria-hidden={!isActive || undefined}
                className={cn(
                  'absolute inset-0 transition-opacity duration-500 ease-in-out motion-reduce:transition-none',
                  isActive
                    ? 'z-10 opacity-100'
                    : 'pointer-events-none z-0 opacity-0',
                )}
              >
                {imgSrc ? (
                  <Image
                    src={imgSrc}
                    alt={product.name}
                    fill
                    loading={index === 0 ? 'eager' : 'lazy'}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground/70">
                    {tCommon('noImage')}
                  </div>
                )}
              </div>
            );
          })}

          {slideCount > 1 && (
            <>
              <button
                type="button"
                onClick={goToPrev}
                aria-label={t('heroPrevAria')}
                className="absolute left-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-input bg-surface text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronLeft className="size-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={goToNext}
                aria-label={t('heroNextAria')}
                className="absolute right-3 top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-input bg-surface text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <ChevronRight className="size-5" aria-hidden="true" />
              </button>

              <div
                role="group"
                aria-label={t('heroSlideDotsAria')}
                className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 shadow-sm"
              >
                {products.map((product, index) => {
                  const isActive = index === currentIndex;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={t('heroGoToSlideAria', { index: index + 1 })}
                      aria-current={isActive ? 'true' : undefined}
                      className={cn(
                        'h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                        isActive
                          ? 'w-6 bg-accent'
                          : 'w-2 bg-input hover:bg-muted-foreground',
                      )}
                    />
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
