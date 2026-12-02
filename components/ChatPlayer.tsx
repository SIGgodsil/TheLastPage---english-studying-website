"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  advance,
  choose,
  currentNode,
  isAwaitingChoice,
  isPageEnd,
  restore,
  startPage,
  transcript,
  type PlayState,
  type Step,
} from "@/lib/engine";
import type { ImageInfo } from "@/lib/images";
import { successors, type ImageRef, type Page, type StoryNode } from "@/lib/schema";
import { track } from "@/lib/daily";
import type { PageWords } from "@/lib/dictionary";
import type { Glossary } from "@/lib/vocab";
import { completePage, markWordTipSeen, savePlay, storyProgress, wordTipSeen } from "@/lib/storage";
import Ambience from "./Ambience";
import ChatBubble from "./ChatBubble";
import ChoiceButtons from "./ChoiceButtons";
import { ImagesProvider, useImages } from "./ImagesContext";
import KeyWordsCard from "./KeyWordsCard";
import NarrationLine from "./NarrationLine";
import PageEnd from "./PageEnd";
import SceneImage from "./SceneImage";
import ShadowPractice from "./ShadowPractice";
import TypingIndicator from "./TypingIndicator";
import { useImageMode } from "./useImageMode";
import { WordProvider } from "./WordContext";

type Props = {
  storyId: string;
  page: Page;
  totalPages: number;
  /** Vocab from this page and earlier ones, for tap-to-understand. */
  glossary: Glossary;
  /** Every other tappable word on this page, from the dictionary. */
  words: PageWords;
  /** Title of the next page, for the end-of-page teaser. */
  nextTitle?: string;
  /** The images this page can show (scene, photos, teaser, word pictures). */
  images: Record<string, ImageInfo>;
  /** The scene was the last page's blurred cliffhanger picture: sharpen it on arrival. */
  revealScene: boolean;
};

const noSubscribe = () => () => {};

/** Pages that open with the "Từ cần biết" card. */
const KEY_WORDS_PAGES = 2;

/**
 * Plays one page as a chat. Renders only in the browser, because the saved
 * position lives in localStorage and the server cannot see it.
 */
export default function ChatPlayer(props: Props) {
  const isClient = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  if (!isClient) return <div className="flex-1" aria-busy />;
  return (
    <ImagesProvider images={props.images}>
      <ChatSession key={`${props.storyId}/${props.page.page}`} {...props} />
    </ImagesProvider>
  );
}

/** The saved position on this page, or the start of the page. */
function initialState(storyId: string, page: Page): PlayState {
  const saved = storyProgress(storyId).play;
  if (saved && saved.page === page.page) {
    const restored = restore(page, saved);
    if (restored) return restored;
  }
  return startPage(page);
}

/** Nodes that a character "types": they get the typing indicator first. */
function speakerOf(node: StoryNode): string | null {
  if (node.type === "message" || node.type === "shadow") return node.from;
  if (node.type === "cliffhanger") return node.from ?? null;
  return null;
}

/** Long enough to feel like typing, short enough not to bore. */
function typingDelay(text: string): number {
  return Math.min(1500, 450 + text.length * 15);
}

function ChatSession({ storyId, page, totalPages, glossary, words, nextTitle, revealScene }: Props) {
  const [play, setPlay] = useState(() => initialState(storyId, page));
  // The reveal plays only when the page is opened fresh, not when resuming.
  const [freshStart] = useState(() => play.path.length === 1);
  const [showTip, setShowTip] = useState(() => !wordTipSeen());
  const hideTip = useCallback(() => setShowTip(false), []);
  // Pages 1–2 (where learners need it most) start with a "Từ cần biết" stage
  // before the chat, but only on a page not started yet. Afterwards the words
  // stay one tap away above the chat.
  const showKeyWords = page.page <= KEY_WORDS_PAGES && Object.keys(page.vocab).length > 0;
  const [stage, setStage] = useState<"words" | "chat">(() =>
    showKeyWords && play.path.length === 1 ? "words" : "chat",
  );
  const startReading = () => {
    setStage("chat");
    window.scrollTo({ top: 0 });
  };
  const [typing, setTyping] = useState(false);
  const timer = useRef<number | null>(null);

  const stopTimer = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stopTimer, []);
  usePreloadImages(page, play.path[play.path.length - 1]);

  // Keep the newest line in view. Scroll to the very bottom of the page so the
  // sticky footer (which can grow to hold choices) never covers the last line.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [play.path.length, typing]);

  const goTo = (next: PlayState) => {
    setPlay(next);
    if (isPageEnd(page, next)) {
      completePage(storyId, page.page);
      track("page");
    } else {
      savePlay(storyId, page.page, next);
    }

    const node = currentNode(page, next);
    if (speakerOf(node) && "text" in node) {
      stopTimer();
      setTyping(true);
      timer.current = window.setTimeout(() => setTyping(false), typingDelay(node.text));
    }
  };

  const onContinue = () => {
    if (typing) {
      // Tapping while someone types shows the message at once.
      stopTimer();
      setTyping(false);
      return;
    }
    goTo(advance(page, play));
  };

  const steps = transcript(page, play);
  const node = currentNode(page, play);
  const groupChat = Object.keys(page.characters).length > 1;

  if (stage === "words") {
    return (
      <>
        <KeyWordsCard vocab={page.vocab} pageNumber={page.page} variant="stage" />
        <footer className="sticky bottom-0 mt-auto border-t border-line/80 bg-paper/90 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
          <button type="button" onClick={startReading} className="btn-primary w-full text-lg">
            Bắt đầu đọc <span aria-hidden>→</span>
          </button>
        </footer>
      </>
    );
  }

  return (
    <WordProvider glossary={glossary} words={words} pageNumber={page.page} onFirstWord={hideTip}>
      {showTip && (
        <WordTip
          onDismiss={() => {
            markWordTipSeen();
            hideTip();
          }}
        />
      )}
      {showKeyWords && <KeyWordsCard vocab={page.vocab} pageNumber={page.page} variant="review" />}
      <Ambience mood={page.mood} />
      <div role="log" aria-live="polite" className="flex flex-1 flex-col gap-2.5 px-3 pt-5 pb-8">
        {page.scene && <SceneImage scene={page.scene} reveal={revealScene && freshStart} />}
        {steps.map((step, i) => {
          const isLast = i === steps.length - 1;
          if (isLast && typing) {
            const from = speakerOf(step.node);
            const character = from ? page.characters[from] : undefined;
            const sendsPhoto = step.node.type === "message" && step.node.image !== undefined;
            return character ? (
              <TypingIndicator key="typing" name={character.name} emoji={character.emoji} photo={sendsPhoto} />
            ) : null;
          }
          return (
            <StepView
              key={step.node.id}
              step={step}
              page={page}
              previous={steps[i - 1]}
              groupChat={groupChat}
            />
          );
        })}
      </div>

      <footer className="sticky bottom-0 border-t border-line/80 bg-paper/90 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        {!typing && isAwaitingChoice(page, play) && node.type === "choice" ? (
          <ChoiceButtons
            key={node.id}
            node={node}
            onChoose={(i) => {
              track("choice");
              goTo(choose(page, play, i));
            }}
          />
        ) : !typing && isPageEnd(page, play) ? (
          <PageEnd
            storyId={storyId}
            pageNumber={page.page}
            totalPages={totalPages}
            nextTitle={nextTitle}
            shadow={shadowLine(page)}
            teaser={teaserOf(page)}
          />
        ) : (
          <button
            type="button"
            onClick={onContinue}
            className="btn-ink w-full"
          >
            {typing ? "Xem ngay" : "Tiếp"}
          </button>
        )}
      </footer>
    </WordProvider>
  );
}

type StepViewProps = { step: Step; page: Page; previous?: Step; groupChat: boolean };

/** One step of the transcript. */
function StepView({ step, page, previous, groupChat }: StepViewProps) {
  const { node } = step;

  if (node.type === "choice") {
    // An answered choice is the learner's own message; an open one shows in the footer.
    return step.pick === undefined ? null : <ChatBubble side="learner" text={node.options[step.pick].text} />;
  }

  if (node.type === "narration") {
    return <NarrationLine text={node.text} vi={node.vi} note={node.noteVi} image={node.image} />;
  }

  if (node.type === "free-reply") {
    // Typed replies are a B1 extra, not built yet: show the task so the page still makes sense.
    return <NarrationLine text={node.prompt} />;
  }

  if (node.type === "cliffhanger" && !node.from) {
    return <NarrationLine text={node.text} vi={node.vi} note={node.noteVi} accent />;
  }

  const from = node.from!;
  const character = page.characters[from];
  // A new run starts when the speaker changes (or after a narration or learner line).
  const previousFrom =
    previous && (previous.node.type === "message" || previous.node.type === "shadow") ? previous.node.from : null;
  const startsRun = previousFrom !== from;

  return (
    <div className={startsRun ? "mt-2" : undefined}>
      <ChatBubble
        side="character"
        name={character.name}
        emoji={character.emoji}
        showName={groupChat && startsRun}
        showAvatar={startsRun}
        text={node.text}
        vi={node.vi}
        note={node.noteVi}
        voice={node.voice}
        photo={node.type === "message" ? node.image : undefined}
        accent={node.type === "cliffhanger"}
        footer={
          node.type === "shadow" ? (
            <ShadowPractice
              storyId={page.storyId}
              page={page.page}
              nodeId={node.id}
              text={node.text}
              vi={node.vi}
              names={characterNames(page)}
            />
          ) : undefined
        }
      />
    </div>
  );
}

/** Every character name on the page (for lenient shadowing checks). */
function characterNames(page: Page): string[] {
  return Object.values(page.characters).map((c) => c.name);
}

/** The page's shadow line (each page has one), shaped for the end-of-page screen. */
function shadowLine(page: Page) {
  const node = page.nodes.find((n) => n.type === "shadow");
  return node?.type === "shadow"
    ? { nodeId: node.id, text: node.text, vi: node.vi, names: characterNames(page) }
    : undefined;
}

/** The cliffhanger's picture, kept for the end-of-page screen (shown blurred). */
function teaserOf(page: Page): string | undefined {
  const node = page.nodes.find((n) => n.type === "cliffhanger");
  return node?.type === "cliffhanger" ? node.image : undefined;
}

/** The image on a node, if it has one shown in the chat. */
function chatImage(node: StoryNode): ImageRef | undefined {
  return node.type === "message" || node.type === "narration" ? node.image : undefined;
}

/**
 * Start loading the pictures on the next two lines, so a photo is ready when
 * the learner taps. Only in "auto" mode: in data-saving mode nothing loads
 * until asked.
 */
function usePreloadImages(page: Page, currentId: string) {
  const { get } = useImages();
  const mode = useImageMode();
  useEffect(() => {
    if (mode !== "auto") return;
    const index = new Map(page.nodes.map((n, i) => [n.id, i]));
    let frontier = [currentId];
    for (let depth = 0; depth < 2; depth++) {
      frontier = frontier.flatMap((id) => {
        const i = index.get(id);
        return i === undefined ? [] : successors(page.nodes, i);
      });
      for (const id of frontier) {
        const i = index.get(id);
        const image = i === undefined ? null : get(chatImage(page.nodes[i])?.src);
        if (!image) continue;
        const img = new Image();
        img.sizes = "(max-width: 576px) 75vw, 420px";
        img.srcset = image.srcSet;
        img.src = image.src;
      }
    }
  }, [page, currentId, get, mode]);
}

/** A one-time tip above the chat: every word can be tapped. */
function WordTip({ onDismiss }: { onDismiss: () => void }) {
  return (
    <div className="mx-3 mt-4 flex items-start gap-3 rounded-2xl border border-wine/25 bg-wine/[0.05] px-4 py-3">
      <span aria-hidden className="text-lg leading-snug">💡</span>
      <p className="flex-1 leading-snug">
        Không hiểu từ nào, <span className="font-bold">bấm vào từ đó</span> để xem nghĩa ngay. Từ có gạch chấm là từ
        mới quan trọng của truyện.
      </p>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 rounded-full px-2.5 py-1 text-sm text-wine italic transition-colors hover:bg-wine/10"
      >
        Đã hiểu
      </button>
    </div>
  );
}
