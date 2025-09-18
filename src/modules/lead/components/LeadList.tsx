import { useCallback, useEffect, useRef } from 'react';

import { LoadingSpinner } from '../../../shared/components/LoadingSpinner';
import { ResponsiveTable } from '../../../shared/components/ResponsiveTable';
import type { Lead } from '../../../shared/utils/api';

interface LeadListProps {
  leads: Lead[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  error: string | null;
  onLeadClick: (lead: Lead) => void;
  onLoadMore: () => void;
}

export const LeadList = ({
  leads,
  isLoading,
  isLoadingMore,
  hasMore,
  error,
  onLeadClick,
  onLoadMore,
}: LeadListProps) => {
  const scrollObserverRef = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [target] = entries;
      if (target.isIntersecting && hasMore && !isLoadingMore) {
        onLoadMore();
      }
    },
    [hasMore, isLoadingMore, onLoadMore]
  );

  useEffect(() => {
    const element = scrollObserverRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      threshold: 0,
      rootMargin: '20px',
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <LoadingSpinner size="lg" />
        <span className="text-muted-foreground ml-2">Loading leads...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 text-center">
        <div className="bg-destructive/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
          <svg
            className="text-destructive h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
            />
          </svg>
        </div>
        <div className="text-destructive text-lg font-medium">{error}</div>
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="py-16 text-center">
        <div className="bg-muted mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
          <svg
            className="text-muted-foreground h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
            />
          </svg>
        </div>
        <div className="text-muted-foreground text-lg font-medium">
          No leads found
        </div>
        <p className="text-muted-foreground mt-1 text-sm">
          Try adjusting your search or filter criteria
        </p>
      </div>
    );
  }

  return (
    <div>
      <ResponsiveTable leads={leads} onLeadClick={onLeadClick} />

      {hasMore && <div ref={scrollObserverRef} className="h-4" />}

      {isLoadingMore && (
        <div className="mt-4 flex justify-center">
          <div className="text-muted-foreground flex items-center gap-2">
            <LoadingSpinner size="sm" />
            <span>Loading more leads...</span>
          </div>
        </div>
      )}

      {hasMore && !isLoadingMore && (
        <div className="mt-6 flex justify-center">
          <button
            onClick={onLoadMore}
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex items-center gap-2 rounded-md px-4 py-2 transition-colors"
          >
            <span>Load more leads</span>
          </button>
        </div>
      )}
    </div>
  );
};
