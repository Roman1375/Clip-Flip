"use client";
import Link from "next/link";
import { Search, Upload, SlidersHorizontal, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import RecordScreen from "./RecordScreen";
import { filterOptions } from "@/constants";
import ImageWithFallback from "./ImageWithFallback";
import DropdownList from "./DropdownList";
import { updateURLParams } from "@/lib/utils";

// Maps the stored English filter values to their translation keys.
const FILTER_KEYS: Record<string, string> = {
  "Most Viewed": "mostViewed",
  "Most Recent": "mostRecent",
  "Oldest First": "oldestFirst",
  "Least Viewed": "leastViewed",
};

const SharedHeader = ({
  subHeader,
  title,
  userImg,
  avatar,
}: SharedHeaderProps) => {
  const t = useTranslations("browse");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filterLabel = (option: string) => t(`filters.${FILTER_KEYS[option]}`);

  const [searchQuery, setSearchQuery] = useState(
    searchParams.get("query") || ""
  );
  const [selectedFilter, setSelectedFilter] = useState(
    searchParams.get("filter") || "Most Recent"
  );

  useEffect(() => {
    setSearchQuery(searchParams.get("query") || "");
    setSelectedFilter(searchParams.get("filter") || "Most Recent");
  }, [searchParams]);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (searchQuery !== searchParams.get("query")) {
        const url = updateURLParams(
          searchParams,
          { query: searchQuery || null },
          pathname
        );
        router.push(url);
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, searchParams, pathname, router]);

  const handleFilterChange = (filter: string) => {
    setSelectedFilter(filter);
    const url = updateURLParams(
      searchParams,
      { filter: filter || null },
      pathname
    );
    router.push(url);
  };

  const renderFilterTrigger = () => (
    <div className="filter-trigger">
      <figure>
        <SlidersHorizontal className="size-3.5 text-zinc-300" />
        <span>{filterLabel(selectedFilter)}</span>
      </figure>
      <ChevronDown className="size-4 text-zinc-300" />
    </div>
  );

  return (
    <header className="header">
      <section className="header-container">
        <figure className="details">
          {avatar ??
            (userImg && (
              <ImageWithFallback
                src={userImg}
                alt="user"
                width={66}
                height={66}
                className="rounded-full"
              />
            ))}
          <article>
            <p>{subHeader}</p>
            <h1>{title}</h1>
          </article>
        </figure>
        <aside>
          <Link href="/upload">
            <Upload className="size-4" />
            <span>{t("uploadVideo")}</span>
          </Link>
          <RecordScreen />
        </aside>
      </section>
      <section className="search-filter">
        <div className="search">
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <Search className="absolute top-1/2 left-3 -translate-y-1/2 size-4 text-zinc-400" />
        </div>
        <DropdownList
          options={filterOptions}
          selectedOption={selectedFilter}
          onOptionSelect={handleFilterChange}
          triggerElement={renderFilterTrigger()}
          renderLabel={filterLabel}
        />
      </section>
    </header>
  );
};

export default SharedHeader;
