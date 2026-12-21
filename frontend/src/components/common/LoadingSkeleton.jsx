import React from 'react';

export const LoadingSkeleton = ({ rows = 5, cols = 4 }) => {
  return (
    <div className="wp-panel p-6 animate-pulse">
      <div className="h-5 bg-paper-3 rounded w-1/4 mb-6" />
      <div className="space-y-4">
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="flex gap-4 pb-3 border-b border-rule last:border-0">
            {Array.from({ length: cols }).map((_, c) => (
              <div
                key={c}
                className="h-3.5 bg-paper-3 rounded"
                style={{ width: `${100 / cols}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
