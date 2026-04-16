import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { locations, getLocationBySlug } from "@/data/locations";
import { getServicesByLocation } from "@/data/services";
import { getTeamByLocation } from "@/data/team";
import { Card, CardContent } from "@/components/ui/card";
import { formatPrice, formatDuration } from "@/lib/utils";
import { MapPin, Clock, Globe, CreditCard, Scissors, ArrowLeft } from "lucide-react";

export function generateStaticParams() {
  return locations.map((location) => ({ slug: location.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  // We need to handle the async params for static generation
  return {
    title: "Standort Details",
    description: "Details zu unserem Standort",
  };
}

export default async function LocationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const location = getLocationBySlug(slug);

  if (!location) {
    notFound();
  }

  const serviceCategories = getServicesByLocation(location.id);
  const team = getTeamByLocation(location.id);

  return (
    <div className="pt-24 pb-20">
      {/* Hero */}
      <div className="relative h-64 sm:h-80">
        <Image
          src={location.image}
          alt={location.name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        <div className="absolute bottom-8 left-0 right-0">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <Link
              href="/locations"
              className="inline-flex items-center text-sm text-muted hover:text-white mb-3 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Alle Standorte
            </Link>
            <Badge variant="accent" className="mb-2 block w-fit">
              {location.subtitle}
            </Badge>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold">
              {location.name}
            </h1>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {/* Info Grid */}
        <div className="grid sm:grid-cols-2 gap-6 mb-12">
          <Card>
            <CardContent className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Information</h2>
              <p className="text-sm text-muted leading-relaxed">
                {location.description}
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3 text-sm">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-muted" />
                  <a
                    href={location.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white/80 transition-colors"
                  >
                    {location.address.street}, {location.address.postalCode}{" "}
                    {location.address.city}
                  </a>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Globe className="w-4 h-4 shrink-0 text-muted" />
                  <span>{location.languages.join(", ")}</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <CreditCard className="w-4 h-4 shrink-0 text-muted" />
                  <span>{location.payment.join(", ")}</span>
                </div>
              </div>
              <StarRating
                rating={location.rating}
                reviewCount={location.reviewCount}
                size="md"
              />
              {location.features.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {location.features.map((f) => (
                    <Badge key={f} variant="muted">{f}</Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-4">
              <h2 className="font-heading text-xl font-bold">Öffnungszeiten</h2>
              <div className="space-y-2">
                {location.openingHours.map((oh) => (
                  <div
                    key={oh.day}
                    className={`flex justify-between text-sm py-1.5 ${
                      oh.open === null ? "text-muted" : ""
                    }`}
                  >
                    <span>{oh.dayName}</span>
                    <span>
                      {oh.open ? `${oh.open} – ${oh.close}` : "Geschlossen"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-4">
                <Link href="/booking">
                  <Button className="w-full">
                    <Scissors className="w-4 h-4 mr-2" />
                    Termin buchen
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Google Maps */}
        <Card className="mb-12 overflow-hidden">
          <div className="h-64 sm:h-80">
            <iframe
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                `${location.address.street}, ${location.address.postalCode} ${location.address.city}`
              )}&output=embed`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title={`Karte: ${location.name}`}
            />
          </div>
        </Card>

        {/* Team */}
        <div className="mb-12">
          <h2 className="font-heading text-2xl font-bold mb-6">Unser Team</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {team.map((member) => (
              <Card key={member.id} className="text-center">
                <CardContent className="py-6">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="text-xl font-heading font-bold">
                      {member.name[0]}
                    </span>
                  </div>
                  <h3 className="font-heading font-semibold mb-1">
                    {member.name}
                  </h3>
                  <p className="text-xs text-muted mb-2">{member.role}</p>
                  <StarRating
                    rating={member.rating}
                    reviewCount={member.reviewCount}
                    className="justify-center"
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Services */}
        <div>
          <h2 className="font-heading text-2xl font-bold mb-6">Services & Preise</h2>
          <div className="space-y-8">
            {serviceCategories.map((category) => (
              <div key={category.id}>
                <h3 className="font-heading text-lg font-semibold mb-3 pb-2 border-b border-border">
                  {category.name}
                </h3>
                <div className="space-y-1">
                  {category.services.map((service) => (
                    <div
                      key={service.id}
                      className="flex items-center justify-between py-3 px-3 rounded-lg hover:bg-card transition-colors"
                    >
                      <div className="flex-1 min-w-0 pr-4">
                        <span className="text-sm">{service.name}</span>
                        <div className="flex items-center gap-2 text-xs text-muted mt-0.5">
                          <Clock className="w-3 h-3" />
                          {formatDuration(service.durationMinutes)}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-bold text-sm">
                          {formatPrice(service.price)}
                        </span>
                        {service.originalPrice && (
                          <span className="block text-xs text-muted line-through">
                            {formatPrice(service.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
