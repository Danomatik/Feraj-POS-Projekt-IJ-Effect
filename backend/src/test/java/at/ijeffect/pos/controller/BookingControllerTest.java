package at.ijeffect.pos.controller;

import at.ijeffect.pos.dto.response.SlotResponse;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import at.ijeffect.pos.exception.GlobalExceptionHandler;
import at.ijeffect.pos.exception.SlotUnavailableException;
import at.ijeffect.pos.security.JwtAuthenticationFilter;
import at.ijeffect.pos.security.JwtUtil;
import at.ijeffect.pos.service.BookingService;
import at.ijeffect.pos.service.SlotService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = BookingController.class,
        excludeAutoConfiguration = {
                org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class,
                org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration.class
        })
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class BookingControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BookingService bookingService;

    @MockitoBean
    private SlotService slotService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    private static final String VALID_PAYLOAD = """
            {
              "locationId": "laxenburger",
              "serviceId": "haircut",
              "serviceName": "Haarschnitt",
              "serviceDuration": 30,
              "servicePrice": 3500,
              "teamMemberId": "tm1",
              "teamMemberName": "Jane Doe",
              "date": "2026-05-10",
              "startTime": "10:00",
              "customerName": "Max Mustermann",
              "customerPhone": "+43 660 1234567",
              "customerEmail": "max@example.com",
              "notes": null
            }
            """;

    private Appointment stubAppointment() {
        return new Appointment(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                new CustomerName("Max Mustermann"),
                new PhoneNumber("+43 660 1234567"),
                new Email("max@example.com"),
                null,
                LocalDate.of(2026, 5, 10),
                LocalTime.of(10, 0), LocalTime.of(10, 30),
                AppointmentStatus.CONFIRMED,
                null, null, null
        );
    }

    @Test
    void validPayload_returns201AndAppointment() throws Exception {
        given(bookingService.createBooking(any())).willReturn(stubAppointment());

        mockMvc.perform(post("/api/booking/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_PAYLOAD))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.appointment.customer_email").value("max@example.com"))
                .andExpect(jsonPath("$.appointment.status").value("confirmed"));
    }

    @Test
    void invalidEmail_returns400WithProblemDetailFieldError() throws Exception {
        String badPayload = VALID_PAYLOAD.replace("max@example.com", "kein-at-zeichen");

        mockMvc.perform(post("/api/booking/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.errors.customerEmail").exists());
    }

    @Test
    void missingRequiredField_returns400WithFieldError() throws Exception {
        String badPayload = VALID_PAYLOAD.replace("\"Max Mustermann\"", "\"\"");

        mockMvc.perform(post("/api/booking/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(badPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.customerName").exists());
    }

    @Test
    void slotUnavailable_returns409WithProblemDetail() throws Exception {
        willThrow(new SlotUnavailableException()).given(bookingService).createBooking(any());

        mockMvc.perform(post("/api/booking/create")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_PAYLOAD))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Slot unavailable"))
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void slots_withValidParams_returns200() throws Exception {
        given(slotService.getAvailableSlots(anyString(), anyString(), anyString(), anyInt()))
                .willReturn(new SlotResponse(List.of()));

        mockMvc.perform(get("/api/booking/slots")
                        .param("teamMemberId", "tm1")
                        .param("locationId", "laxenburger")
                        .param("date", "2026-05-10"))
                .andExpect(status().isOk());
    }

    @Test
    void slots_withBlankTeamMemberId_returns400WithValidationError() throws Exception {
        mockMvc.perform(get("/api/booking/slots")
                        .param("teamMemberId", "")
                        .param("locationId", "laxenburger")
                        .param("date", "2026-05-10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.errors['slots.teamMemberId']")
                        .value("teamMemberId darf nicht leer sein"));
    }

    @Test
    void slots_missingLocationId_returns400WithMissingParameterError() throws Exception {
        mockMvc.perform(get("/api/booking/slots")
                        .param("teamMemberId", "tm1")
                        .param("date", "2026-05-10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Missing parameter"))
                .andExpect(jsonPath("$.parameter").value("locationId"));
    }

    @Test
    void slots_withNegativeDuration_returns400() throws Exception {
        mockMvc.perform(get("/api/booking/slots")
                        .param("teamMemberId", "tm1")
                        .param("locationId", "laxenburger")
                        .param("date", "2026-05-10")
                        .param("durationMinutes", "-5"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation failed"));
    }
}
