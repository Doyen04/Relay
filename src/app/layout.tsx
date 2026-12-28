import type { Metadata, Viewport } from "next";
import Script from "next/script";
import type { ReactNode } from "react";
import AppStateProvider from "@/components/AppStateProvider";
import PwaRegistrar from "@/components/pwa/PwaRegistrar";
import "./globals.css";

export const metadata: Metadata = {
    title: "Relay",
    description: "Relay — a calm place for team conversations",
    applicationName: "Relay",
    manifest: "/manifest.webmanifest",
    icons: {
        icon: [
            { url: "/favicon.png", type: "image/png" },
            { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
            { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
        ],
        apple: "/icons/icon-192.png",
    },
    appleWebApp: {
        capable: true,
        statusBarStyle: "default",
        title: "Relay",
    },
};

export const viewport: Viewport = {
    themeColor: "#622ba2",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en">
            <body>
                <Script id="relay-install-prompt-capture" strategy="beforeInteractive">
                    {`window.addEventListener("beforeinstallprompt", (event) => {
                        event.preventDefault();
                        window.relayInstallPrompt = event;
                        window.dispatchEvent(new Event("relay:pwa-install-change"));
                    });`}
                </Script>
                <PwaRegistrar />
                <AppStateProvider>{children}</AppStateProvider>
            </body>
        </html>
    );
}
