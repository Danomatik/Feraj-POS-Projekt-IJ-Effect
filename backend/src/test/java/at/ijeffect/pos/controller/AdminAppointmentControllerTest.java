package at.ijeffect.pos.controller;

import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import at.ijeffect.pos.exception.GlobalExceptionHandler;
import at.ijeffect.pos.repository.AppointmentRepository;
import at.ijeffect.pos.security.JwtAuthenticationFilter;
import at.ijeffect.pos.security.JwtUtil;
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
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminAppointmentController.class,
        excludeAutoConfiguration = {
                org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class,
                org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration.class
        })
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminAppointmentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private AppointmentRepository appointmentRepository;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    private Appointment sample(AppointmentStatus status) {
        return new Appointment(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                new CustomerName("Max Mustermann"),
                new PhoneNumber("+43 660 1234567"),
                new Email("max@example.com"),
                null,
                LocalDate.of(2026, 5, 10),
                LocalTime.of(10, 0), LocalTime.of(10, 30),
                status,
                null, null, null
        );
    }

    @Test
    void list_withoutFilters_returns200WithSnakeCasePayload() throws Exception {
        given(appointmentRepository.findFiltered(isNull(), isNull(), isNull(), isNull(), isNull()))
                .willReturn(List.of(sample(AppointmentStatus.CONFIRMED)));

        mockMvc.perform(get("/api/admin/appointments"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.appointments[0].customer_email").value("max@example.com"))
                .andExpect(jsonPath("$.appointments[0].team_member_id").value("tm1"))
                .andExpect(jsonPath("$.appointments[0].status").value("confirmed"));
    }

    @Test
    void updateStatus_toCompleted_returns200() throws Exception {
        Appointment existing = sample(AppointmentStatus.CONFIRMED);
        given(appointmentRepository.findById(1L)).willReturn(Optional.of(existing));
        given(appointmentRepository.save(any(Appointment.class))).willAnswer(inv -> inv.getArgument(0));

        mockMvc.perform(patch("/api/admin/appointments/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"completed\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.appointment.status").value("completed"));
    }

    @Test
    void updateStatus_forUnknownId_returns404() throws Exception {
        given(appointmentRepository.findById(999L)).willReturn(Optional.empty());

        mockMvc.perform(patch("/api/admin/appointments/999")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"completed\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Termin nicht gefunden"));
    }

    @Test
    void list_withInvalidStatusQueryParam_returns400WithPatternMessage() throws Exception {
        mockMvc.perform(get("/api/admin/appointments").param("status", "banane"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.errors").exists());
    }

    @Test
    void list_withInvalidDate_returns400() throws Exception {
        mockMvc.perform(get("/api/admin/appointments").param("date", "nichtdate"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Invalid date/time"));
    }

    @Test
    void updateStatus_withInvalidStatus_returns400WithFieldError() throws Exception {
        mockMvc.perform(patch("/api/admin/appointments/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"bogus\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation failed"))
                .andExpect(jsonPath("$.errors.status").exists());
    }
}
