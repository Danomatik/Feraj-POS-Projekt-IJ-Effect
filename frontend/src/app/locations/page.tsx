import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { locations } from "@/data/locations";
import { MapPin, Clock, ChevronRight, Globe, CreditCard } from "lucide-react";

export const metadata = {
  title: "Standorte",
  description: "Unsere zwei Standorte in Wien – Barber Shop und Unisex Salon.",
};

export default function LocationsPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-4">
            Unsere Standorte
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Besuche uns an einem unserer zwei Standorte in Wien
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {locations.map((location) => (
            <Card key={location.id} className="overflow-hidden">
              <div className="relative h-64 sm:h-72">
                <Image
                  src={location.image}
                  alt={location.name}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <Badge variant="accent" className="mb-2">
                    {location.subtitle}
                  </Badge>
                  <h2 className="font-heading text-2xl font-bold">
                    {location.name}
                  </h2>
                </div>
              </div>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted leading-relaxed">
                  {location.description}
                </p>

                <div className="space-y-3">
                  <div className="flex items-start gap-3 text-sm">
                    <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-muted" />
                    <span>
                      {location.address.street}
                      <br />
                      {location.address.postalCode} {location.address.city} (
                      {location.address.district})
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <Clock className="w-4 h-4 shrink-0 text-muted" />
                    <span>Mo–Sa: 10:00–20:00 | So: Geschlossen</span>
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
                  <div className="flex flex-wrap gap-2">
                    {location.features.map((feature) => (
                      <Badge key={feature} variant="muted">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <Link href={`/locations/${location.slug}`} className="flex-1">
                    <Button variant="secondary" className="w-full" size="sm">
                      Details
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </Link>
                  <Link href="/booking" className="flex-1">
                    <Button className="w-full" size="sm">
                      Buchen
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
