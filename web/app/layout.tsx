import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import "./globals.css";

// One family only (DESIGN.md, Type).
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
  themeColor: "#F7F6F2",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${atkinson.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {/* Phone-width column, centred on larger screens (DESIGN.md, Format). */}
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
