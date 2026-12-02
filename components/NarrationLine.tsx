"use client";

import { useState } from "react";
import type { ImageRef } from "@/lib/schema";
import { useImages } from "./ImagesContext";
import StoryImage from "./StoryImage";
import StoryText from "./StoryText";
import PatternNote from "./PatternNote";
import TranslateButton, { NoteButton } from "./TranslateButton";

type Props = {
  text: string;
  vi?: string;
  note?: string;
  accent?: boolean;
  /** A scene picture just above the line. */
  image?: ImageRef;
};

/** A short scene line between messages: centred, italic, muted, no bubble. */
export default function NarrationLine({ text, vi, note, accent, image: picture }: Props) {
  const [showVi, setShowVi] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const { get, open } = useImages();
  const image = get(picture?.src);
  return (
    <div className={`mx-auto flex max-w-[85%] flex-col items-center py-2 text-center ${image ? "w-full" : ""}`}>
      {image && picture && (
        <StoryImage
          image={image}
          alt={picture.alt}
          sizes="(max-width: 576px) 80vw, 470px"
          onOpen={() => open(image, picture.alt)}
          className="mb-3 rounded-2xl border border-line"
        />
      )}
      {accent && <span aria-hidden className="mb-2 h-px w-10 bg-wine/40" />}
      <p className={`leading-relaxed italic ${accent ? "text-xl text-wine" : "text-[1.02rem] text-muted"}`}>
        <StoryText text={text} />
      </p>
      {vi && showVi && <p className="mt-1 text-sm text-muted">{vi}</p>}
      {note && showNote && <PatternNote note={note} className="mt-1.5 rounded-xl bg-card px-3 py-2 text-left" />}
      {(vi || note) && (
        <div className="flex flex-wrap justify-center gap-1">
          {vi && <TranslateButton shown={showVi} onToggle={() => setShowVi(!showVi)} />}
          {note && <NoteButton shown={showNote} onToggle={() => setShowNote(!showNote)} />}
        </div>
      )}
    </div>
  );
}
