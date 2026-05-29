import Link from "next/link";
import { Icons } from "@/components/Icons";
import { PRODUCTS, SERVICES } from "../_data";
import ContactTextLink from "./ContactTextLink";

export default function BusinessFooter() {
  return (
    <footer className="relative bg-[#0a0414] pt-14 pb-10 border-t border-white/10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg,transparent,rgba(167,139,250,0.5),transparent)" }}
      />
      <div className="max-w-[1280px] mx-auto px-8 max-[720px]:px-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr] gap-10 mb-11">
          <div>
            <Link
              href="/business"
              aria-label="RentPrompts — Home"
              className="inline-flex items-center mb-3.5"
            >
              <Icons.betalogo className="h-9 w-auto fill-[#f5f1ea]" />
            </Link>
            <p className="text-[13.5px] text-[#9892b0] max-w-[280px] leading-snug">
              Community-built AI products and a full-stack execution partner. Trusted by 40,000+ individuals and businesses. Run on your cloud or ours — you own everything.
            </p>
          </div>

          <div>
            <h5 className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#9892b0] mb-4">Products</h5>
            {PRODUCTS.map((p) => (
              <Link key={p.slug} href={`/business/products/${p.slug}`} className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">
                {p.name}{p.nameEm}
              </Link>
            ))}
          </div>

          <div>
            <h5 className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#9892b0] mb-4">Services</h5>
            {SERVICES.map((s) => (
              <Link key={s.slug} href={`/business/services/${s.slug}`} className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">
                {s.name}{s.nameEm}
              </Link>
            ))}
          </div>

          <div>
            <h5 className="font-mono text-[11px] tracking-[0.14em] uppercase text-[#9892b0] mb-4">Company</h5>
            <Link href="/business" className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">Business</Link>
            <ContactTextLink className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">Book a call</ContactTextLink>
            <Link href="/business#voices" className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">Customers</Link>
            <Link href="/community" className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">Community</Link>
            <ContactTextLink className="block text-sm text-[#cdc8e0] hover:text-[#a78bfa] py-1.5">Contact</ContactTextLink>
          </div>
        </div>

        <div className="flex justify-between flex-wrap gap-4 pt-7 border-t border-white/10 text-[13px] text-[#9892b0]">
          <span>© 2026 RentPrompts · Built by the community</span>
          <span className="inline-flex items-center gap-2">
            v.2026.05
            <span className="inline-flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80] shadow-[0_0_8px_#4ade80] animate-pulse" />
              all systems green
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
