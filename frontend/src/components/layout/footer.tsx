import Link from "next/link";
import Image from "next/image";
import { MapPin, Clock, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Image
              src="/images/logo.png"
              alt="I'J Effect"
              width={56}
              height={56}
              className="w-14 h-14 mb-4"
            />
            <p className="text-sm text-muted leading-relaxed">
              Professionelle Barber- und Friseur-Services an zwei Standorten in Wien.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-heading text-lg mb-4">Navigation</h3>
            <ul className="space-y-2">
              {[
                { href: "/services", label: "Services & Preise" },
                { href: "/locations", label: "Standorte" },
                { href: "/team", label: "Unser Team" },
                { href: "/booking", label: "Termin buchen" },
                { href: "/gallery", label: "Galerie" },
                { href: "/contact", label: "Kontakt" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Location 1 */}
          <div>
            <h3 className="font-heading text-lg mb-4">Barber Shop</h3>
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Laxenburger Straße 86, 1100 Wien</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Mo–Sa: 10:00–20:00</span>
              </li>
            </ul>
          </div>

          {/* Location 2 */}
          <div>
            <h3 className="font-heading text-lg mb-4">Unisex Salon</h3>
            <ul className="space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Glockengasse 3, 1020 Wien</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Mo–Sa: 10:00–20:00</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-xs text-muted">
            &copy; {new Date().getFullYear()} I&apos;J Effect. Alle Rechte vorbehalten.
          </p>
          <div className="flex gap-6">
            <Link
              href="/impressum"
              className="text-xs text-muted hover:text-white transition-colors"
            >
              Impressum
            </Link>
            <Link
              href="/datenschutz"
              className="text-xs text-muted hover:text-white transition-colors"
            >
              Datenschutz
            </Link>
            <Link
              href="/admin/login"
              className="text-xs text-muted hover:text-white transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
