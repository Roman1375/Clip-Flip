"use client";

import { useState, useEffect, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  createUploadUrls,
  removeStorageObjects,
  saveVideoDetails,
} from "@/lib/actions/video";
import { FileInput, FormField } from "@/components";
import { useFileInput } from "@/lib/hooks/useFileInput";
import { takeRecordedVideo } from "@/lib/recordedVideoStore";
import { MAX_THUMBNAIL_SIZE, MAX_VIDEO_SIZE } from "@/constants";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";
import { Eye, Lock } from "lucide-react";

const BUCKET = "videos";
const toMb = (bytes: number) => Math.round(bytes / (1024 * 1024));

const UploadPage = () => {
  const router = useRouter();
  const t = useTranslations("upload");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<VideoFormValues>({
    title: "",
    description: "",
    tags: "",
    visibility: "public",
  });

  const video = useFileInput(MAX_VIDEO_SIZE);
  const thumbnail = useFileInput(MAX_THUMBNAIL_SIZE);

  useEffect(() => {
    const recorded = takeRecordedVideo();
    if (recorded) video.selectFile(recorded.file, recorded.duration);
  }, []);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!video.file || !thumbnail.file) {
      setError(t("errorRequiredFiles"));
      return;
    }
    if (!formData.title || !formData.description) {
      setError(t("errorRequiredFields"));
      return;
    }

    setIsSubmitting(true);

    try {
      const { videoId, video: videoTarget, thumbnail: thumbTarget } =
        await createUploadUrls(video.file.name, thumbnail.file.name);

      const { error: videoError } = await supabase.storage
        .from(BUCKET)
        .uploadToSignedUrl(videoTarget.path, videoTarget.token, video.file);
      if (videoError) {
        await removeStorageObjects([videoTarget.path]);
        throw new Error(t("errorVideoUpload", { message: videoError.message }));
      }

      const { error: thumbError } = await supabase.storage
        .from(BUCKET)
        .uploadToSignedUrl(thumbTarget.path, thumbTarget.token, thumbnail.file);
      if (thumbError) {
        await removeStorageObjects([videoTarget.path]);
        throw new Error(t("errorThumbUpload", { message: thumbError.message }));
      }

      const { data: videoData } = supabase.storage.from(BUCKET).getPublicUrl(videoTarget.path);
      const { data: thumbData } = supabase.storage.from(BUCKET).getPublicUrl(thumbTarget.path);

      try {
        await saveVideoDetails({
          videoId,
          videoUrl: videoData.publicUrl,
          thumbnailUrl: thumbData.publicUrl,
          title: formData.title,
          description: formData.description,
          tags: formData.tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          visibility: formData.visibility,
          duration: video.duration,
        });
      } catch (saveError) {
        // Roll back both uploaded objects if saving metadata fails.
        await removeStorageObjects([videoTarget.path, thumbTarget.path]);
        throw saveError;
      }

      router.push(`/video/${videoId}`);
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(err instanceof Error ? err.message : t("errorGeneric"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="wrapper-md upload-page">
      <h1>{t("title")}</h1>
      {error && <div className="error-field">{error}</div>}
      <form
        className="rounded-20 gap-6 w-full flex flex-col shadow-10 px-5 py-7.5"
        onSubmit={onSubmit}
      >
        <FormField
          id="title"
          label={t("titleLabel")}
          value={formData.title}
          onChange={handleInputChange}
          placeholder={t("titlePlaceholder")}
        />

        <FormField
          id="description"
          label={t("descriptionLabel")}
          value={formData.description}
          onChange={handleInputChange}
          placeholder={t("descriptionPlaceholder")}
          as="textarea"
        />

        <FormField
          id="tags"
          label={t("tagsLabel")}
          value={formData.tags}
          onChange={handleInputChange}
          placeholder={t("tagsPlaceholder")}
        />

        <div>
          <FileInput
            id="video"
            label={t("videoLabel")}
            accept="video/*"
            file={video.file}
            previewUrl={video.previewUrl}
            inputRef={video.inputRef}
            onChange={video.handleFileChange}
            onReset={video.resetFile}
            type="video"
          />
          {video.isTooLarge && (
            <p className="text-sm text-orange-100 mt-1">
              {t("fileTooLarge", { size: toMb(MAX_VIDEO_SIZE) })}
            </p>
          )}
        </div>

        <div>
          <FileInput
            id="thumbnail"
            label={t("thumbnailLabel")}
            accept="image/*"
            file={thumbnail.file}
            previewUrl={thumbnail.previewUrl}
            inputRef={thumbnail.inputRef}
            onChange={thumbnail.handleFileChange}
            onReset={thumbnail.resetFile}
            type="image"
          />
          {thumbnail.isTooLarge && (
            <p className="text-sm text-orange-100 mt-1">
              {t("fileTooLarge", { size: toMb(MAX_THUMBNAIL_SIZE) })}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="visibility">{t("visibilityLabel")}</label>
          <div
            id="visibility"
            className="grid grid-cols-2 gap-2 p-1 rounded-lg border border-white/10 bg-white/[0.03]"
          >
            {(
              [
                { value: "public", label: t("visibilityPublic") },
                { value: "private", label: t("visibilityPrivate") },
              ] as const
            ).map((option) => {
              const active = formData.visibility === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      visibility: option.value,
                    }))
                  }
                  className={cn(
                    "flex items-center justify-center gap-2 py-2.5 rounded-md text-sm font-semibold transition-all duration-200",
                    active
                      ? "bg-gradient-to-r from-orange-400 to-orange-500 text-[#04181c] shadow-[0_0_18px_rgba(249,115,22,0.3)]"
                      : "text-zinc-400 hover:text-white"
                  )}
                >
                  {option.value === "public" ? (
                    <Eye className="size-4" />
                  ) : (
                    <Lock className="size-4" />
                  )}
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="submit-button flex items-center justify-center gap-2.5"
        >
          {isSubmitting && (
            <span className="spinner !border-[#04181c]/25 !border-t-[#04181c]" />
          )}
          {isSubmitting ? t("submitting") : t("submit")}
        </button>
      </form>
    </main>
  );
};

export default UploadPage;
