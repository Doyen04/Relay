export type DeferredPwaInstallPrompt = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

declare global {
    interface Window {
        relayInstallPrompt?: DeferredPwaInstallPrompt;
    }
}

export function getPwaInstallPrompt() {
    return window.relayInstallPrompt ?? null;
}

export function setPwaInstallPrompt(event: DeferredPwaInstallPrompt) {
    window.relayInstallPrompt = event;
    window.dispatchEvent(new Event("relay:pwa-install-change"));
}

export function clearPwaInstallPrompt() {
    delete window.relayInstallPrompt;
    window.dispatchEvent(new Event("relay:pwa-install-change"));
}
