import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { teamMembers } from "@/data/team";
import { locations } from "@/data/locations";
import { Star } from "lucide-react";

export const metadata = {
  title: "Unser Team",
  description: "Lerne unser erfahrenes Team aus Barbern und Stylisten kennen.",
};

export default function TeamPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-heading text-4xl sm:text-5xl font-bold mb-4">
            Unser Team
          </h1>
          <p className="text-muted text-lg max-w-2xl mx-auto">
            Erfahrene Profis mit Leidenschaft für Stil und Präzision
          </p>
        </div>

        {locations.map((location) => {
          const members = teamMembers.filter(
            (m) => m.locationId === location.id
          );
          return (
            <div key={location.id} className="mb-16 last:mb-0">
              <div className="flex items-center gap-3 mb-6">
                <h2 className="font-heading text-2xl font-bold">
                  {location.name}
                </h2>
                <Badge variant="muted">{location.subtitle}</Badge>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {members.map((member) => (
                  <Card
                    key={member.id}
                    className={`text-center ${
                      member.isTopBarber ? "border-white/20" : ""
                    }`}
                  >
                    <CardContent className="pt-8 pb-6">
                      {member.isTopBarber && (
                        <Badge
                          variant="accent"
                          className="mb-4 mx-auto"
                        >
                          <Star className="w-3 h-3 mr-1 fill-black" />
                          Top Barber
                        </Badge>
                      )}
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
                        className="justify-center mb-3"
                      />
                      {member.specialties && member.specialties.length > 0 && (
                        <div className="flex flex-wrap justify-center gap-1 mt-2">
                          {member.specialties.map((s) => (
                            <Badge
                              key={s}
                              variant="muted"
                              className="text-[10px] px-2 py-0.5"
                            >
                              {s}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
