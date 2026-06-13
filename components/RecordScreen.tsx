"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Video, X, Circle, Square, Upload } from "lucide-react";
import { useScreenRecording } from "@/lib/hooks/useScreenRecording";
import { setRecordedVideo } from "@/lib/recordedVideoStore";

const RecordScreen = () => {
  const router = useRouter();
  const t = useTranslations("record");
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const {
    isRecording,
    recordedBlob,
    recordedVideoUrl,
    recordingDuration,
    startRecording,
    stopRecording,
    resetRecording,
  } = useScreenRecording();

  const closeModal = () => {
    resetRecording();
    setIsOpen(false);
  };

  const handleStart = async () => {
    await startRecording();
  };

  const recordAgain = async () => {
    resetRecording();
    await startRecording();
    if (recordedVideoUrl && videoRef.current)
      videoRef.current.src = recordedVideoUrl;
  };

  const goToUpload = () => {
    if (!recordedBlob) return;
    const file = new File([recordedBlob], "screen-recording.webm", {
      type: recordedBlob.type,
      lastModified: Date.now(),
    });
    setRecordedVideo({ file, duration: recordingDuration || 0 });
    router.push("/upload");
    closeModal();
  };

  return (
    <div className="record">
      <button onClick={() => setIsOpen(true)} className="primary-btn">
        <Video className="size-4" />
        <span className="truncate">{t("button")}</span>
      </button>

      {isOpen && (
        <section className="dialog">
          <div className="overlay-record" onClick={closeModal} />
          <div className="dialog-content">
            <figure>
              <h3>{t("heading")}</h3>
              <button onClick={closeModal}>
                <X className="size-5" />
              </button>
            </figure>

            <section>
              {isRecording ? (
                <article>
                  <div />
                  <span>{t("recording")}</span>
                </article>
              ) : recordedVideoUrl ? (
                <video ref={videoRef} src={recordedVideoUrl} controls />
              ) : (
                <p>{t("prompt")}</p>
              )}
            </section>

            <div className="record-box">
              {!isRecording && !recordedVideoUrl && (
                <button onClick={handleStart} className="record-start">
                  <Circle className="size-4" />
                  {t("start")}
                </button>
              )}
              {isRecording && (
                <button onClick={stopRecording} className="record-stop">
                  <Square className="size-4" />
                  {t("stop")}
                </button>
              )}
              {recordedVideoUrl && (
                <>
                  <button onClick={recordAgain} className="record-again">
                    {t("again")}
                  </button>
                  <button onClick={goToUpload} className="record-upload">
                    <Upload className="size-4" />
                    {t("continue")}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};

export default RecordScreen;
