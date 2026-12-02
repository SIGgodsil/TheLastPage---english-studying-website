"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { ImageInfo } from "@/lib/images";
import BottomSheet, { CloseButton } from "./BottomSheet";

type Opened = { image: ImageInfo; alt: string };

type ImagesValue = {
  /** The image for a key, or null when this screen has none (it is then skipped). */
  get: (key: string | undefined) => ImageInfo | null;
  /** Show an image larger in a sheet. Closing it returns to the same place. */
  open: (image: ImageInfo, alt: string) => void;
};

const ImagesContext = createContext<ImagesValue>({ get: () => null, open: () => {} });

/** The images one screen may show, plus the optional full-size viewer. */
export function ImagesProvider({ images, children }: { images: Record<string, ImageInfo>; children: ReactNode }) {
  const [opened, setOpened] = useState<Opened | null>(null);
  const get = useCallback((key: string | undefined) => (key ? (images[key] ?? null) : null), [images]);
  const open = useCallback((image: ImageInfo, alt: string) => setOpened({ image, alt }), []);
  const value = useMemo(() => ({ get, open }), [get, open]);

  return (
    <ImagesContext value={value}>
      {children}
      <BottomSheet open={opened !== null} onClose={() => setOpened(null)} labelledBy="image-viewer-title">
        {opened && <Viewer {...opened} onClose={() => setOpened(null)} />}
      </BottomSheet>
    </ImagesContext>
  );
}

export function useImages(): ImagesValue {
  return useContext(ImagesContext);
}

function Viewer({ image, alt, onClose }: Opened & { onClose: () => void }) {
  return (
    <figure className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="image-viewer-title" className="eyebrow text-muted">
          Ảnh trong truyện
        </h2>
        <CloseButton onClose={onClose} />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- files are pre-sized offline */}
      <img
        src={image.src}
        srcSet={image.srcSet}
        sizes="(max-width: 576px) 100vw, 576px"
        width={image.width}
        height={image.height}
        alt={alt}
        className="h-auto w-full rounded-2xl border border-line"
        style={{ backgroundImage: `url("${image.blur}")`, backgroundSize: "cover" }}
      />
      {alt && (
        <figcaption lang="en" className="text-center text-muted italic">
          {alt}
        </figcaption>
      )}
    </figure>
  );
}
