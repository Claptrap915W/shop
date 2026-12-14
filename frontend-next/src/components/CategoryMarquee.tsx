import { Fragment } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import type { CategoryNode } from '@/types/api';

interface CategoryMarqueeProps {
  categories: CategoryNode[];
}

const MIN_ITEMS_PER_TRACK = 12;

export default function CategoryMarquee({ categories }: CategoryMarqueeProps) {
  const t = useTranslations('HomePage');

  if (categories.length === 0) {
    return null;
  }

  const repeatCount = Math.max(
    1,
    Math.ceil(MIN_ITEMS_PER_TRACK / categories.length),
  );
  const trackCopies = Array.from(
    { length: repeatCount },
    (_, copyIndex) => copyIndex,
  );

  return (
    <section
      aria-label={t('categoriesAria')}
      className="group w-full overflow-hidden border-y border-border bg-nav py-5"
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:justify-center">
        {[0, 1].map((trackIndex) => {
          const isDuplicateTrack = trackIndex === 1;

          return (
            <ul
              key={trackIndex}
              aria-hidden={isDuplicateTrack || undefined}
              className={cn(
                'flex min-w-[100vw] shrink-0 items-center justify-around gap-8 pr-8 sm:gap-12 sm:pr-12 motion-reduce:min-w-0 motion-reduce:w-full',
                isDuplicateTrack
                  ? 'motion-reduce:hidden'
                  : 'motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4 motion-reduce:px-4 motion-reduce:pr-4',
              )}
            >
              {trackCopies.map((copyIndex) => {
                const isDuplicateCopy = isDuplicateTrack || copyIndex > 0;

                return (
                  <Fragment key={copyIndex}>
                    {categories.map((cat) => (
                      <li
                        key={`${trackIndex}-${copyIndex}-${cat.id}`}
                        aria-hidden={isDuplicateCopy || undefined}
                        className={cn(
                          'flex items-center gap-8 sm:gap-12',
                          isDuplicateCopy && 'motion-reduce:hidden',
                        )}
                      >
                        <Link
                          href={`/products?category=${encodeURIComponent(cat.slug)}`}
                          tabIndex={isDuplicateCopy ? -1 : undefined}
                          className="whitespace-nowrap text-2xl font-bold tracking-tight text-accent transition-colors hover:text-gold sm:text-3xl"
                        >
                          {cat.name}
                        </Link>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 61 60"
                          fill="none"
                          aria-hidden="true"
                          className="size-5 shrink-0 text-gold opacity-40 sm:size-7"
                        >
                          <path
                            d="M29.302 -0.00499268L38.533 21.2005L60.3307 28.9297L39.1253 38.1607L31.396 59.9585L22.165 38.753L0.367297 31.0237L21.5728 21.7928L29.302 -0.00499268Z"
                            fill="currentColor"
                          />
                        </svg>
                      </li>
                    ))}
                  </Fragment>
                );
              })}
            </ul>
          );
        })}
      </div>
    </section>
  );
}
