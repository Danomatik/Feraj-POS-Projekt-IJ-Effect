package at.ijeffect.pos.controller;

import at.ijeffect.pos.dto.request.CancelAppointmentRequest;
import at.ijeffect.pos.dto.request.CreateAppointmentRequest;
import at.ijeffect.pos.dto.response.AppointmentResponse;
import at.ijeffect.pos.dto.response.BookingCreateResponse;
import at.ijeffect.pos.dto.response.SlotResponse;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.service.BookingService;
import at.ijeffect.pos.service.SlotService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/booking")
@Validated
public class BookingController {

    private final SlotService slotService;
    private final BookingService bookingService;

    public BookingController(SlotService slotService, BookingService bookingService) {
        this.slotService = slotService;
        this.bookingService = bookingService;
    }

    @GetMapping("/slots")
    public ResponseEntity<SlotResponse> slots(
            @RequestParam @NotBlank(message = "teamMemberId darf nicht leer sein") String teamMemberId,
            @RequestParam @NotBlank(message = "locationId darf nicht leer sein") String locationId,
            @RequestParam @NotBlank(message = "date darf nicht leer sein") String date,
            @RequestParam(defaultValue = "30") @Min(1) @Max(1440) int durationMinutes) {
        SlotResponse response = slotService.getAvailableSlots(teamMemberId, locationId, date, durationMinutes);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/create")
    public ResponseEntity<BookingCreateResponse> createBooking(
            @Valid @RequestBody CreateAppointmentRequest request) {
        Appointment appointment = bookingService.createBooking(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new BookingCreateResponse(true, AppointmentResponse.fromEntity(appointment), "Termin erfolgreich gebucht!"));
    }

    @PostMapping("/cancel")
    public ResponseEntity<?> cancelBooking(@Valid @RequestBody CancelAppointmentRequest request) {
        Optional<Appointment> result = bookingService.cancelBooking(request.appointmentId());
        if (result.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Termin nicht gefunden oder bereits storniert"));
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "Termin wurde storniert"));
    }
}
