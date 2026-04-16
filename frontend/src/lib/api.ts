import { Appointment, BlockedTime, TimeSlot } from "@/types/booking";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

async function request<T>(path: string, options?: RequestInit): Promise<{ data: T; response: Response }> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  const data = await res.json();
  return { data, response: res };
}

export const api = {
  booking: {
    getSlots: (params: URLSearchParams) =>
      request<{ slots: TimeSlot[]; message?: string }>(`/api/booking/slots?${params}`),
    create: (body: {
      locationId: string;
      serviceId: string;
      serviceName: string;
      serviceDuration: number;
      servicePrice: number;
      teamMemberId: string;
      teamMemberName: string;
      date: string;
      startTime: string;
      customerName: string;
      customerPhone: string;
      customerEmail?: string;
      notes?: string;
    }) =>
      request<{ success: boolean; appointment: Appointment; message: string }>("/api/booking/create", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    cancel: (appointmentId: number) =>
      request<{ success: boolean; message: string }>("/api/booking/cancel", {
        method: "POST",
        body: JSON.stringify({ appointmentId }),
      }),
  },
  admin: {
    login: (email: string, password: string) =>
      request<{ success: boolean }>("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    logout: () =>
      request<{ success: boolean }>("/api/admin/logout", { method: "POST" }),
    me: () =>
      request<{ authenticated: boolean; email?: string }>("/api/admin/me"),
    getAppointments: (params: URLSearchParams) =>
      request<{ appointments: Appointment[] }>(`/api/admin/appointments?${params}`),
    updateAppointment: (id: number, body: { status: string }) =>
      request<{ success: boolean; appointment: Appointment }>(`/api/admin/appointments/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    getBlockedTimes: () =>
      request<{ blockedTimes: BlockedTime[] }>("/api/admin/blocked-times"),
    createBlockedTime: (body: {
      locationId: string;
      teamMemberId?: string;
      date: string;
      startTime?: string;
      endTime?: string;
      reason?: string;
    }) =>
      request<{ success: boolean; blockedTime: BlockedTime }>("/api/admin/blocked-times", {
        method: "POST",
        body: JSON.stringify(body),
      }),
    deleteBlockedTime: (id: number) =>
      request<{ success: boolean }>(`/api/admin/blocked-times?id=${id}`, {
        method: "DELETE",
      }),
  },
};
