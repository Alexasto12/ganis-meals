import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gains&Meals",
    short_name: "Gains&Meals",
    description:
      "Registra comida y ejercicio en lenguaje natural, gana XP y mantén tu racha.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#fdf6ec",
    theme_color: "#fdf6ec",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
