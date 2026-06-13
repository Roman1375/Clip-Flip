"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";
import { incrementVideoViews } from "@/lib/actions/video";
import { useVideoPlayer } from "./VideoPlayerContext";

const VideoPlayer = ({ videoId, videoUrl, className }: VideoPlayerProps) => {
  const { videoRef } = useVideoPlayer();
  const hasCountedView = useRef(false);

  const handlePlay = () => {
    if (hasCountedView.current) return;
    hasCountedView.current = true;
    incrementVideoViews(videoId).catch((error) =>
      console.error("Failed to increment view count:", error)
    );
  };

  return (
    <div className={cn("video-player", className)}>
      <video
        ref={videoRef}
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
        className="w-full h-full rounded-2xl"
        onPlay={handlePlay}
      />
    </div>
  );
};

export default VideoPlayer;
