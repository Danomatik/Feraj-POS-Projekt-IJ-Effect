package at.ijeffect.pos.service;

import at.ijeffect.pos.config.LocationConfig;
import at.ijeffect.pos.config.LocationConfig.LocationInfo;
import at.ijeffect.pos.config.LocationConfig.OpeningHours;
import at.ijeffect.pos.dto.response.SlotResponse;
import at.ijeffect.pos.dto.response.TimeSlotDto;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.repository.AppointmentRepository;
import at.ijeffect.pos.repository.BlockedTimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class SlotService {

    private static final ZoneId VIENNA = ZoneId.of("Europe/Vienna");

    private final AppointmentRepository appointmentRepository;
    private final BlockedTimeRepository blockedTimeRepository;
    private final LocationConfig locationConfig;

    public SlotService(AppointmentRepository appointmentRepository,
                       BlockedTimeRepository blockedTimeRepository,
                       LocationConfig locationConfig) {
        this.appointmentRepository = appointmentRepository;
        this.blockedTimeRepository = blockedTimeRepository;
        this.locationConfig = locationConfig;
    }

    public SlotResponse getAvailableSlots(String teamMemberId, String locationId,
                                          String dateStr, int durationMinutes) {
        Optional<LocationInfo> locationOpt = locationConfig.getById(locationId);
        if (locationOpt.isEmpty()) {
            return new SlotResponse(List.of(), "Standort nicht gefunden");
        }

        LocationInfo location = locationOpt.get();
        LocalDate date = LocalDate.parse(dateStr);

        // Convert Java DayOfWeek (1=Mon..7=Sun) to JS convention (0=Sun..6=Sat)
        int dayOfWeek = date.getDayOfWeek().getValue() % 7;

        OpeningHours hours = location.openingHours().stream()
                .filter(h -> h.day() == dayOfWeek)
                .findFirst()
                .orElse(null);

        if (hours == null || hours.open() == null || hours.close() == null) {
            return new SlotResponse(List.of(), "Geschlossen an diesem Tag");
        }

        int openMinutes = timeToMinutes(hours.open());
        int closeMinutes = timeToMinutes(hours.close());

        List<Appointment> appointments = appointmentRepository
                .findByTeamMemberIdAndDateAndStatusIn(teamMemberId, date,
                        List.of(AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED));

        List<BlockedTime> blockedTimes = blockedTimeRepository
                .findForSlotCheck(teamMemberId, date, locationId);

        LocalDate today = LocalDate.now(VIENNA);
        int currentMinutes = 0;
        boolean isToday = date.equals(today);
        if (isToday) {
            LocalTime now = LocalTime.now(VIENNA);
            currentMinutes = now.getHour() * 60 + now.getMinute();
        }

        List<TimeSlotDto> slots = new ArrayList<>();

        for (int slotStart = openMinutes; slotStart + durationMinutes <= closeMinutes; slotStart += 15) {
            final int start = slotStart;
            final int end = slotStart + durationMinutes;
            String startTimeStr = minutesToTime(start);
            String endTimeStr = minutesToTime(end);

            boolean hasConflict = appointments.stream().anyMatch(apt -> {
                int aptStart = timeToMinutes(apt.getStartTime());
                int aptEnd = timeToMinutes(apt.getEndTime());
                return start < aptEnd && end > aptStart;
            });

            boolean isBlocked = blockedTimes.stream().anyMatch(bt -> {
                if (bt.getStartTime() == null || bt.getEndTime() == null) return true; // All-day block
                int btStart = timeToMinutes(bt.getStartTime());
                int btEnd = timeToMinutes(bt.getEndTime());
                return start < btEnd && end > btStart;
            });

            boolean isPast = isToday && start <= currentMinutes;

            slots.add(new TimeSlotDto(startTimeStr, endTimeStr, !hasConflict && !isBlocked && !isPast));
        }

        return new SlotResponse(slots);
    }

    private static int timeToMinutes(String time) {
        String[] parts = time.split(":");
        return Integer.parseInt(parts[0]) * 60 + Integer.parseInt(parts[1]);
    }

    private static int timeToMinutes(LocalTime time) {
        return time.getHour() * 60 + time.getMinute();
    }

    private static String minutesToTime(int minutes) {
        int h = minutes / 60;
        int m = minutes % 60;
        return String.format("%02d:%02d", h, m);
    }
}
