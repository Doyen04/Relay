"use client";

export default function ToastRegion({ toast }: { toast: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="pointer-events-none fixed bottom-5 left-1/2 z-50 w-max max-w-[calc(100%-2rem)] -translate-x-1/2"
        >
            {toast && (
                <p className="rounded-full bg-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-lg">
                    {toast}
                </p>
            )}
        </div>
    );
}
