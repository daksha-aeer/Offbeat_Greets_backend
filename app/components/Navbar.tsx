import Link from "next/link";

export default function Navbar() {
    return (
        <nav className="flex items-center justify-between h-16 px-6 bg-[#08514A]">
            <div className="flex items-center gap-8 text-[#EEC404] text-xs tracking-wide">
                <Link href="/send" className="hover:underline underline-offset-4">SEND AN OFFBEAT GREET</Link>
                <Link href="#" className="hover:underline underline-offset-4">RECEIVED AN OFFBEAT GREET</Link>
                <Link href="#" className="hover:underline underline-offset-4">ABOUT US</Link>
                <Link href="#" className="hover:underline underline-offset-4">CONTACT US</Link>
            </div>
            <div>
                <button className="text-[#EEC404] border border-[#EEC404] rounded-md px-4 py-1 text-xs tracking-wide">
                    CONNECT YOUR WALLET
                </button>
            </div>
        </nav>
    )
}