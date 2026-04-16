"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { locations } from "@/data/locations";
import { formatPrice } from "@/lib/utils";
import { Appointment } from "@/types/booking";
import {
  Loader2,
  Search,
  XCircle,
  CheckCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { api } from "@/lib/api";

const statusLabels: Record<string, string> = {
  confirmed: "Bestätigt",
  cancelled: "Storniert",
  completed: "Abgeschlossen",
  no_show: "Nicht erschienen",
};

const statusColors: Record<string, string> = {
  confirmed: "bg-green-500/10 text-green-400 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  completed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  no_show: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
};

const statusIcons: Record<string, React.ReactNode> = {
  confirmed: <CheckCircle className="w-3.5 h-3.5" />,
  cancelled: <XCircle className="w-3.5 h-3.5" />,
  completed: <Clock className="w-3.5 h-3.5" />,
  no_show: <AlertTriangle className="w-3.5 h-3.5" />,
};

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  // Filters
  const [filterLocation, setFilterLocation] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filterLocation) params.set("locationId", filterLocation);
      if (filterStatus) params.set("status", filterStatus);
      if (filterDate) params.set("date", filterDate);

      const { data } = await api.admin.getAppointments(params);
      setAppointments(data.appointments || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterLocation, filterStatus, filterDate]);

  const handleStatusChange = async (id: number, status: string) => {
    setActionLoading(id);
    try {
      const { response: res } = await api.admin.updateAppointment(id, { status });

      if (res.ok) {
        await fetchAppointments();
      }
    } catch {
      // silently fail
    } finally {
      setActionLoading(null);
    }
  };

  const filtered = appointments.filter((a) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      a.customer_name.toLowerCase().includes(term) ||
      a.customer_phone.includes(term) ||
      a.service_name.toLowerCase().includes(term) ||
      a.team_member_name.toLowerCase().includes(term)
    );
  });

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold mb-6">Termine</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            type="text"
            placeholder="Suchen..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-card border border-border rounded-lg pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
          />
        </div>

        <select
          value={filterLocation}
          onChange={(e) => setFilterLocation(e.target.value)}
          className="bg-card border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          <option value="">Alle Standorte</option>
          {locations.map((l) => (
            <option key={l.id} value={l.id}>
              {l.name}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-card border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
        >
          <option value="">Alle Status</option>
          <option value="confirmed">Bestätigt</option>
          <option value="cancelled">Storniert</option>
          <option value="completed">Abgeschlossen</option>
          <option value="no_show">Nicht erschienen</option>
        </select>

        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="bg-card border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-white/20"
        />
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Lade Termine...
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted">Keine Termine gefunden.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((appointment) => (
            <Card key={appointment.id}>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-sm truncate">
                        {appointment.customer_name}
                      </h3>
                      <div
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          statusColors[appointment.status]
                        }`}
                      >
                        {statusIcons[appointment.status]}
                        {statusLabels[appointment.status]}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                      <span>
                        {appointment.date.split("-").reverse().join(".")} •{" "}
                        {appointment.start_time} - {appointment.end_time}
                      </span>
                      <span>{appointment.service_name}</span>
                      <span>{appointment.team_member_name}</span>
                      <span>{formatPrice(appointment.service_price)}</span>
                    </div>

                    <div className="flex gap-x-4 text-xs text-muted mt-1">
                      <span>{appointment.customer_phone}</span>
                      {appointment.customer_email && (
                        <span>{appointment.customer_email}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {appointment.status === "confirmed" && (
                    <div className="flex gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleStatusChange(appointment.id, "completed")
                        }
                        disabled={actionLoading === appointment.id}
                      >
                        {actionLoading === appointment.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        )}
                        Erledigt
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleStatusChange(appointment.id, "no_show")
                        }
                        disabled={actionLoading === appointment.id}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                        No-Show
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          handleStatusChange(appointment.id, "cancelled")
                        }
                        disabled={actionLoading === appointment.id}
                      >
                        <XCircle className="w-3.5 h-3.5 mr-1" />
                        Stornieren
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-xs text-muted mt-4">
        {filtered.length} Termin{filtered.length !== 1 ? "e" : ""} gefunden
      </p>
    </div>
  );
}
