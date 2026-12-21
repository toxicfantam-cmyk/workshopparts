import React, { useRef, useState, useLayoutEffect } from 'react';

/**
 * Fluid sliding liquid-glass filter bar.
 * Moves the active thumb smoothly via GPU transform (never animating width/left).
 */
export const FluidTabs = ({
  items = [],
  value,
  onChange,
  variant = 'liquid',
  tone = 'light',
  className = '',
  ariaLabel = 'Filter options',
}) => {
  const containerRef = useRef(null);
  const btnRefs = useRef({});
  const [thumb, setThumb] = useState({ x: 0, w: 0, ready: false });

  useLayoutEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const activeBtn = btnRefs.current[value];
      if (!container || !activeBtn) {
        setThumb((prev) => ({ ...prev, ready: false }));
        return;
      }
      setThumb({
        x: activeBtn.offsetLeft,
        w: activeBtn.offsetWidth,
        ready: true,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [value, items.length]);

  const isDark = tone === 'dark';

  if (variant === 'underline') {
    return (
      <div
        ref={containerRef}
        role="tablist"
        aria-label={ariaLabel}
        className={`relative flex items-center gap-1 overflow-x-auto border-b border-rule ${className}`}
      >
        {thumb.ready && (
          <span
            aria-hidden="true"
            className="wp-underline-thumb"
            style={{
              width: `${thumb.w}px`,
              transform: `translate3d(${thumb.x}px, 0, 0)`,
              opacity: thumb.ready ? 1 : 0,
            }}
          />
        )}
        {items.map((item) => {
          const active = item.id === value;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              ref={(el) => {
                btnRefs.current[item.id] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={`relative px-3.5 py-2.5 text-[13px] inline-flex items-center gap-2 whitespace-nowrap transition-colors duration-[150ms] ${
                active ? 'text-ink font-medium' : 'text-ink-muted hover:text-ink'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.7} />}
              <span>{item.label}</span>
              {item.count !== undefined && item.count !== null && (
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label={ariaLabel}
      className={`wp-liquid-track ${className}`}
    >
      {thumb.ready && (
        <span
          aria-hidden="true"
          className={`wp-liquid-thumb ${isDark ? 'wp-liquid-thumb-dark' : ''}`}
          style={{
            width: `${thumb.w}px`,
            transform: `translate3d(${thumb.x}px, 0, 0)`,
            opacity: thumb.ready ? 1 : 0,
          }}
        />
      )}
      {items.map((item) => {
        const active = item.id === value;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={item.ariaLabel || item.label}
            onClick={() => onChange(item.id)}
            className={`wp-liquid-btn ${isDark ? 'wp-liquid-btn-dark' : ''}`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={1.75} />}
            {item.label && <span>{item.label}</span>}
            {item.count !== undefined && item.count !== null && (
              <span
                className={`font-mono text-[11px] tabular-nums ${
                  active && isDark ? 'text-paper-3' : 'text-ink-muted'
                }`}
              >
                {item.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
