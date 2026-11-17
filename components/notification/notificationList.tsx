"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Fragment, useState } from "react";

const PLACEHOLDER =
  "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";

type Actor = { id?: string; userName?: string; avatar?: string };

/**
 * next/image on purpose (not a plain <img>): it serves remote images through Next's optimizer,
 * which only fetches allowlisted hosts. Avatars come from a user-settable URL, and a plain <img>
 * would let anyone who likes a creator's item make the creator's browser hit an arbitrary server
 * (leaking their IP / read time). A host outside the allowlist, or a broken image, falls back
 * to the placeholder; a new src (e.g. a grouped notification's newest actor) is retried.
 */
function SafeImg({
  src,
  alt,
  className,
  size,
}: {
  src?: string;
  alt: string;
  className: string;
  size: number;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const usable = src && failedSrc !== src ? src : PLACEHOLDER;
  return (
    <Image
      src={usable}
      alt={alt}
      width={size}
      height={size}
      onError={() => setFailedSrc(src || null)}
      className={className}
    />
  );
}

/** Instagram-style short time: "now", "5m", "3h", "2d", "4w", then a date. */
export function timeAgo(value: string | number | Date | undefined): string {
  if (!value) return "";
  const t = new Date(value).getTime();
  if (Number.isNaN(t)) return "";
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w`;
  return new Date(t).toLocaleDateString();
}

/** Leading emoji of a social notification ("❤️ @a liked…") — shown as a badge on the avatar. */
// Written without the `u` flag (tsconfig targets ES5): the social notifications only ever start
// with one of these, so an explicit list is enough — and safer than a broad emoji class.
const LEADING_EMOJI = /^(❤️|💬|↩️|⚡|⭐|💰|🎁)\s*/;

/** Long handles (e.g. auto-generated "name-gmail-com-1234") would eat a whole line. */
const MAX_HANDLE = 18;

/** Renders the message with @handles in bold, like Instagram's usernames. */
function MessageText({ text }: { text: string }) {
  const parts = text.split(/(@[A-Za-z0-9_.-]+)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("@") ? (
          <span key={i} title={part} className="font-semibold text-white">
            {part.length > MAX_HANDLE ? `${part.slice(0, MAX_HANDLE - 1)}…` : part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}

const NotificationList = ({
  notif,
  onClick,
}: {
  notif: any;
  onClick?: () => void;
}) => {
  const router = useRouter();

  const link: string = typeof notif?.link === "string" ? notif.link : "";
  const hasValidLink = link && link !== "#" && link !== "/#" && link.trim() !== "";
  const isExternal = link.includes("/bounties/") || link.includes("rentprompts.ai");

  const handleClick = () => {
    if (onClick) onClick();
    if (!hasValidLink) return;
    if (isExternal) {
      window.open(link, "_blank", "noopener,noreferrer");
    } else {
      router.push(link);
    }
  };

  const rawMessage: string = typeof notif?.message === "string" ? notif.message : "";
  const fullMessage =
    rawMessage.includes("has been REJECTED") || rawMessage.includes("has been rejected")
      ? rawMessage.replace(/Reason:.*/, "").trim() + " Click here to see the reason."
      : rawMessage;
  const emojiMatch = fullMessage.match(LEADING_EMOJI);
  const badge = emojiMatch?.[1] || "";
  const message = emojiMatch ? fullMessage.slice(emojiMatch[0].length) : fullMessage;

  // Grouped notifications ("@a, @b and 5 others liked…") carry the latest actors; older /
  // system notifications only have `sender`.
  const actors: Actor[] = Array.isArray(notif?.actors) ? notif.actors : [];
  const sender = notif?.sender || {};
  const primary: Actor = actors[0] || {
    userName: sender.userName,
    avatar: sender.profileImage,
  };
  const secondary: Actor | undefined = actors[1];
  const profileHref = primary.userName ? `/users/${primary.userName}` : null;
  const unread = !notif?.read;

  const avatar = (
    <div className="relative flex-shrink-0 w-11 h-11">
      {secondary ? (
        // Two most recent people, overlapped — Instagram's grouped-notification avatar.
        <>
          <SafeImg
            src={secondary.avatar}
            alt={secondary.userName || "User"}
            className="absolute top-0 right-0 w-8 h-8 max-w-none rounded-full object-cover"
            size={32}
          />
          <SafeImg
            src={primary.avatar}
            alt={primary.userName || "User"}
            className="absolute bottom-0 left-0 w-8 h-8 max-w-none rounded-full object-cover ring-2 ring-indigo-950"
            size={32}
          />
        </>
      ) : (
        <SafeImg
          src={primary.avatar}
          alt={primary.userName || "Notification"}
          className="w-11 h-11 max-w-none rounded-full object-cover"
          size={44}
        />
      )}
      {badge && (
        // What happened (❤️ like, 💬 comment, ⭐ rating, 💰 sale…) — Instagram's avatar badge.
        <span
          aria-hidden
          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-950 text-[11px] leading-none ring-2 ring-indigo-900"
        >
          {badge}
        </span>
      )}
    </div>
  );

  return (
    <div
      onClick={handleClick}
      className={`flex items-center gap-3 px-4 py-3 border-b border-white/[0.06] cursor-pointer transition-colors duration-200 text-white hover:bg-white/5 ${
        unread ? "bg-indigo-500/10" : ""
      }`}
    >
      {/* Avatar → actor's profile (does not trigger the notification link) */}
      {profileHref ? (
        <Link
          prefetch={false}
          href={profileHref}
          onClick={(e) => e.stopPropagation()}
          className="flex-shrink-0"
        >
          {avatar}
        </Link>
      ) : (
        avatar
      )}

      {/* Message + time */}
      <div className="min-w-0 flex-grow">
        <p className="text-sm leading-snug text-white/75 line-clamp-3 [overflow-wrap:anywhere]">
          <MessageText text={message} />{" "}
          <span className="whitespace-nowrap text-xs text-indigo-300/80">
            {timeAgo(notif?.createdAt)}
          </span>
        </p>
      </div>

      {/* Thumbnail of the item (product cover, app / blog image) — last in the row, like Instagram */}
      {notif?.image ? (
        // Square post thumbnail (the wrapper enforces the shape whatever the source image's
        // aspect ratio; centre-cropped). Fixed 6px radius on purpose: the theme's --radius is
        // 1.5rem, which makes `rounded-md` (22px) turn a small box into a circle.
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-[6px] bg-white/5">
          <SafeImg
            src={notif.image}
            alt=""
            className="absolute inset-0 h-full w-full max-w-none object-cover object-center rounded-none"
            size={96}
          />
        </div>
      ) : null}

      {/* Unread dot in a fixed last column (Facebook-style): the slot is always reserved, so
          the dots line up down the list whether or not a row has a thumbnail, and read rows'
          thumbnails stay aligned with unread ones. */}
      <span
        aria-label={unread ? "Unread" : undefined}
        className={`h-2 w-2 flex-shrink-0 rounded-full ${unread ? "bg-sky-400" : ""}`}
      />
    </div>
  );
};

export default NotificationList;
