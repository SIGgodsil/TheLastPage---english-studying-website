"use client";

import { useState, type ReactNode } from "react";
import type { ImageRef } from "@/lib/schema";
import Avatar from "./Avatar";
import { useImages } from "./ImagesContext";
import StoryImage from "./StoryImage";
import StoryText from "./StoryText";
import PatternNote from "./PatternNote";
import TranslateButton, { NoteButton } from "./TranslateButton";

type CharacterProps = {
  side: "character";
  name: string;
  emoji?: string;
  /** Show the avatar and name (first bubble of a run in a group chat). */
  showName: boolean;
  /** Show the avatar (first bubble of a run). Later bubbles in the run keep the space. */
  showAvatar: boolean;
  text: string;
  /** Vietnamese translation, shown on request. */
  vi?: string;
  /** Vietnamese note on the line's sentence pattern, shown on request. */
  note?: string;
  voice?: boolean;
  /** A photo the character sends with this message, above the text. */
  photo?: ImageRef;
  /** The cliffhanger line gets a wine-coloured edge. */
  accent?: boolean;
  /** Extra controls under the bubble (e.g. the shadowing button). */
  footer?: ReactNode;
};

type LearnerProps = { side: "learner"; text: string };

type Props = CharacterProps | LearnerProps;

/** One chat message, from a character (left) or from the learner (right). */
export default function ChatBubble(props: Props) {
  if (props.side === "learner") {
    return (
      <div className="flex justify-end pl-12">
        <p className="rounded-[1.25rem] rounded-br-md bg-wine px-4 py-2.5 text-[1.05rem] leading-relaxed text-paper [&_button]:decoration-paper/60">
          <StoryText text={props.text} />
        </p>
      </div>
    );
  }

  return <CharacterBubble {...props} />;
}

function CharacterBubble({ name, emoji, showName, showAvatar, text, vi, note, voice, photo, accent, footer }: CharacterProps) {
  const [showVi, setShowVi] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const { get, open } = useImages();
  const image = get(photo?.src);
  return (
    <div className="pr-10">
      {showName && <p className="eyebrow mb-1.5 ml-11 text-muted">{name}</p>}
      <div className="flex items-end gap-2">
        <div className="w-8 shrink-0">{showAvatar && <Avatar emoji={emoji} name={name} size="sm" />}</div>
        <div
          className={`min-w-0 rounded-[1.25rem] rounded-bl-md border px-4 py-2.5 text-[1.05rem] leading-relaxed shadow-[0_1px_2px_rgb(43_36_32/0.05)] ${
            accent ? "border-wine/50 bg-wine/[0.04]" : "border-line bg-card"
          } ${image ? "w-full max-w-[22rem]" : ""}`}
        >
          {image && photo && (
            <StoryImage
              image={image}
              alt={photo.alt}
              sizes="(max-width: 576px) 75vw, 352px"
              onOpen={() => open(image, photo.alt)}
              className="-mx-2.5 mt-[-0.375rem] mb-2.5 w-[calc(100%+1.25rem)] rounded-[0.9rem]"
            />
          )}
          {voice && <VoiceNote />}
          <p className={voice ? "text-[0.95rem] italic" : undefined}>
            <StoryText text={text} />
          </p>
          {vi && showVi && <p className="mt-2 border-t border-line pt-2 text-[0.95rem] text-muted italic">{vi}</p>}
          {note && showNote && <PatternNote note={note} className="mt-2 border-t border-line pt-2" />}
        </div>
      </div>
      {(vi || note || footer) && (
        <div className="mt-1 ml-10 flex flex-wrap items-center gap-1.5">
          {vi && <TranslateButton shown={showVi} onToggle={() => setShowVi(!showVi)} />}
          {note && <NoteButton shown={showNote} onToggle={() => setShowNote(!showNote)} />}
          {footer}
        </div>
      )}
    </div>
  );
}

const BARS = [6, 12, 9, 16, 11, 7, 14, 10, 5, 13, 8, 15, 9, 6, 11, 7];

/** The top of a voice-note bubble: play icon and waveform. Audio comes later; the transcript is the text. */
function VoiceNote() {
  return (
    <div className="mb-2 flex items-center gap-2 text-wine" aria-label="Tin nhắn thoại" role="img">
      <span className="flex size-7 items-center justify-center rounded-full bg-wine text-xs text-paper">▶</span>
      <span className="flex h-4 items-center gap-[3px]">
        {BARS.map((h, i) => (
          <span key={i} className="w-[3px] rounded-full bg-wine/50" style={{ height: h }} />
        ))}
      </span>
      <span className="text-xs text-muted">Tin nhắn thoại</span>
    </div>
  );
}
