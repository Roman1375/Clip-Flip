"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { setUserLocale } from "@/i18n/locale";
import { locales, type Locale } from "@/i18n/config";

const LanguageSwitcher = () => {
  const activeLocale = useLocale();
  const t = useTranslations("language");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const change = (next: Locale) => {
    if (next === activeLocale || isPending) return;
    startTransition(async () => {
      await setUserLocale(next);
      router.refresh();
    });
  };

  return (
    <div
      className="flex items-center gap-1"
      role="group"
      aria-label={t("label")}
    >
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => change(locale)}
          disabled={isPending}
          aria-pressed={locale === activeLocale}
          className={cn(
            "px-2 py-1 text-xs font-bold rounded-full transition-colors cursor-pointer disabled:opacity-60",
            locale === activeLocale
              ? "bg-pink-100 text-white"
              : "text-gray-100 hover:bg-pink-100/10"
          )}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
