import type { Metadata } from "next";
import { Suspense } from "react";
import { Roboto } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header/Header";
import Footer from "@/components/Footer/Footer";
import TanStackProvider from "@/components/TanStackProvider/TanStackProvider";
import AntdRegistry from "@/components/AntdRegistry/AntdRegistry";
import AuthProvider from "@/components/AuthProvider/AuthProvider";
import { BASE_URL } from "@/constants";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Note Hub",
  description: "App for making and updating notes",
  openGraph: {
    title: "Note Hub",
    description: "App for making and updating notes",
    url: BASE_URL,
    images: [
      {
        url: "https://ac.goit.global/fullstack/react/notehub-og-meta.jpg",
        width: 1200,
        height: 630,
        alt: "Note Hub Logo",
      },
    ],
  },
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${roboto.variable} ${roboto.className}`}>
        <Suspense>
          <AntdRegistry>
            <TanStackProvider>
              <AuthProvider>
                <Header />
                {children}
                {modal}
                <Footer />
                <div id="modal-root"></div>
              </AuthProvider>
            </TanStackProvider>
          </AntdRegistry>
        </Suspense>
      </body>
    </html>
  );
}
