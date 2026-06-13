"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  VolumeX,
  FileText,
  Film,
  Calendar,
  AlignLeft,
  Tags,
  Hash,
  Link2,
  Copy,
  Check,
} from "lucide-react";
import { cn, parseTranscript } from "@/lib/utils";
import { getTranscript } from "@/lib/actions/video";
import { infos } from "@/constants";
import EmptyState from "./EmptyState";
import { useVideoPlayer } from "./VideoPlayerContext";

const CopyButton = ({ value, label }: { value: string; label: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="shrink-0 rounded-md border border-white/10 bg-white/5 p-1.5 text-zinc-400 transition-colors hover:border-orange-500/30 hover:text-orange-300 active:scale-95"
    >
      {copied ? (
        <Check className="size-4 text-orange-400" />
      ) : (
        <Copy className="size-4" />
      )}
    </button>
  );
};

const VideoInfo = ({
  createdAt,
  description,
  videoId,
  videoUrl,
  title,
  tags,
}: VideoInfoProps) => {
  const t = useTranslations("video");
  const locale = useLocale();
  const { seekTo } = useVideoPlayer();

  const [activeTab, setActiveTab] = useState("transcript");
  const [transcript, setTranscript] = useState("");
  const [transcriptStatus, setTranscriptStatus] = useState<
    "loading" | "ready" | "no_audio" | "error"
  >("loading");

  useEffect(() => {
    let active = true;
    setTranscriptStatus("loading");

    getTranscript(videoId)
      .then((result) => {
        if (!active) return;
        if (result.status === "no_audio") {
          setTranscriptStatus("no_audio");
        } else {
          setTranscript(result.vtt || "");
          setTranscriptStatus("ready");
        }
      })
      .catch((error) => {
        console.error("Failed to load transcript:", error);
        if (active) setTranscriptStatus("error");
      });

    return () => {
      active = false;
    };
  }, [videoId]);

  const parsedTranscript = parseTranscript(transcript);

  const renderTranscript = () => {
    if (transcriptStatus === "loading") {
      return (
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2.5 text-sm font-medium text-zinc-400">
            <span className="spinner" />
            {t("generatingTranscript")}
          </p>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <div className="skeleton h-3 w-10 shrink-0" />
              <div className="skeleton h-3 flex-1" />
            </div>
          ))}
        </div>
      );
    }

    if (transcriptStatus === "no_audio") {
      return (
        <ul className="transcript">
          <EmptyState
            icon={VolumeX}
            title={t("noAudioTitle")}
            description={t("noAudioDescription")}
          />
        </ul>
      );
    }

    return (
      <ul className="transcript">
        {parsedTranscript.length > 0 ? (
          parsedTranscript.map((item, index) => (
            <li key={index}>
              <button
                type="button"
                onClick={() => seekTo(item.seconds)}
                aria-label={t("jumpTo", { time: item.time })}
                className="text-sm font-bold text-pink-100 cursor-pointer hover:underline whitespace-nowrap"
              >
                [{item.time}]
              </button>
              <p>{item.text}</p>
            </li>
          ))
        ) : (
          <EmptyState
            icon={FileText}
            title={t("noTranscriptTitle")}
            description={t("noTranscriptDescription")}
          />
        )}
      </ul>
    );
  };

  const formattedDate = new Date(createdAt).toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const renderMetadata = () => (
    <div className="metadata">
      {/* Title + date */}
      <div>
        <h3 className="text-2xl">{title}</h3>
      </div>

      {/* Description */}
      <article>
        <h2>
          {t("metaDescription")}
        </h2>
        <div className="text-sm font-normal leading-relaxed text-zinc-300">
          {description}
        </div>
      </article>

      {/* Tags as badges */}
      <article>
        <h2>
          <Tags className="size-3.5 text-orange-400" />
          {t("metaTags")}
        </h2>
        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/?query=${encodeURIComponent(tag)}`}
                title={t("searchTag", { tag })}
                className="inline-flex items-center gap-1 rounded-md border border-orange-500/30 bg-orange-500/10 px-2.5 py-1 text-xs font-medium text-orange-300 transition-colors hover:bg-orange-500/20 hover:border-orange-500/50 hover:text-orange-200"
              >
                <Hash className="size-3" />
                {tag}
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-sm font-normal text-zinc-500">—</div>
        )}
      </article>

      {/* Video ID + copy */}
      <article>
        <h2>
          <Hash className="size-3.5 text-orange-400" />
          {t("metaId")}
        </h2>
        <div className="flex items-center justify-between gap-3">
          <code className="font-mono text-sm text-zinc-200 truncate">
            {videoId}
          </code>
          <CopyButton value={videoId} label={t("metaId")} />
        </div>
      </article>

      {/* Video URL + copy */}
      <article>
        <h2>
          <Link2 className="size-3.5 text-orange-400" />
          {t("metaUrl")}
        </h2>
        <div className="flex items-center justify-between gap-3">
          <a
            href={videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-orange-300 truncate hover:underline"
          >
            {videoUrl}
          </a>
          <CopyButton value={videoUrl} label={t("metaUrl")} />
        </div>
      </article>
      <span className="flex items-center gap-1.5 text-xs font-normal text-zinc-400 mt-1">
          <Calendar className="size-3.5" />
        {formattedDate}
        </span>
    </div>
  );

  return (
    <section className="video-info">
      <nav>
        {infos.map((item) => (
          <button
            key={item}
            className={cn({
              "text-pink-100 border-b-2 border-pink-100": activeTab === item,
            })}
            onClick={() => setActiveTab(item)}
          >
            {item === "transcript" ? t("transcriptTab") : t("metadataTab")}
          </button>
        ))}
      </nav>
      {activeTab === "transcript" ? renderTranscript() : renderMetadata()}
    </section>
  );
};

export default VideoInfo;
