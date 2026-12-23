import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "Relay",
        short_name: "Relay",
        description: "Structured internal messaging for teams.",
        start_url: "/workspace",
        scope: "/",
        display: "standalone",
        background_color: "#fcf6e9",
        theme_color: "#622ba2",
        orientation: "portrait-primary",
        icons: [
            {
                src: "/icons/icon-192.png",
                sizes: "192x192",
                type: "image/png",
                purpose: "any",
            },
            {
                src: "/icons/icon-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "any",
            },
            {
                src: "/icons/icon-512-maskable.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
    };
}
