"use client";

import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/ui/star-rating";
import { locations } from "@/data/locations";
import { getServicesByLocation } from "@/data/services";
import { getTeamByLocation } from "@/data/team";
import { formatPrice, formatDuration } from "@/lib/utils";
import { api } from "@/lib/api";
import { Service } from "@/types/service";
import { TeamMember } from "@/types/team";
import { Location } from "@/types/location";
import { TimeSlot } from "@/types/booking";
import {
  MapPin,
  Clock,
  ArrowLeft,
  ArrowRight,
  Check,
  Scissors,
  User,
  Calendar,
  FileText,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const steps = [
  { label: "Standort", icon: MapPin },
  { label: "Service", icon: Scissors },
  { label: "Team", icon: User },
  { label: "Termin", icon: Calendar },
  { label: "Daten", icon: FileText },
  { label: "Bestätigen", icon: Check },
];

interface BookingState {
  location: Location | null;
  service: Service | null;
  teamMember: TeamMember | null;
  date: string;
  time: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export default function BookingPage() {
  const [step, setStep] = useState(0);
  const [booking, setBooking] = useState<BookingState>({
    location: null,
    service: null,
    teamMember: null,
    date: "",
    time: "",
    name: "",
    phone: "",
    email: "",
    notes: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Slot loading state
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const canProceed = () => {
    switch (step) {
      case 0: return booking.location !== null;
      case 1: return booking.service !== null;
      case 2: return booking.teamMember !== null;
      case 3: return booking.date !== "" && booking.time !== "";
      case 4: return booking.name.trim() !== "" && booking.phone.trim() !== "";
      case 5: return true;
      default: return false;
    }
  };

  // Fetch slots when date or team member changes
  const fetchSlots = useCallback(async () => {
    if (!booking.location || !booking.teamMember || !booking.date || !booking.service) return;

    // For "Egal" (any), we pick the first available team member
    const teamMemberId = booking.teamMember.id === "any"
      ? getTeamByLocation(booking.location.id)[0]?.id
      : booking.teamMember.id;

    if (!teamMemberId) return;

    setSlotsLoading(true);
    setSlotsError("");
    try {
      const params = new URLSearchParams({
        locationId: booking.location.id,
        teamMemberId,
        date: booking.date,
        durationMinutes: booking.service.durationMinutes.toString(),
      });
      const { data, response: res } = await api.booking.getSlots(params);
      if (!res.ok) {
        setSlotsError((data as { error?: string }).error || "Fehler beim Laden der Zeitfenster");
        setSlots([]);
      } else {
        setSlots(data.slots || []);
        if (data.message) setSlotsError(data.message);
      }
    } catch {
      setSlotsError("Verbindungsfehler. Bitte versuche es erneut.");
      setSlots([]);
    } finally {
      setSlotsLoading(false);
    }
  }, [booking.location, booking.teamMember, booking.date, booking.service]);

  useEffect(() => {
    if (step === 3 && booking.date) {
      setBooking((prev) => ({ ...prev, time: "" }));
      fetchSlots();
    }
  }, [booking.date, step, fetchSlots]);

  const handleSubmit = async () => {
    if (!booking.location || !booking.service || !booking.teamMember) return;

    setSubmitting(true);
    setSubmitError("");

    const teamMemberId = booking.teamMember.id === "any"
      ? getTeamByLocation(booking.location.id)[0]?.id
      : booking.teamMember.id;
    const teamMemberName = booking.teamMember.id === "any"
      ? getTeamByLocation(booking.location.id)[0]?.name || "Team"
      : booking.teamMember.name;

    try {
      const { data, response: res } = await api.booking.create({
          locationId: booking.location.id,
          serviceId: booking.service.id,
          serviceName: booking.service.name,
          serviceDuration: booking.service.durationMinutes,
          servicePrice: booking.service.price,
          teamMemberId,
          teamMemberName,
          date: booking.date,
          startTime: booking.time,
          customerName: booking.name,
          customerPhone: booking.phone,
          customerEmail: booking.email || undefined,
          notes: booking.notes || undefined,
      });

      if (!res.ok) {
        if (res.status === 409) {
          setSubmitError("Dieser Termin wurde leider gerade vergeben. Bitte wähle einen anderen Zeitpunkt.");
          setStep(3);
          setBooking((prev) => ({ ...prev, time: "" }));
          fetchSlots();
        } else {
          setSubmitError((data as { error?: string }).error || "Buchung fehlgeschlagen");
        }
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError("Verbindungsfehler. Bitte versuche es erneut.");
    } finally {
      setSubmitting(false);
    }
  };

  // Calendar helpers
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1; // Monday = 0
  };

  const prevMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 0) return { year: prev.year - 1, month: 11 };
      return { ...prev, month: prev.month - 1 };
    });
  };

  const nextMonth = () => {
    setCalendarMonth((prev) => {
      if (prev.month === 11) return { year: prev.year + 1, month: 0 };
      return { ...prev, month: prev.month + 1 };
    });
  };

  const isDaySelectable = (year: number, month: number, day: number) => {
    const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
    if (dateStr < todayStr) return false;

    // Check if location is open on this day
    if (booking.location) {
      const dayOfWeek = new Date(year, month, day).getDay();
      const hours = booking.location.openingHours.find((h) => h.day === dayOfWeek);
      if (!hours || !hours.open || !hours.close) return false;
    }

    // Limit to 30 days in the future
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);
    if (new Date(year, month, day) > maxDate) return false;

    return true;
  };

  const monthNames = [
    "Januar", "Februar", "März", "April", "Mai", "Juni",
    "Juli", "August", "September", "Oktober", "November", "Dezember",
  ];

  const canGoPrevMonth =
    calendarMonth.year > today.getFullYear() ||
    (calendarMonth.year === today.getFullYear() && calendarMonth.month > today.getMonth());

  if (submitted) {
    return (
      <div className="pt-24 pb-20 min-h-screen flex items-center">
        <div className="max-w-lg mx-auto px-4 text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/10 flex items-center justify-center">
            <Check className="w-10 h-10 text-green-400" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-4">
            Termin gebucht!
          </h1>
          <p className="text-muted mb-6">
            Dein Termin bei{" "}
            <span className="text-white">{booking.location?.name}</span> am{" "}
            <span className="text-white">
              {booking.date.split("-").reverse().join(".")}
            </span>{" "}
            um <span className="text-white">{booking.time} Uhr</span> wurde
            bestätigt.
          </p>
          <Card>
            <CardContent className="text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Service</span>
                <span>{booking.service?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Team</span>
                <span>{booking.teamMember?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Dauer</span>
                <span>
                  {booking.service &&
                    formatDuration(booking.service.durationMinutes)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Preis</span>
                <span className="font-bold">
                  {booking.service && formatPrice(booking.service.price)}
                </span>
              </div>
            </CardContent>
          </Card>
          {booking.email && (
            <p className="text-xs text-muted mt-6">
              Du erhältst eine Bestätigung an {booking.email}.
            </p>
          )}
          <Button
            className="mt-6"
            onClick={() => {
              setStep(0);
              setBooking({
                location: null,
                service: null,
                teamMember: null,
                date: "",
                time: "",
                name: "",
                phone: "",
                email: "",
                notes: "",
              });
              setSubmitted(false);
            }}
          >
            Neuen Termin buchen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-center mb-8">
          Termin buchen
        </h1>

        {/* Progress */}
        <div className="flex items-center justify-between mb-10 overflow-x-auto">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const active = i === step;
            const done = i < step;
            return (
              <div key={i} className="flex items-center">
                <button
                  onClick={() => i < step && setStep(i)}
                  disabled={i > step}
                  className={`flex flex-col items-center gap-1 min-w-[60px] ${
                    active
                      ? "text-white"
                      : done
                      ? "text-white/60 cursor-pointer"
                      : "text-muted pointer-events-none"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      active
                        ? "bg-white text-black"
                        : done
                        ? "bg-white/20 text-white"
                        : "bg-card border border-border"
                    }`}
                  >
                    {done ? (
                      <Check className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <span className="text-[10px] sm:text-xs">{s.label}</span>
                </button>
                {i < steps.length - 1 && (
                  <div
                    className={`w-6 sm:w-12 h-px mx-1 ${
                      i < step ? "bg-white/40" : "bg-border"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step Content */}
        <div className="min-h-[400px]">
          {/* Step 0: Location */}
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="font-heading text-xl font-bold mb-4">
                Wähle deinen Standort
              </h2>
              {locations.map((location) => (
                <button
                  key={location.id}
                  onClick={() =>
                    setBooking({
                      ...booking,
                      location,
                      service: null,
                      teamMember: null,
                      date: "",
                      time: "",
                    })
                  }
                  className={`w-full text-left p-5 rounded-xl border transition-all ${
                    booking.location?.id === location.id
                      ? "border-white bg-white/5"
                      : "border-border hover:border-white/20 bg-card"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <Badge
                        variant={
                          booking.location?.id === location.id
                            ? "accent"
                            : "muted"
                        }
                        className="mb-2"
                      >
                        {location.subtitle}
                      </Badge>
                      <h3 className="font-heading text-lg font-bold">
                        {location.name}
                      </h3>
                      <p className="text-sm text-muted mt-1">
                        {location.address.street},{" "}
                        {location.address.postalCode}{" "}
                        {location.address.city}
                      </p>
                    </div>
                    {booking.location?.id === location.id && (
                      <Check className="w-5 h-5 text-white" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step 1: Service */}
          {step === 1 && booking.location && (
            <div className="space-y-6">
              <h2 className="font-heading text-xl font-bold mb-4">
                Wähle deinen Service
              </h2>
              {getServicesByLocation(booking.location.id).map((category) => (
                <div key={category.id}>
                  <h3 className="text-sm font-medium text-muted mb-2">
                    {category.name}
                  </h3>
                  <div className="space-y-2">
                    {category.services.map((service) => (
                      <button
                        key={service.id}
                        onClick={() =>
                          setBooking({ ...booking, service })
                        }
                        className={`w-full text-left p-4 rounded-xl border transition-all ${
                          booking.service?.id === service.id
                            ? "border-white bg-white/5"
                            : "border-border hover:border-white/20 bg-card"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex-1 min-w-0 pr-4">
                            <h4 className="text-sm font-medium truncate">
                              {service.name}
                            </h4>
                            <div className="flex items-center gap-2 text-xs text-muted mt-1">
                              <Clock className="w-3 h-3" />
                              {formatDuration(service.durationMinutes)}
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <span className="font-bold text-sm">
                                {formatPrice(service.price)}
                              </span>
                              {service.originalPrice && (
                                <span className="block text-xs text-muted line-through">
                                  {formatPrice(service.originalPrice)}
                                </span>
                              )}
                            </div>
                            {booking.service?.id === service.id && (
                              <Check className="w-4 h-4 text-white shrink-0" />
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Step 2: Team Member */}
          {step === 2 && booking.location && (
            <div>
              <h2 className="font-heading text-xl font-bold mb-4">
                Wähle dein Team-Mitglied
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {/* No preference option */}
                <button
                  onClick={() =>
                    setBooking({
                      ...booking,
                      teamMember: {
                        id: "any",
                        name: "Egal",
                        role: "Erstbester verfügbar",
                        locationId: booking.location!.id,
                        rating: 0,
                        reviewCount: 0,
                      },
                      date: "",
                      time: "",
                    })
                  }
                  className={`text-center p-5 rounded-xl border transition-all ${
                    booking.teamMember?.id === "any"
                      ? "border-white bg-white/5"
                      : "border-border hover:border-white/20 bg-card"
                  }`}
                >
                  <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-white/10 flex items-center justify-center">
                    <User className="w-6 h-6 text-muted" />
                  </div>
                  <h3 className="font-medium text-sm">Egal</h3>
                  <p className="text-[10px] text-muted">
                    Erstbester verfügbar
                  </p>
                </button>

                {getTeamByLocation(booking.location.id).map((member) => (
                  <button
                    key={member.id}
                    onClick={() =>
                      setBooking({
                        ...booking,
                        teamMember: member,
                        date: "",
                        time: "",
                      })
                    }
                    className={`text-center p-5 rounded-xl border transition-all ${
                      booking.teamMember?.id === member.id
                        ? "border-white bg-white/5"
                        : "border-border hover:border-white/20 bg-card"
                    }`}
                  >
                    <div className="w-14 h-14 mx-auto mb-3 rounded-full bg-white/10 flex items-center justify-center">
                      <span className="text-lg font-heading font-bold">
                        {member.name[0]}
                      </span>
                    </div>
                    <h3 className="font-medium text-sm">{member.name}</h3>
                    <p className="text-[10px] text-muted mb-1">
                      {member.role}
                    </p>
                    {member.reviewCount > 0 && (
                      <StarRating
                        rating={member.rating}
                        className="justify-center"
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Date & Time */}
          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-heading text-xl font-bold">
                Wähle Datum & Uhrzeit
              </h2>

              {/* Calendar */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={prevMonth}
                    disabled={!canGoPrevMonth}
                    className="p-2 rounded-lg hover:bg-card disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <h3 className="font-medium">
                    {monthNames[calendarMonth.month]} {calendarMonth.year}
                  </h3>
                  <button
                    onClick={nextMonth}
                    className="p-2 rounded-lg hover:bg-card"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>

                {/* Day names */}
                <div className="grid grid-cols-7 gap-1 mb-1">
                  {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => (
                    <div
                      key={d}
                      className="text-center text-xs text-muted py-1"
                    >
                      {d}
                    </div>
                  ))}
                </div>

                {/* Days grid */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Empty cells for days before first of month */}
                  {Array.from({
                    length: getFirstDayOfMonth(
                      calendarMonth.year,
                      calendarMonth.month
                    ),
                  }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}

                  {/* Day cells */}
                  {Array.from({
                    length: getDaysInMonth(
                      calendarMonth.year,
                      calendarMonth.month
                    ),
                  }).map((_, i) => {
                    const day = i + 1;
                    const dateStr = `${calendarMonth.year}-${(calendarMonth.month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
                    const selectable = isDaySelectable(
                      calendarMonth.year,
                      calendarMonth.month,
                      day
                    );
                    const isSelected = booking.date === dateStr;
                    const isToday = dateStr === todayStr;

                    return (
                      <button
                        key={day}
                        disabled={!selectable}
                        onClick={() =>
                          setBooking({ ...booking, date: dateStr, time: "" })
                        }
                        className={`aspect-square rounded-lg text-sm font-medium flex items-center justify-center transition-all ${
                          isSelected
                            ? "bg-white text-black"
                            : selectable
                            ? "hover:bg-card-hover text-foreground"
                            : "text-muted/30 cursor-not-allowed"
                        } ${isToday && !isSelected ? "ring-1 ring-white/30" : ""}`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              {booking.date && (
                <div>
                  <label className="block text-sm text-muted mb-3">
                    Verfügbare Zeiten am{" "}
                    {booking.date.split("-").reverse().join(".")}
                  </label>

                  {slotsLoading && (
                    <div className="flex items-center justify-center py-8 text-muted">
                      <Loader2 className="w-5 h-5 animate-spin mr-2" />
                      Lade verfügbare Zeiten...
                    </div>
                  )}

                  {slotsError && !slotsLoading && slots.length === 0 && (
                    <div className="flex items-center gap-2 py-4 text-muted text-sm">
                      <AlertCircle className="w-4 h-4" />
                      {slotsError}
                    </div>
                  )}

                  {!slotsLoading && slots.length > 0 && (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {slots
                        .filter((s) => s.available)
                        .map((slot) => (
                          <button
                            key={slot.startTime}
                            onClick={() =>
                              setBooking({
                                ...booking,
                                time: slot.startTime,
                              })
                            }
                            className={`py-2.5 rounded-lg text-sm font-medium transition-all ${
                              booking.time === slot.startTime
                                ? "bg-white text-black"
                                : "bg-card border border-border hover:border-white/20"
                            }`}
                          >
                            {slot.startTime}
                          </button>
                        ))}
                    </div>
                  )}

                  {!slotsLoading &&
                    slots.length > 0 &&
                    slots.filter((s) => s.available).length === 0 && (
                      <p className="text-sm text-muted py-4">
                        Keine verfügbaren Zeiten an diesem Tag. Bitte wähle
                        ein anderes Datum.
                      </p>
                    )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Contact Info */}
          {step === 4 && (
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold">
                Deine Kontaktdaten
              </h2>
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  Name *
                </label>
                <input
                  type="text"
                  value={booking.name}
                  onChange={(e) =>
                    setBooking({ ...booking, name: e.target.value })
                  }
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
                  placeholder="Dein Name"
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  Telefon *
                </label>
                <input
                  type="tel"
                  value={booking.phone}
                  onChange={(e) =>
                    setBooking({ ...booking, phone: e.target.value })
                  }
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
                  placeholder="+43 ..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  E-Mail (optional)
                </label>
                <input
                  type="email"
                  value={booking.email}
                  onChange={(e) =>
                    setBooking({ ...booking, email: e.target.value })
                  }
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
                  placeholder="deine@email.com"
                />
              </div>
              <div>
                <label className="block text-sm text-muted mb-1.5">
                  Anmerkungen (optional)
                </label>
                <textarea
                  value={booking.notes}
                  onChange={(e) =>
                    setBooking({ ...booking, notes: e.target.value })
                  }
                  rows={3}
                  className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 resize-none"
                  placeholder="Besondere Wünsche?"
                />
              </div>
            </div>
          )}

          {/* Step 5: Summary */}
          {step === 5 && (
            <div className="space-y-6">
              <h2 className="font-heading text-xl font-bold">
                Zusammenfassung
              </h2>
              <Card>
                <CardContent className="space-y-4">
                  <SummaryRow
                    label="Standort"
                    value={booking.location?.name}
                    onEdit={() => setStep(0)}
                  />
                  <SummaryRow
                    label="Service"
                    value={booking.service?.name}
                    onEdit={() => setStep(1)}
                  />
                  <SummaryRow
                    label="Team"
                    value={booking.teamMember?.name}
                    onEdit={() => setStep(2)}
                  />
                  <SummaryRow
                    label="Datum"
                    value={booking.date.split("-").reverse().join(".")}
                    onEdit={() => setStep(3)}
                  />
                  <SummaryRow
                    label="Uhrzeit"
                    value={`${booking.time} Uhr`}
                    onEdit={() => setStep(3)}
                  />
                  <SummaryRow
                    label="Dauer"
                    value={
                      booking.service
                        ? formatDuration(booking.service.durationMinutes)
                        : ""
                    }
                  />
                  <div className="border-t border-border pt-4">
                    <SummaryRow
                      label="Preis"
                      value={
                        booking.service
                          ? formatPrice(booking.service.price)
                          : ""
                      }
                      bold
                    />
                  </div>
                  <div className="border-t border-border pt-4">
                    <SummaryRow
                      label="Name"
                      value={booking.name}
                      onEdit={() => setStep(4)}
                    />
                    <SummaryRow
                      label="Telefon"
                      value={booking.phone}
                      onEdit={() => setStep(4)}
                    />
                    {booking.email && (
                      <SummaryRow label="E-Mail" value={booking.email} />
                    )}
                    {booking.notes && (
                      <SummaryRow label="Notiz" value={booking.notes} />
                    )}
                  </div>
                </CardContent>
              </Card>

              {submitError && (
                <div className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {submitError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          <Button
            variant="ghost"
            onClick={() => setStep(step - 1)}
            disabled={step === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Zurück
          </Button>
          {step < 5 ? (
            <Button
              onClick={() => setStep(step + 1)}
              disabled={!canProceed()}
            >
              Weiter
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Wird gebucht...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-2" />
                  Termin bestätigen
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

function SummaryRow({
  label,
  value,
  bold,
  onEdit,
}: {
  label: string;
  value?: string;
  bold?: boolean;
  onEdit?: () => void;
}) {
  return (
    <div className="flex justify-between text-sm py-1">
      <span className="text-muted">{label}</span>
      <div className="flex items-center gap-2">
        <span className={bold ? "font-bold text-base" : ""}>
          {value || "–"}
        </span>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-xs text-muted hover:text-white transition-colors"
          >
            Ändern
          </button>
        )}
      </div>
    </div>
  );
}
