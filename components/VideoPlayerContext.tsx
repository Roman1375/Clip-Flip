"use client";

import {
  createContext,
  useContext,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";

type VideoPlayerContextValue = {
  videoRef: RefObject<HTMLVideoElement | null>;
  seekTo: (seconds: number) => void;
};

// Default value so consumers used without a provider degrade gracefully
// (the player still works; seeking is just a no-op).
const VideoPlayerContext = createContext<VideoPlayerContextValue>({
  videoRef: { current: null },
  seekTo: () => {},
});

export const VideoPlayerProvider = ({ children }: { children: ReactNode }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const seekTo = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    void video.play().catch(() => {});
  };

  return (
    <VideoPlayerContext.Provider value={{ videoRef, seekTo }}>
      {children}
    </VideoPlayerContext.Provider>
  );
};

export const useVideoPlayer = () => useContext(VideoPlayerContext);
