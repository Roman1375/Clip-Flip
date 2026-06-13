"use client";
import Image from "next/image";
import ImageWithFallback from "./ImageWithFallback";
import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Eye, Link2, Check } from "lucide-react";

const VideoCard = ({
  id,
  title,
  thumbnail,
  userImg,
  username,
  createdAt,
  views,
  visibility,
  duration,
}: VideoCardProps) => {
  const t = useTranslations();
  const locale = useLocale();
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(`${window.location.origin}/video/${id}`);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 3000);
  };

  return (
    <Link href={`/video/${id}`} className="video-card">
      <Image
        src={thumbnail}
        width={290}
        height={160}
        alt="thumbnail"
        className="thumbnail"
      />
      <article>
        <div>
          <figure>
            <ImageWithFallback
              src={userImg}
              width={34}
              height={34}
              alt="avatar"
              className="rounded-full aspect-square"
            />
            <figcaption>
              <h3>{username}</h3>
              <p>{t(`common.${visibility}`)}</p>
            </figcaption>
          </figure>
          <aside>
            <Eye className="size-4 text-zinc-400" />
            <span>{views}</span>
          </aside>
        </div>
        <h2>
          {title} -{" "}
          {createdAt.toLocaleDateString(locale, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </h2>
      </article>
      <button onClick={handleCopy} className="copy-btn">
        {copied ? (
          <Check className="size-3.5 text-orange-400" />
        ) : (
          <Link2 className="size-3.5 text-zinc-300" />
        )}
      </button>
      {duration && (
        <div className="duration">
          {t("videoCard.minutes", { count: Math.ceil(duration / 60) })}
        </div>
      )}
    </Link>
  );
};

export default VideoCard;
