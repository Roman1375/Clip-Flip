import type {Metadata} from "next";
import {Karla} from "next/font/google";
import {NextIntlClientProvider} from "next-intl";
import {getLocale} from "next-intl/server";
import {Plus} from "lucide-react";
import "./globals.css";
import {satoshi} from "@/fonts/font";
import {ReactNode} from "react";

const geistKarla = Karla({
    variable: "--font-geist-karla",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: "ClipFlip",
    description: "Record, share and watch screen clips — fast.",
    icons: {
        icon: "/logo.svg",
    },
};

// Faint technical crosshair marks at the outer layout corners.
const CornerMarks = () => (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[1]">
        <Plus className="absolute top-3 left-3 size-3.5 text-orange-400/30" strokeWidth={1}/>
        <Plus className="absolute top-3 right-3 size-3.5 text-orange-400/30" strokeWidth={1}/>
        <Plus className="absolute bottom-3 left-3 size-3.5 text-orange-400/30" strokeWidth={1}/>
        <Plus className="absolute bottom-3 right-3 size-3.5 text-orange-400/30" strokeWidth={1}/>
    </div>
);

export default async function Layout({
                                         children,
                                     }: Readonly<{
    children: ReactNode;
}>) {
    const locale = await getLocale();

    return (
        <html lang={locale}>
        <body
            className={`${geistKarla.variable} ${satoshi.variable} font-karla antialiased`}
        >
        <CornerMarks/>
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        </body>
        </html>
    );
}
