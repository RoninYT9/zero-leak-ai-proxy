import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Zero-Leak AI Proxy",
  description: "Client-Side PII Firewall for LLM Prompts",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#050507] text-zinc-100 font-sans selection:bg-zinc-700/60 selection:text-zinc-100">
        {children}
      </body>
    </html>
  );
}
