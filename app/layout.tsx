import type { Metadata, Viewport } from "next";
import { Fredoka, Inter, Kalam } from "next/font/google";
import { Toaster } from "sonner";
import RegisterSW from "@/components/pwa/register-sw";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--font-fredoka",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const kalam = Kalam({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-kalam",
});

export const metadata: Metadata = {
  title: "Gains&Meals",
  description:
    "Registra comida y ejercicio en lenguaje natural, gana XP y mantén tu racha.",
  applicationName: "Gains&Meals",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Gains&Meals",
  },
};

export const viewport: Viewport = {
  themeColor: "#fdf6ec",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="es"
      className={`${fredoka.variable} ${inter.variable} ${kalam.variable}`}
    >
      <body className="min-h-dvh antialiased">
        {children}
        <Toaster
          position="top-center"
          offset={16}
          toastOptions={{
            style: {
              background: "var(--color-card)",
              color: "var(--color-ink)",
              border: "2px solid var(--color-ink)",
              borderRadius: "125px 12px 115px 12px / 12px 115px 12px 125px",
              boxShadow: "3px 4px 0 rgb(51 48 46 / 0.14)",
              fontFamily: "var(--font-body), system-ui, sans-serif",
            },
          }}
        />
        <RegisterSW />
      </body>
    </html>
  );
}
