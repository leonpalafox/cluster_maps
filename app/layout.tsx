import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mapa de Marginación Urbana por AGEB — México 2020",
  description:
    "Visualización interactiva del Índice de Marginación Urbana 2020 a nivel AGEB. Fuente: CONAPO y INEGI.",
  keywords: ["marginación", "México", "AGEB", "CONAPO", "INEGI", "mapa", "urbanismo"],
  authors: [{ name: "CONAPO / INEGI" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="h-full font-body antialiased" style={{ fontFamily: "var(--font-body)" }}>
        {children}
      </body>
    </html>
  );
}
