"use client";

import type { ImageRef } from "@/lib/schema";
import { useImages } from "./ImagesContext";
import StoryImage from "./StoryImage";

type Props = {
  scene: ImageRef;
  /** Sharpen from blur on arrival: this picture was the last page's cliffhanger teaser. */
  reveal?: boolean;
};

/** The page's scene picture at the top of the chat, above the first line. */
export default function SceneImage({ scene, reveal }: Props) {
  const { get, open } = useImages();
  const image = get(scene.src);
  if (!image) return null;
  return (
    <figure className="mb-2">
      <StoryImage
        image={image}
        alt={scene.alt}
        sizes="(max-width: 576px) calc(100vw - 1.5rem), 552px"
        eager
        reveal={reveal}
        onOpen={() => open(image, scene.alt)}
        className="shadow-paper rounded-2xl border border-line"
      />
    </figure>
  );
}
