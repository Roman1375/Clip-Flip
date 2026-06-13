"use client";

import { useRef, useState, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Camera } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { supabase } from "@/lib/supabase";
import { createAvatarUploadUrl } from "@/lib/actions/user";
import ImageWithFallback from "./ImageWithFallback";

const MAX_AVATAR_SIZE = 5 * 1024 * 1024;
const AVATAR_BUCKET = "avatars";

const AvatarUploader = ({
  currentImage,
  name,
}: {
  currentImage: string | null;
  name: string;
}) => {
  const t = useTranslations("profile");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [image, setImage] = useState<string | null>(currentImage);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;

    setError(null);
    if (!file.type.startsWith("image/")) {
      setError(t("avatarInvalidType"));
      return;
    }
    if (file.size > MAX_AVATAR_SIZE) {
      setError(t("avatarTooLarge"));
      return;
    }

    setIsUploading(true);
    try {
      const { path, token, publicUrl } = await createAvatarUploadUrl(file.name);

      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .uploadToSignedUrl(path, token, file);
      if (uploadError) throw new Error(uploadError.message);

      const { error: updateError } = await authClient.updateUser({
        image: publicUrl,
      });
      if (updateError) throw new Error(updateError.message);

      setImage(publicUrl);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("avatarError"));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        aria-label={t("changeAvatar")}
        title={t("changeAvatar")}
        className="relative block w-[66px] h-[66px] rounded-full overflow-hidden group cursor-pointer disabled:cursor-wait"
      >
        <ImageWithFallback
          src={image}
          alt={name}
          width={66}
          height={66}
          className="rounded-full aspect-square object-cover"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity">
          <Camera className="size-5 text-white" />
        </span>
        {isUploading && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-white text-[10px] font-semibold">
            {t("uploading")}
          </span>
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleFileChange}
      />

      {error && <p className="text-xs text-orange-100 max-w-[120px]">{error}</p>}
    </div>
  );
};

export default AvatarUploader;
