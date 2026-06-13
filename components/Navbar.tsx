"use client";
import Image from "next/image";
import Link from "next/link";
import { redirect, useRouter } from "next/navigation";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { LogOut, User } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import ImageWithFallback from "./ImageWithFallback";
import LanguageSwitcher from "./LanguageSwitcher";

const Navbar = () => {
  const router = useRouter();
  const t = useTranslations("nav");
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [menuOpen, setMenuOpen] = useState(false);

  const signOut = () =>
    authClient.signOut({
      fetchOptions: { onSuccess: () => redirect("/sign-in") },
    });

  return (
    <header className="navbar">
      <nav>
        <Link href="/">
          <Image src="/logo.svg" alt="ClipFlip" width={30} height={30} />
          <h1>ClipFlip</h1>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <LanguageSwitcher />

          {user && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((open) => !open)}
                aria-label={t("profile")}
                aria-expanded={menuOpen}
                className="block rounded-full ring-1 ring-white/10 transition hover:ring-orange-400/50 active:scale-95"
              >
                <ImageWithFallback
                  src={user.image ?? ""}
                  alt={user.name ?? "User"}
                  width={36}
                  height={36}
                  className="rounded-full aspect-square object-cover"
                />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-12 z-40 w-52 bg-[#161619] border border-white/10 backdrop-blur-xl rounded-xl p-1.5 shadow-20 animate-fade-up">
                    <div className="px-3 py-2 mb-1 border-b border-white/10">
                      <p className="text-sm font-semibold text-white truncate">
                        {user.name}
                      </p>
                      <p className="text-xs text-zinc-500 truncate">
                        {user.email}
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        router.push(`/profile/${user.id}`);
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-zinc-200 hover:bg-orange-400/10 hover:text-orange-300 transition-colors"
                    >
                      <User className="size-4" />
                      {t("profile")}
                    </button>

                    <button
                      onClick={signOut}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition-colors"
                    >
                      <LogOut className="size-4" />
                      {t("logout")}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
