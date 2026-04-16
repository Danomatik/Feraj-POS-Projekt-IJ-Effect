import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { locations } from "@/data/locations";
import { getPopularServices } from "@/data/services";
import { getTopBarbers } from "@/data/team";
import { formatPrice, formatDuration } from "@/lib/utils";
import {
  MapPin,
  Clock,
  Scissors,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

export default function Home() {
  const popularServices = getPopularServices();
  const topBarbers = getTopBarbers();

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero/Homepage.webp"
            alt="I'J Effect Barber Shop"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-background" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center pt-20">
          <Image
            src="/images/logo.png"
            alt="I'J Effect Logo"
            width={120}
            height={120}
            className="mx-auto mb-8 w-24 h-24 sm:w-32 sm:h-32"
            priority
          />
          <h1 className="font-heading text-4xl sm:text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Dein Style.
            <br />
            <span className="text-white/60">Unser Handwerk.</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/70 mb-10 max-w-2xl mx-auto leading-relaxed">
            Professionelle Barber- und Friseur-Services an zwei Standorten in Wien.
            Eleganz, Präzision und modernste Trends.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/booking">
              <Button size="lg" className="w-full sm:w-auto">
                <Scissors className="w-5 h-5 mr-2" />
                Termin buchen
              </Button>
            </Link>
            <Link href="/services">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Services & Preise
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>

        
      </section>

      {/* Locations */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-4">
              Zwei Standorte in Wien
            </h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">
              Ob klassischer Barber-Service oder Unisex-Salon – wir haben den
              richtigen Ort für dich.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {locations.map((location) => (
              <Link key={location.id} href={`/locations/${location.slug}`}>
                <Card className="group cursor-pointer h-full hover:scale-[1.02] transition-transform duration-300">
                  <div className="relative h-56 sm:h-64 overflow-hidden">
                    <Image
                      src={location.image}
                      alt={location.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <Badge variant="accent" className="mb-2">
                        {location.subtitle}
                      </Badge>
                      <h3 className="font-heading text-xl font-bold">
                        {location.name}
                      </h3>
                    </div>
                  </div>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted">
                        <MapPin className="w-4 h-4 shrink-0" />
                        <span>
                          {location.address.street}, {location.address.postalCode}{" "}
                          {location.address.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted">
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>Mo–Sa: 10:00–20:00</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <StarRating
                          rating={location.rating}
                          reviewCount={location.reviewCount}
                        />
                        <ChevronRight className="w-5 h-5 text-muted group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="py-20 sm:py-28 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-4">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-2">
                Beliebte Services
              </h2>
              <p className="text-muted">Unsere meistgebuchten Behandlungen</p>
            </div>
            <Link href="/services">
              <Button variant="ghost" size="sm">
                Alle Services
                <ArrowRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {popularServices.slice(0, 6).map((service) => (
              <div
                key={service.id}
                className="bg-background border border-border rounded-xl p-5 hover:border-white/10 transition-colors"
              >
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-medium text-sm leading-tight pr-4">
                    {service.name}
                  </h3>
                  <div className="text-right shrink-0">
                    <span className="font-bold">{formatPrice(service.price)}</span>
                    {service.originalPrice && (
                      <span className="block text-xs text-muted line-through">
                        {formatPrice(service.originalPrice)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDuration(service.durationMinutes)}
                  </span>
                  {service.gender && (
                    <Badge variant="muted" className="text-[10px] px-2 py-0.5">
                      {service.gender === "herren"
                        ? "Herren"
                        : service.gender === "damen"
                        ? "Damen"
                        : "Unisex"}
                    </Badge>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Team */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-4">
              Unser Top-Team
            </h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">
              Erfahrene Profis mit Leidenschaft für Stil und Präzision
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {topBarbers.map((member) => (
              <Card key={member.id} className="text-center">
                <CardContent className="pt-8 pb-6">
                  <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="text-2xl font-heading font-bold">
                      {member.name[0]}
                    </span>
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-1">
                    {member.name}
                  </h3>
                  <p className="text-xs text-muted mb-3">{member.role}</p>
                  <StarRating
                    rating={member.rating}
                    reviewCount={member.reviewCount}
                    className="justify-center"
                  />
                  <p className="text-xs text-muted mt-2">
                    {member.locationId === "laxenburger"
                      ? "Barber Shop"
                      : "Unisex Salon"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link href="/team">
              <Button variant="outline">
                Ganzes Team ansehen
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 sm:py-28 bg-card">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-bold mb-6">
            Bereit für deinen neuen Look?
          </h2>
          <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
            Buche jetzt deinen Termin online – schnell, einfach und bequem.
          </p>
          <Link href="/booking">
            <Button size="lg">
              <Scissors className="w-5 h-5 mr-2" />
              Jetzt Termin buchen
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
