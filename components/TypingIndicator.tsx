import Avatar from "./Avatar";

type Props = {
  name: string;
  emoji?: string;
  /** The next message carries a photo: "đang gửi ảnh…" instead of "đang nhập…". */
  photo?: boolean;
};

/** "Herbert đang nhập…" with three bouncing dots. */
export default function TypingIndicator({ name, emoji, photo }: Props) {
  return (
    <div className="flex items-end gap-2" role="status">
      <div className="w-8 shrink-0">
        <Avatar emoji={emoji} name={name} size="sm" />
      </div>
      <div className="flex items-center gap-1 rounded-[1.25rem] rounded-bl-md border border-line bg-card px-4 py-4 shadow-[0_1px_2px_rgb(43_36_32/0.05)]">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="size-1.5 animate-bounce rounded-full bg-muted/70 motion-reduce:animate-none"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        {photo && <span className="ml-1.5 text-sm text-muted italic">đang gửi ảnh</span>}
        <span className="sr-only">
          {name} {photo ? "đang gửi ảnh…" : "đang nhập…"}
        </span>
      </div>
    </div>
  );
}
