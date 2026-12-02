import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import ChatHeader from "@/components/ChatHeader";
import ChatPlayer from "@/components/ChatPlayer";
import { loadDictionary, loadPages, loadStories, loadStory } from "@/lib/content";
import { pageWords } from "@/lib/dictionary";
import { ogImage, pageImages } from "@/lib/images";
import { buildGlossary } from "@/lib/vocab";

type Props = PageProps<"/story/[storyId]/[page]">;

export async function generateStaticParams() {
  const stories = await loadStories();
  return stories.flatMap((story) =>
    Array.from({ length: story.pages }, (_, i) => ({ storyId: story.id, page: String(i + 1) })),
  );
}

/** Content is static, so it is cached for as long as Next.js allows. */
async function getChat(storyId: string, rawPage: string) {
  "use cache";
  cacheLife("max");
  if (!/^[1-9]\d*$/.test(rawPage)) return null;
  const pageNumber = Number(rawPage);
  const [story, pages, dictionary] = await Promise.all([loadStory(storyId), loadPages(storyId), loadDictionary()]);
  const page = pages?.find((p) => p.page === pageNumber);
  if (!story || !pages || !page) return null;
  // Words from this page and earlier ones: a word is defined where it first appears.
  const nextTitle = pages.find((p) => p.page === pageNumber + 1)?.title;
  const glossary = buildGlossary(pages, pageNumber);
  // The scene opens sharp from blur when it was the last page's cliffhanger teaser.
  const previousCliff = pages.find((p) => p.page === pageNumber - 1)?.nodes.find((n) => n.type === "cliffhanger");
  const revealScene =
    page.scene !== undefined && previousCliff?.type === "cliffhanger" && previousCliff.image === page.scene.src;
  // Only the dictionary words and images this page uses travel to the browser.
  return {
    story,
    page,
    nextTitle,
    glossary,
    words: pageWords(page, dictionary, glossary),
    images: pageImages(page, glossary),
    revealScene,
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { storyId, page } = await params;
  const chat = await getChat(storyId, page);
  if (!chat) return { title: "The Last Page" };
  const og = ogImage(chat.story.id);
  return {
    title: `${chat.page.title} · ${chat.story.title} · The Last Page`,
    ...(og && { openGraph: { images: [og] } }),
  };
}

export default function StoryPage({ params }: Props) {
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col">
      {/* Reading params is URL data: keep it inside Suspense so navigations show a shell at once. */}
      <Suspense fallback={<ChatSkeleton />}>
        <Chat params={params} />
      </Suspense>
    </div>
  );
}

async function Chat({ params }: Pick<Props, "params">) {
  const { storyId, page } = await params;
  const chat = await getChat(storyId, page);
  if (!chat) notFound();

  return (
    <>
      <ChatHeader page={chat.page} totalPages={chat.story.pages} />
      <ChatPlayer
        storyId={chat.story.id}
        page={chat.page}
        totalPages={chat.story.pages}
        glossary={chat.glossary}
        words={chat.words}
        nextTitle={chat.nextTitle}
        images={chat.images}
        revealScene={chat.revealScene}
      />
    </>
  );
}

function ChatSkeleton() {
  return (
    <div className="flex items-center gap-3 border-b border-line px-3 py-2.5" aria-busy>
      <span className="size-9" />
      <span className="size-10 animate-pulse rounded-full bg-line motion-reduce:animate-none" />
      <span className="h-4 w-32 animate-pulse rounded bg-line motion-reduce:animate-none" />
    </div>
  );
}
