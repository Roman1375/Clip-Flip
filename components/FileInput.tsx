"use client";

import Image from "next/image";
import { Upload, X } from "lucide-react";
import { useTranslations } from "next-intl";

const FileInput = ({
  id,
  label,
  accept,
  file,
  previewUrl,
  inputRef,
  onChange,
  onReset,
  type,
}: FileInputProps) => {
  const t = useTranslations("upload");

  return (
  <section className="file-input">
    <label htmlFor={id}>{label}</label>
    <input
      type="file"
      id={id}
      accept={accept}
      hidden
      ref={inputRef}
      onChange={onChange}
    />

    {!previewUrl ? (
      <figure onClick={() => inputRef.current?.click()}>
        <Upload className="size-6 text-zinc-400" />
        <p>{t("clickToUpload")}</p>
      </figure>
    ) : (
      <div>
        {type === "video" ? (
          <video src={previewUrl} controls />
        ) : (
          <Image src={previewUrl} alt={`Selected ${id}`} fill />
        )}
        <button type="button" onClick={onReset}>
          <X className="size-4 text-white" />
        </button>
        <p>{file?.name}</p>
      </div>
    )}
  </section>
  );
};

export default FileInput;
