import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JSON Schema Forge - JSON to TypeScript, Zod & Go",
  description:
    "Convert JSON to TypeScript interfaces, Zod schemas, and Go structs instantly. Free, client-side, no data leaves your browser.",
  keywords: [
    "JSON",
    "TypeScript",
    "Zod",
    "Go",
    "schema",
    "converter",
    "interface",
    "struct",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="metal-bg min-h-screen antialiased">{children}</body>
    </html>
  );
}
