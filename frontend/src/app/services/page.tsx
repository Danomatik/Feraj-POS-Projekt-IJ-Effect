"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { locations } from "@/data/locations";
import { getServicesByLocation } from "@/data/services";
import { formatPrice, formatDuration } from "@/lib/utils";
import { Clock, Scissors } from "lucide-react";
import Link from "next/link";

export default function ServicesPage() {
  const [activeLocation, setActiveLocation] = useState<string>("laxenburger");

  const categories = getServicesByLocation(activeLocation);
  const activeLocationData = locations.find((l) => l.id === activeLocation);

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-4">
            Services & Preise
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Wähle deinen Standort und entdecke unser Angebot
          </p>
        </div>

        {/* Location Tabs */}
        <div className="flex justify-center gap-3 mb-12">
          {locations.map((location) => (
            <button
              key={location.id}
              onClick={() => setActiveLocation(location.id)}
              className={`px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                activeLocation === location.id
                  ? "bg-white text-black"
                  : "bg-card border border-border text-white/70 hover:text-white hover:border-white/20"
              }`}
            >
              <span className="hidden sm:inline">{location.name}</span>
              <span className="sm:hidden">{location.subtitle}</span>
            </button>
          ))}
        </div>

        {/* Location Info */}
        {activeLocationData && (
          <div className="text-center mb-10">
            <p className="text-sm text-muted">
              {activeLocationData.address.street},{" "}
              {activeLocationData.address.postalCode}{" "}
              {activeLocationData.address.city}
            </p>
          </div>
        )}

        {/* Service Categories */}
        <div className="space-y-10">
          {categories.map((category) => (
            <div key={category.id}>
              <h2 className="font-heading text-2xl font-bold mb-4 pb-2 border-b border-border">
                {category.name}
              </h2>
              <div className="space-y-2">
                {category.services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between py-4 px-4 rounded-xl hover:bg-card transition-colors group"
                  >
                    <div className="flex-1 min-w-0 pr-4">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium text-sm sm:text-base truncate">
                          {service.name}
                        </h3>
                        {service.gender && (
                          <Badge
                            variant="muted"
                            className="text-[10px] px-2 py-0.5 shrink-0"
                          >
                            {service.gender === "herren"
                              ? "Herren"
                              : service.gender === "damen"
                              ? "Damen"
                              : "Unisex"}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <Clock className="w-3 h-3" />
                        <span>{formatDuration(service.durationMinutes)}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-base">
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

        {/* CTA */}
        <div className="text-center mt-16">
          <Link href="/booking">
            <Button size="lg">
              <Scissors className="w-5 h-5 mr-2" />
              Jetzt Termin buchen
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
