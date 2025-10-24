// src/app/components/navbar/navbar.js
"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import "./navbar.css";
import ConnectButton from './ConnectButton';

export default function Navbar() {
  const pathname = usePathname();

  return (
    <div className="navbar-wrapper">
      <nav className="navbar">
        <div className="logo">
          {/* <Link href="/" style={{ textDecoration: 'none' }}>
            <h2>Offbeat Greets</h2>
          </Link> */}
        </div>
        <div className="navbar-content">
          <div className="nav-links">
            <Link 
              href="/send"
              aria-current={pathname === "/send" ? "page" : undefined}
              className={pathname === "/send" ? "active" : ""}
            >
              Send An Offbeat Greet
            </Link>
            <Link 
              href="/claim"
              aria-current={pathname === "/claim" ? "page" : undefined}
              className={pathname === "/claim" ? "active" : ""}
            >
              Received An Offbeat Greet
            </Link>
            <Link 
              href="/about"
              aria-current={pathname === "/about" ? "page" : undefined}
            >
              About Us
            </Link>
            <Link 
              href="/contact"
              aria-current={pathname === "/contact" ? "page" : undefined}
            >
              Contact Us
            </Link>
            <ConnectButton />
          </div>
        </div>
      </nav>
    </div>
  );
}