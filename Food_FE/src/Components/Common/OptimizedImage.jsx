import React, { useMemo, useState } from "react";

/**
 * Lightweight image wrapper:
 * - Keeps layout stable (use with a fixed-size/aspect-ratio container)
 * - Shows a placeholder until loaded
 * - Uses decoding="async" and lazy-loading by default
 * - Supports fetchPriority for above-the-fold images
 */
export default function OptimizedImage({
  src,
  alt = "",
  className = "",
  loading = "lazy",
  fetchPriority,
  fallbackSrc = "/highlandWhiteLogo.png",
  onClick,
}) {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const finalSrc = useMemo(() => {
    if (!src) return "";
    return src;
  }, [src]);

  if (error) {
    return (
      <img
        src={fallbackSrc}
        alt={alt}
        className={className}
        loading={loading}
        decoding="async"
        onClick={onClick}
      />
    );
  }

  return (
    <>
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-highlands-tan/60 animate-pulse"
        />
      )}
      <img
        src={finalSrc}
        alt={alt}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"}`}
        loading={loading}
        decoding="async"
        {...(fetchPriority ? { fetchPriority } : {})}
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        onClick={onClick}
      />
    </>
  );
}

