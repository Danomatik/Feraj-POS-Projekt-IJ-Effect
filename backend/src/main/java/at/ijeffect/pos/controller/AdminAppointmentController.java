package at.ijeffect.pos.controller;

import at.ijeffect.pos.dto.request.UpdateAppointmentStatusRequest;
import at.ijeffect.pos.dto.response.AppointmentResponse;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.repository.AppointmentRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin/appointments")
@Validated
public class AdminAppointmentController {

    private final AppointmentRepository appointmentRepository;

    public AdminAppointmentController(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    @GetMapping
    public ResponseEntity<?> list(
            @RequestParam(required = false) String locationId,
            @RequestParam(required = false)
            @Pattern(regexp = "confirmed|completed|cancelled|no_show",
                    message = "status muss einer von confirmed|completed|cancelled|no_show sein")
            String status,
            @RequestParam(required = false) String date,
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to) {

        LocalDate dateVal = date != null ? LocalDate.parse(date) : null;
        LocalDate fromVal = from != null ? LocalDate.parse(from) : null;
        LocalDate toVal = to != null ? LocalDate.parse(to) : null;
        AppointmentStatus statusVal = parseStatus(status);

        var appointments = appointmentRepository.findFiltered(locationId, statusVal, dateVal, fromVal, toVal)
                .stream().map(AppointmentResponse::fromEntity).toList();
        return ResponseEntity.ok(Map.of("appointments", appointments));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAppointmentStatusRequest request) {

        Optional<Appointment> optAppointment = appointmentRepository.findById(id);
        if (optAppointment.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Termin nicht gefunden"));
        }

        AppointmentStatus newStatus = parseStatus(request.status());
        Appointment appointment = optAppointment.get();
        appointment.updateStatus(newStatus);
        appointment = appointmentRepository.save(appointment);

        return ResponseEntity.ok(Map.of("success", true, "appointment", AppointmentResponse.fromEntity(appointment)));
    }

    private static AppointmentStatus parseStatus(String value) {
        if (value == null || value.isBlank()) return null;
        return switch (value) {
            case "confirmed" -> AppointmentStatus.CONFIRMED;
            case "completed" -> AppointmentStatus.COMPLETED;
            case "cancelled" -> AppointmentStatus.CANCELLED;
            case "no_show" -> AppointmentStatus.NO_SHOW;
            default -> throw new IllegalArgumentException("Unknown status: " + value);
        };
    }
}
