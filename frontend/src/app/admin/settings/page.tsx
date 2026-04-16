"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { locations } from "@/data/locations";
import { teamMembers } from "@/data/team";
import { BlockedTime } from "@/types/booking";
import { Loader2, Plus, Trash2, Calendar, Clock } from "lucide-react";
import { api } from "@/lib/api";

export default function AdminSettingsPage() {
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);

  // New blocked time form
  const [showForm, setShowForm] = useState(false);
  const [formLocation, setFormLocation] = useState(locations[0].id);
  const [formTeamMember, setFormTeamMember] = useState("");
  const [formDate, setFormDate] = useState("");
  const [formStartTime, setFormStartTime] = useState("");
  const [formEndTime, setFormEndTime] = useState("");
  const [formReason, setFormReason] = useState("");
  const [formAllDay, setFormAllDay] = useState(true);

  const fetchBlockedTimes = async () => {
    setLoading(true);
    try {
      const { data } = await api.admin.getBlockedTimes();
      setBlockedTimes(data.blockedTimes || []);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlockedTimes();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { response: res } = await api.admin.createBlockedTime({
          locationId: formLocation,
          teamMemberId: formTeamMember || undefined,
          date: formDate,
          startTime: formAllDay ? undefined : formStartTime,
          endTime: formAllDay ? undefined : formEndTime,
          reason: formReason || undefined,
      });

      if (res.ok) {
        setShowForm(false);
        setFormDate("");
        setFormStartTime("");
        setFormEndTime("");
        setFormReason("");
        setFormTeamMember("");
        setFormAllDay(true);
        await fetchBlockedTimes();
      }
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      const { response: res } = await api.admin.deleteBlockedTime(id);
      if (res.ok) {
        await fetchBlockedTimes();
      }
    } catch {
      // silently fail
    } finally {
      setDeleting(null);
    }
  };

  const getLocationName = (id: string) =>
    locations.find((l) => l.id === id)?.name || id;
  const getTeamMemberName = (id?: string) => {
    if (!id) return "Alle";
    return teamMembers.find((m) => m.id === id)?.name || id;
  };

  const filteredTeam = teamMembers.filter(
    (m) => m.locationId === formLocation
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-2xl font-bold">Gesperrte Zeiten</h1>
        <Button onClick={() => setShowForm(!showForm)} size="sm">
          <Plus className="w-4 h-4 mr-1" />
          Neue Sperre
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="mb-6">
          <CardContent>
            <h2 className="font-medium text-sm mb-4">
              Neue gesperrte Zeit erstellen
            </h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-muted mb-1">
                    Standort
                  </label>
                  <select
                    value={formLocation}
                    onChange={(e) => {
                      setFormLocation(e.target.value);
                      setFormTeamMember("");
                    }}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                  >
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-muted mb-1">
                    Team-Mitglied
                  </label>
                  <select
                    value={formTeamMember}
                    onChange={(e) => setFormTeamMember(e.target.value)}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">Alle (ganzer Standort)</option>
                    {filteredTeam.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-muted mb-1">
                    Datum *
                  </label>
                  <input
                    type="date"
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                    required
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-muted mb-1">
                    Grund (optional)
                  </label>
                  <input
                    type="text"
                    value={formReason}
                    onChange={(e) => setFormReason(e.target.value)}
                    placeholder="z.B. Feiertag, Urlaub"
                    className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formAllDay}
                    onChange={(e) => setFormAllDay(e.target.checked)}
                    className="rounded"
                  />
                  Ganzer Tag
                </label>
              </div>

              {!formAllDay && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-muted mb-1">
                      Von
                    </label>
                    <input
                      type="time"
                      value={formStartTime}
                      onChange={(e) => setFormStartTime(e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1">
                      Bis
                    </label>
                    <input
                      type="time"
                      value={formEndTime}
                      onChange={(e) => setFormEndTime(e.target.value)}
                      className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Speichern"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowForm(false)}
                >
                  Abbrechen
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center py-12 text-muted">
          <Loader2 className="w-5 h-5 animate-spin mr-2" />
          Lade...
        </div>
      ) : blockedTimes.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted">
              Keine gesperrten Zeiten vorhanden.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {blockedTimes.map((bt) => (
            <Card key={bt.id}>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
                      {bt.start_time ? (
                        <Clock className="w-4 h-4 text-muted" />
                      ) : (
                        <Calendar className="w-4 h-4 text-muted" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-medium">
                          {bt.date.split("-").reverse().join(".")}
                        </span>
                        {bt.start_time && bt.end_time ? (
                          <span className="text-muted">
                            {bt.start_time} - {bt.end_time}
                          </span>
                        ) : (
                          <span className="text-muted">Ganzer Tag</span>
                        )}
                      </div>
                      <div className="flex gap-2 text-xs text-muted mt-0.5">
                        <span>{getLocationName(bt.location_id)}</span>
                        <span>•</span>
                        <span>{getTeamMemberName(bt.team_member_id)}</span>
                        {bt.reason && (
                          <>
                            <span>•</span>
                            <span>{bt.reason}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(bt.id)}
                    disabled={deleting === bt.id}
                    className="p-2 text-muted hover:text-red-400 transition-colors"
                  >
                    {deleting === bt.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
