"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { authClient } from "@/lib/auth-client";
import { FormField, LanguageSwitcher } from "@/components";

const SignIn = () => {
  const router = useRouter();
  const t = useTranslations("auth");

  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const { error } = isSignUp
        ? await authClient.signUp.email({ email, password, name })
        : await authClient.signIn.email({ email, password });

      if (error) throw new Error(error.message);
      router.push("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : t("genericError"));
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    setError("");

    try {
      await authClient.signIn.social({ provider: "google", callbackURL: "/" });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("genericError"));
      setIsGoogleLoading(false);
    }
  };

  return (
    <main className="sign-in flex items-center justify-center min-h-screen">
      <aside className="google-sign-in w-full max-w-lg">
        <section className="surface p-8 shadow-10 rounded-2xl animate-fade-up">
          <div className="flex items-center justify-between mb-6">
            <Link href="/" className="flex items-center gap-2.5">
              <Image src="/logo.svg" alt="ClipFlip" width={40} height={40} />
              <h1 className="text-28 brand-text">ClipFlip</h1>
            </Link>
            <LanguageSwitcher />
          </div>

          <p className="text-xl font-bold text-white text-center mb-6">
            {isSignUp ? t("signUpTitle") : t("signInTitle")}
          </p>

          {error && (
            <div className="bg-rose-500/10 text-rose-300 border border-rose-500/20 p-3 rounded-lg mb-4 text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isSignUp && (
              <FormField
                id="name"
                label={t("name")}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("namePlaceholder")}
              />
            )}
            <FormField
              id="email"
              label={t("email")}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("emailPlaceholder")}
            />
            <FormField
              id="password"
              label={t("password")}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t("passwordPlaceholder")}
            />

            <button
              type="submit"
              disabled={isLoading}
              className="mt-4 w-full flex justify-center items-center gap-2.5 btn-turquoise rounded-full py-3 text-base"
            >
              {isLoading && (
                <span className="spinner !border-[#04181c]/25 !border-t-[#04181c]" />
              )}
              {isLoading
                ? t("loading")
                : isSignUp
                  ? t("signUpButton")
                  : t("signInButton")}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <span className="h-px flex-1 bg-gray-20" />
            <span className="text-sm text-gray-100">{t("or")}</span>
            <span className="h-px flex-1 bg-gray-20" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full flex justify-center items-center gap-2.5 btn-ghost rounded-full py-3 text-base font-semibold disabled:opacity-70"
          >
            {isGoogleLoading ? (
              <span className="spinner" />
            ) : (
              <Image
                src="/assets/icons/google.svg"
                alt=""
                width={20}
                height={20}
              />
            )}
            {isGoogleLoading ? t("loading") : t("continueWithGoogle")}
          </button>

          <div className="mt-6 text-center text-sm font-medium text-gray-100">
            {isSignUp ? t("haveAccountPrompt") : t("noAccountPrompt")}
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                setError("");
              }}
              className="text-pink-100 hover:underline"
            >
              {isSignUp ? t("switchToSignIn") : t("switchToSignUp")}
            </button>
          </div>
        </section>
      </aside>
      <div className="overlay" />
    </main>
  );
};

export default SignIn;
