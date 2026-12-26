"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function PwaRegistrar() {
    const { data: session } = authClient.useSession();
    const [installed, setInstalled] = useState(false);
    const reportedUser = useRef("");

    useEffect(() => {
        const standalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            (navigator as Navigator & { standalone?: boolean }).standalone === true;
        let previouslyInstalled = false;
        try {
            previouslyInstalled = localStorage.getItem("relay-pwa-installed") === "yes";
        } catch {
            previouslyInstalled = false;
        }
        if (standalone || previouslyInstalled) setInstalled(true);

        function handleInstalled() {
            try {
                localStorage.setItem("relay-pwa-installed", "yes");
            } catch {
                // The installation event still identifies this session when storage is unavailable.
            }
            setInstalled(true);
        }

        window.addEventListener("appinstalled", handleInstalled);
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker
                .register("/sw.js", { scope: "/" })
                .catch((error) => console.error("Service worker registration failed:", error));
        }

        return () => window.removeEventListener("appinstalled", handleInstalled);
    }, []);

    useEffect(() => {
        const userId = session?.user?.id;
        if (!installed || !userId || reportedUser.current === userId) return;
        reportedUser.current = userId;
        void fetch("/api/app-install", { method: "POST", credentials: "same-origin" })
            .then((response) => {
                if (!response.ok) reportedUser.current = "";
            })
            .catch((error) => {
                reportedUser.current = "";
                console.error("Could not record app installation:", error);
            });
    }, [installed, session?.user?.id]);

    return null;
}
