import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import { siteUrl } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], display: "swap", variable: "--font-inter" });

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: "Buildemics Student Directory", template: "%s | Buildemics Student Directory" },
  description: "Students who do real research with PhD mentors, and what they have built. Searchable, public, and shown only with the student's consent.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Buildemics Student Directory" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="foot">
          <div className="wrap foot-grid">
            <div>
              <p className="foot-title">Nothing here is public without consent.</p>
              <p className="foot-copy">Every student chooses to appear, chooses which details show, and can switch their profile off at any time.</p>
            </div>
            <ul className="foot-links">
              <li><a href="/llms.txt">llms.txt</a></li>
              <li><a href="/sitemap.xml">sitemap.xml</a></li>
              <li><a href="/profile">My profile</a></li>
            </ul>
          </div>
          <div className="wrap foot-note">Sample profiles in this demo are fictional. Built as a Buildemics take-home assignment.</div>
        </footer>
      </body>
    </html>
  );
}
