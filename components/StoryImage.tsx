"use client";

import { useState, type CSSProperties } from "react";
import type { ImageInfo } from "@/lib/images";
import { useImageMode } from "./useImageMode";

type Props = {
  image: ImageInfo;
  /** English description; "" for a decorative image. */
  alt: string;
  /** The `sizes` attribute: how wide the image is drawn. */
  sizes: string;
  className?: string;
  /** Load at once (the first image on a screen). Otherwise lazy. */
  eager?: boolean;
  /** Start blurred and sharpen once loaded: the cliffhanger reveal. */
  reveal?: boolean;
  /** Tap to see it larger. Optional: nothing ever waits for it. */
  onOpen?: () => void;
  /**
   * Inside a link (a story cover): in data-saving mode it keeps its blurred
   * placeholder instead of offering a "Xem ảnh" button, since a button cannot
   * sit inside a link.
   */
  inLink?: boolean;
};

/**
 * One story image: no layout shift (the box has the image's shape before it
 * loads), the blurred placeholder behind it, lazy loading, and the data-saving
 * mode. If the file fails, the image hides itself and the line reads as before.
 */
export default function StoryImage({ image, alt, sizes, className = "", eager, reveal, onOpen, inLink }: Props) {
  const mode = useImageMode();
  const [asked, setAsked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (failed) return null;

  const box: CSSProperties = {
    aspectRatio: `${image.width} / ${image.height}`,
    backgroundImage: `url("${image.blur}")`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
  // Full width unless the caller sets a width (a small cover on a card).
  const width = /(^|\s)w-/.test(className) ? "" : "w-full";
  const frame = `relative block overflow-hidden bg-line ${width} ${className}`;

  if (mode === "tap" && !asked) {
    if (inLink) return <span aria-hidden className={frame} style={box} />;
    return (
      <div className={frame} style={box}>
        <button
          type="button"
          onClick={() => setAsked(true)}
          className="absolute inset-0 flex items-center justify-center"
          aria-label={alt ? `Xem ảnh: ${alt}` : "Xem ảnh"}
        >
          <span className="rounded-full bg-paper/90 px-3.5 py-1.5 text-sm text-ink shadow-paper">Xem ảnh</span>
        </button>
      </div>
    );
  }

  // Files are pre-sized offline: next/image would spend the Vercel Hobby image quota.
  const img = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      // An image from the server HTML can finish before React attaches onLoad.
      ref={(el) => {
        if (el?.complete && el.naturalWidth > 0 && !loaded) setLoaded(true);
      }}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`block size-full object-cover transition-[filter,transform,opacity] ${
        reveal ? "duration-[1400ms] ease-out" : "duration-300"
      } ${loaded ? "opacity-100" : "opacity-0"} ${reveal && !loaded ? "scale-105 blur-xl" : ""}`}
    />
  );

  if (!onOpen) {
    return (
      <div className={frame} style={box}>
        {img}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${frame} cursor-zoom-in`}
      style={box}
      aria-label={alt ? `Phóng to ảnh: ${alt}` : "Phóng to ảnh"}
    >
      {img}
    </button>
  );
}
