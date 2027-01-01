import { Toaster } from "@/frontend/components/ui/sonner";
import { TooltipProvider } from "@/frontend/components/ui/tooltip";
import ErrorBoundary from "@/frontend/components/ErrorBoundary";
import { ThemeProvider } from "@/frontend/contexts/ThemeContext";
import { AuthProvider } from "@/frontend/contexts/AuthContext";
import type { Metadata } from "next";
import "./globals.css";

const SITE_URL = "https://ossccu.pro.bd";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "OSSCCU - Open Source Software Community at City University",
    template: "%s | OSSCCU",
  },
  description:
    "Join the Open Source Software Community at City University (OSSCCU). Collaborate, build, and ship amazing production-grade open-source software together.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "OSSCCU",
    title: "OSSCCU - Open Source Software Community at City University",
    description:
      "Explore student-built open-source projects, upcoming workshops and bootcamps, the Convenor Committee, and developer profiles at City University.",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "OSSCCU Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "OSSCCU - Open Source Software Community at City University",
    description:
      "Explore student-built open-source projects, workshops, bootcamps, and developer profiles at City University.",
    images: ["/logo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>
          <ThemeProvider
            defaultTheme="dark"
            // switchable
          >
            <AuthProvider>
              <TooltipProvider>
                <Toaster />
                {children}
              </TooltipProvider>
            </AuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
