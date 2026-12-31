import { Fraunces, Public_Sans } from "next/font/google";
import Script from "next/script";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", weight: ["500", "600", "700"] });
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-public", weight: ["400", "500", "600", "700", "800"] });

export const metadata = {
  title: { default: "Bechedaw.com — Give Good Things Another Life", template: "%s | Bechedaw.com" },
  description: "Community marketplace to buy and sell pre-owned products in Bangladesh. Verified sellers, moderated listings, secure payments.",
};
export const viewport = { themeColor: "#123B37" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-type="product" data-scroll-behavior="smooth" suppressHydrationWarning className={`${fraunces.variable} ${publicSans.variable}`}>
      <head>
        <Script
          id="bechedaw-theme"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("bechedaw-theme");if(!t)t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <ChatWidget />
        <Toaster position="top-right" toastOptions={{ style: { borderRadius: 10, fontWeight: 600 } }} />
      </body>
    </html>
  );
}
