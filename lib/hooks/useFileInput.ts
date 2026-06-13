import { ChangeEvent, useRef, useState } from "react";

export const useFileInput = (maxSize: number) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number | null>(null);
  const [isTooLarge, setIsTooLarge] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Selects a file directly (from the input or a screen recording).
  // Pass `knownDuration` when it's already known (e.g. a recording) to skip
  // metadata probing.
  const selectFile = (selectedFile: File, knownDuration?: number) => {
    if (selectedFile.size > maxSize) {
      setIsTooLarge(true);
      return;
    }
    setIsTooLarge(false);

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(selectedFile);
    setPreviewUrl(URL.createObjectURL(selectedFile));

    if (knownDuration !== undefined) {
      setDuration(knownDuration);
      return;
    }

    setDuration(null);
    if (selectedFile.type.startsWith("video/")) {
      // Probe duration on a dedicated object URL so it doesn't revoke the preview.
      const probe = document.createElement("video");
      const probeUrl = URL.createObjectURL(selectedFile);
      probe.preload = "metadata";
      probe.onloadedmetadata = () => {
        setDuration(
          isFinite(probe.duration) && probe.duration > 0
            ? Math.round(probe.duration)
            : null
        );
        URL.revokeObjectURL(probeUrl);
      };
      probe.onerror = () => URL.revokeObjectURL(probeUrl);
      probe.src = probeUrl;
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) selectFile(selected);
  };

  const resetFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setFile(null);
    setPreviewUrl(null);
    setDuration(null);
    setIsTooLarge(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return {
    file,
    previewUrl,
    duration,
    isTooLarge,
    inputRef,
    handleFileChange,
    selectFile,
    resetFile,
  };
};
