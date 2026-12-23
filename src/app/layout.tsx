import type { Metadata } from "next";
import type { ReactNode } from "react";
import AppStateProvider from "@/components/AppStateProvider";
import "./globals.css";

export const metadata: Metadata = {
    title: "Relay",
    description: "Relay — a calm place for team conversations",
    icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
    return (
        <html lang="en">
            <body>
                <AppStateProvider>{children}</AppStateProvider>
            </body>
        </html>
    );
}
