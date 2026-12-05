import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import { Backdrop } from "@/components/backdrop";
import { THEME_SCRIPT } from "@/components/theme";
import "./globals.css";

// One family (DESIGN.md, Type): Atkinson Hyperlegible.
const atkinson = Atkinson_Hyperlegible({
  variable: "--font-sans",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Pinch",
  description: "Salt smarter for greener communities.",
};

export const viewport: Viewport = {
  themeColor: "#F5F7FA",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The theme script sets the "dark" class before React loads, so the class differs from the server render.
    <html lang="en" className={`${atkinson.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <Backdrop />
        {/* Phone-width column, centred on larger screens (DESIGN.md, Format). */}
        <div className="app-column mx-auto flex w-full max-w-[440px] flex-1 flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
