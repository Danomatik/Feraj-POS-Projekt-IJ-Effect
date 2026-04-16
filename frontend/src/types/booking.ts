export interface Appointment {
  id: number;
  location_id: string;
  service_id: string;
  service_name: string;
  service_duration: number;
  service_price: number;
  team_member_id: string;
  team_member_name: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  notes?: string;
  date: string;       // YYYY-MM-DD
  start_time: string;  // HH:MM
  end_time: string;    // HH:MM
  status: "confirmed" | "cancelled" | "completed" | "no_show";
  created_at: string;
  updated_at: string;
  cancelled_at?: string;
}

export interface BlockedTime {
  id: number;
  team_member_id?: string;
  location_id: string;
  date: string;
  start_time?: string;
  end_time?: string;
  reason?: string;
}

export interface TimeSlot {
  startTime: string; // HH:MM
  endTime: string;   // HH:MM
  available: boolean;
}

export interface CreateAppointmentRequest {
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
}

export interface BookingSlotRequest {
  teamMemberId: string;
  locationId: string;
  date: string;
  durationMinutes: number;
}
