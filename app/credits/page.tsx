import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import Link from "next/link";
import ImageModeSwitch from "@/components/ImageModeSwitch";
import { AUDIO_CREDIT } from "@/lib/audio";
import { loadCredits, loadStories } from "@/lib/content";

// Where the pictures and voices come from. Reached only from a footer link:
// it is not part of the reading flow.

export const metadata: Metadata = {
  title: "Nguồn tranh và âm thanh · The Last Page",
};

async function getCredits() {
  "use cache";
  cacheLife("max");
  const [credits, stories] = await Promise.all([loadCredits(), loadStories()]);
  const byStory = stories
    .map((story) => {
      const all = Object.entries(credits)
        .filter(([key]) => key.startsWith(`${story.id}/`))
        .map(([key, credit]) => ({ key, ...credit }));
      // Our own drawings are counted in one line; old plates are listed one by one.
      // A plate cropped twice (two keys) is listed once.
      const plates = all.filter((item) => item.source !== "original");
      const items = plates.filter((item, i) => plates.findIndex((p) => p.source === item.source) === i);
      return { story, items, own: all.length - plates.length };
    })
    .filter((group) => group.items.length > 0 || group.own > 0);
  return byStory;
}

export default async function CreditsPage() {
  const groups = await getCredits();
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-8 px-5 pt-6 pb-14">
      <nav>
        <Link
          href="/"
          className="rounded-full border border-line bg-card px-3.5 py-1.5 text-sm text-muted transition-colors hover:border-ink/30 hover:text-ink"
        >
          ← Trang chủ
        </Link>
      </nav>

      <header>
        <p className="eyebrow text-wine">Ghi nhận</p>
        <h1 className="mt-2 text-[2.2rem] leading-tight">Nguồn tranh và âm thanh</h1>
        <p className="mt-2 text-muted italic">
          Tranh trong truyện là tranh minh hoạ cũ đã thuộc phạm vi công cộng, hoặc tranh vẽ riêng cho The Last Page. Mọi
          tranh đều được in lại bằng hai màu mực và giấy.
        </p>
      </header>

      <section aria-labelledby="data-title" className="rounded-2xl border border-line bg-card px-4 py-4">
        <h2 id="data-title" className="eyebrow text-muted">
          Tiết kiệm dữ liệu
        </h2>
        <p className="mt-2 leading-snug">
          Chọn “Chạm để tải ảnh” nếu bạn dùng 4G: ảnh chỉ tải khi bạn bấm “Xem ảnh”, truyện vẫn đọc bình thường.
        </p>
        <div className="mt-3 text-sm">
          <ImageModeSwitch />
        </div>
      </section>

      {groups.map(({ story, items, own }) => (
        <section key={story.id} aria-labelledby={`credits-${story.id}`}>
          <h2 id={`credits-${story.id}`} lang="en" className="text-xl">
            {story.title}
          </h2>
          <ul className="mt-2 flex flex-col divide-y divide-line rounded-2xl border border-line bg-card px-4">
            {items.map((item) => (
              <li key={item.key} className="py-2.5 text-sm leading-snug">
                <span className="font-bold">{item.artist}</span>
                {", "}
                <span className="italic">{item.title}</span>
                {item.year && ` (${item.year})`}
                <span className="text-muted">
                  {" · "}
                  {item.licence}
                  {item.source.startsWith("https://") && (
                    <>
                      {" · "}
                      <a href={item.source} target="_blank" rel="noopener" className="underline underline-offset-2">
                        nguồn
                      </a>
                    </>
                  )}
                </span>
              </li>
            ))}
            {own > 0 && (
              <li className="py-2.5 text-sm leading-snug">
                <span className="font-bold">The Last Page</span>
                {", "}
                <span className="italic">{own} tranh vẽ riêng cho truyện</span>
              </li>
            )}
          </ul>
        </section>
      ))}

      <section aria-labelledby="audio-title">
        <h2 id="audio-title" className="text-xl">
          Giọng đọc
        </h2>
        <p className="mt-2 text-sm leading-snug">
          Giọng đọc mẫu trong phần luyện nói được tạo bằng{" "}
          <a href={AUDIO_CREDIT.href} target="_blank" rel="noopener" className="underline underline-offset-2">
            {AUDIO_CREDIT.label}
          </a>
          .
        </p>
      </section>
    </main>
  );
}
