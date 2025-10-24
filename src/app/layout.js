// src/app/layout.js
import localFont from "next/font/local";
import Navbar from "./components/navbar/navbar";
import { WalletProvider } from './providers/WalletProvider';
import './globals.css';

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "Offbeat Greets",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <WalletProvider>
          <div className="layout-container">
            <div className="orange-strip"></div>
            <Navbar />
            <main className="main-content">
              {children}
            </main>
          </div>
        </WalletProvider>
      </body>
    </html>
  );
}