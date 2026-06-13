"use client";

import { useTranslations } from "next-intl";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("error");

  return (
    <main className="wrapper flex flex-col items-center justify-center min-h-screen gap-4 text-center">
      <h1 className="text-2xl font-bold text-dark-100">{t("title")}</h1>
      <p className="text-gray-100">{t("description")}</p>
      <button
        onClick={reset}
        className="bg-pink-100 text-white rounded-4xl py-2.5 px-6 font-semibold cursor-pointer transition-colors hover:bg-pink-200"
      >
        {t("retry")}
      </button>
    </main>
  );
}
