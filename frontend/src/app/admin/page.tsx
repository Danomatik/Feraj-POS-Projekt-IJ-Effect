"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays, Users, Clock, XCircle } from "lucide-react";
import { api } from "@/lib/api";

interface Stats {
  todayCount: number;
  weekCount: number;
  confirmedCount: number;
  cancelledCount: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats>({
    todayCount: 0,
    weekCount: 0,
    confirmedCount: 0,
    cancelledCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const today = new Date().toISOString().split("T")[0];
        const weekEnd = new Date();
        weekEnd.setDate(weekEnd.getDate() + 7);
        const weekEndStr = weekEnd.toISOString().split("T")[0];

        // Fetch today's appointments
        const [todayResult, weekResult] = await Promise.all([
          api.admin.getAppointments(new URLSearchParams({ date: today })),
          api.admin.getAppointments(new URLSearchParams({ from: today, to: weekEndStr })),
        ]);

        const todayData = todayResult.data;
        const weekData = weekResult.data;

        const todayAppts = todayData.appointments || [];
        const weekAppts = weekData.appointments || [];

        setStats({
          todayCount: todayAppts.filter(
            (a: { status: string }) => a.status === "confirmed"
          ).length,
          weekCount: weekAppts.filter(
            (a: { status: string }) => a.status === "confirmed"
          ).length,
          confirmedCount: weekAppts.filter(
            (a: { status: string }) => a.status === "confirmed"
          ).length,
          cancelledCount: weekAppts.filter(
            (a: { status: string }) => a.status === "cancelled"
          ).length,
        });
      } catch {
        // silently fail
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Termine heute",
      value: stats.todayCount,
      icon: CalendarDays,
      color: "text-blue-400",
    },
    {
      label: "Termine diese Woche",
      value: stats.weekCount,
      icon: Clock,
      color: "text-green-400",
    },
    {
      label: "Bestätigte Termine",
      value: stats.confirmedCount,
      icon: Users,
      color: "text-white",
    },
    {
      label: "Stornierungen",
      value: stats.cancelledCount,
      icon: XCircle,
      color: "text-red-400",
    },
  ];

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label}>
              <CardContent className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center ${stat.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm text-muted">{stat.label}</p>
                  <p className="text-2xl font-bold">
                    {loading ? "–" : stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardContent>
          <h2 className="font-heading text-lg font-bold mb-2">
            Willkommen im Admin-Bereich
          </h2>
          <p className="text-sm text-muted">
            Hier kannst du Termine verwalten, stornieren und gesperrte Zeiten
            einrichten. Nutze die Navigation links, um zwischen den Bereichen
            zu wechseln.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
