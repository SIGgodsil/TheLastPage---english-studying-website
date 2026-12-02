"use client";

import Link from "next/link";
import { lastPageHref, pageHref } from "@/lib/links";
import { useImages } from "./ImagesContext";
import ShadowPractice from "./ShadowPractice";
import StreakLine from "./StreakLine";

type Props = {
  storyId: string;
  pageNumber: number;
  totalPages: number;
  /** Title of the next chat page, as a teaser. Undefined on the last chat page. */
  nextTitle?: string;
  /** This page's shadow line, offered once more before moving on. */
  shadow?: { nodeId: string; text: string; vi: string; names: string[] };
  /** The cliffhanger's picture, shown blurred: the next page reveals it. */
  teaser?: string;
};

/** The "next page" screen shown under the cliffhanger. */
export default function PageEnd({ storyId, pageNumber, totalPages, nextTitle, shadow, teaser }: Props) {
  const isLast = pageNumber >= totalPages;
  const image = useImages().get(teaser);
  return (
    <div className="flex flex-col items-center gap-3 py-1 text-center">
      {image && (
        // Only the tiny blurred placeholder: nothing to download, and nothing given away.
        <div
          aria-hidden
          className="relative h-20 w-full overflow-hidden rounded-2xl border border-line"
          style={{ backgroundImage: `url("${image.blur}")`, backgroundSize: "cover", backgroundPosition: "center" }}
        >
          <div className="absolute inset-0 backdrop-blur-[6px]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgb(43_36_32/0.25)_100%)]" />
        </div>
      )}
      <p className="eyebrow text-wine">
        Hết trang {pageNumber}/{totalPages}
      </p>
      <p className="-mt-1 text-lg text-muted italic">
        {isLast ? "Câu chuyện chưa kết thúc đâu…" : "Chuyện gì sẽ xảy ra tiếp theo?"}
      </p>
      <StreakLine />

      {shadow && <ShadowPractice storyId={storyId} page={pageNumber} variant="wide" {...shadow} />}

      {isLast ? (
        <Link href={lastPageHref(storyId)} className="btn-primary w-full">
          <span>
            Lật sang <span className="italic">The Last Page</span>
          </span>
          <span aria-hidden>→</span>
        </Link>
      ) : (
        <Link href={pageHref(storyId, pageNumber + 1)} className="btn-primary w-full">
          <span className="min-w-0">
            Đọc trang {pageNumber + 1}
            {nextTitle && <span className="font-normal italic">: {nextTitle}</span>}
          </span>
          <span aria-hidden>→</span>
        </Link>
      )}
      <Link href="/" className="py-1 text-muted italic underline-offset-4 hover:text-ink hover:underline">
        Để sau, về trang chủ
      </Link>
    </div>
  );
}
