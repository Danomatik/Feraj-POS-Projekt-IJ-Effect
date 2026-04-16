"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { locations } from "@/data/locations";
import { MapPin, Clock, Send, CheckCircle } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: Connect to API
    setSubmitted(true);
  }

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-4">
            Kontakt
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Hast du Fragen? Schreib uns eine Nachricht oder besuche uns direkt.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Contact Form */}
          <Card>
            <CardContent>
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-400" />
                  <h2 className="font-heading text-xl font-bold mb-2">
                    Nachricht gesendet!
                  </h2>
                  <p className="text-sm text-muted">
                    Wir melden uns so schnell wie möglich bei dir.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <h2 className="font-heading text-xl font-bold mb-2">
                    Nachricht senden
                  </h2>
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm text-muted mb-1.5"
                    >
                      Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-muted"
                      placeholder="Dein Name"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm text-muted mb-1.5"
                    >
                      E-Mail *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-muted"
                      placeholder="deine@email.com"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm text-muted mb-1.5"
                    >
                      Telefon
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-muted"
                      placeholder="+43 ..."
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm text-muted mb-1.5"
                    >
                      Nachricht *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      className="w-full bg-background border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 placeholder:text-muted resize-none"
                      placeholder="Wie können wir dir helfen?"
                    />
                  </div>
                  <Button type="submit" className="w-full">
                    <Send className="w-4 h-4 mr-2" />
                    Nachricht senden
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Locations Info */}
          <div className="space-y-6">
            {locations.map((location) => (
              <Card key={location.id}>
                <CardContent>
                  <h3 className="font-heading text-lg font-bold mb-3">
                    {location.name}
                  </h3>
                  <div className="space-y-3 text-sm text-muted">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                      <a
                        href={location.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-white transition-colors"
                      >
                        {location.address.street},{" "}
                        {location.address.postalCode} {location.address.city}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>Mo–Sa: 10:00–20:00</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
