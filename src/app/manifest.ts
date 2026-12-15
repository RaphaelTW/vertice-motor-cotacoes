import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vértice Proteção Veicular",
    short_name: "Vértice",
    description: "Seu comercial em movimento.",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f8fa",
    theme_color: "#2671ed",
    lang: "pt-BR",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
