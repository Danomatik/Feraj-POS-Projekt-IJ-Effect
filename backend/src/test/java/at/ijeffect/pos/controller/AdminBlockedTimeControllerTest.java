package at.ijeffect.pos.controller;

import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.exception.GlobalExceptionHandler;
import at.ijeffect.pos.exception.NotFoundException;
import at.ijeffect.pos.security.JwtAuthenticationFilter;
import at.ijeffect.pos.security.JwtUtil;
import at.ijeffect.pos.service.BlockedTimeService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = AdminBlockedTimeController.class,
        excludeAutoConfiguration = {
                org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration.class,
                org.springframework.boot.autoconfigure.security.servlet.SecurityFilterAutoConfiguration.class
        })
@AutoConfigureMockMvc(addFilters = false)
@Import(GlobalExceptionHandler.class)
class AdminBlockedTimeControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BlockedTimeService blockedTimeService;

    @MockitoBean
    private JwtUtil jwtUtil;

    @MockitoBean
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    private BlockedTime sample() {
        return new BlockedTime(null, "laxenburger",
                LocalDate.of(2026, 6, 1), null, null, "Feiertag", null);
    }

    @Test
    void list_returns200WithBlockedTimesInSnakeCase() throws Exception {
        given(blockedTimeService.getAll()).willReturn(List.of(sample()));

        mockMvc.perform(get("/api/admin/blocked-times"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.blockedTimes[0].location_id").value("laxenburger"))
                .andExpect(jsonPath("$.blockedTimes[0].reason").value("Feiertag"));
    }

    @Test
    void create_withValidPayload_returns200AndBlockedTime() throws Exception {
        given(blockedTimeService.create(any())).willReturn(sample());

        String payload = """
                {
                  "locationId": "laxenburger",
                  "teamMemberId": null,
                  "date": "2026-06-01",
                  "startTime": null,
                  "endTime": null,
                  "reason": "Feiertag"
                }
                """;

        mockMvc.perform(post("/api/admin/blocked-times")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.blockedTime.location_id").value("laxenburger"));
    }

    @Test
    void create_withoutLocationId_returns400WithFieldError() throws Exception {
        String payload = """
                {
                  "locationId": "",
                  "date": "2026-06-01",
                  "reason": "Feiertag"
                }
                """;

        mockMvc.perform(post("/api/admin/blocked-times")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.locationId").exists());
    }

    @Test
    void delete_returns200AndCallsService() throws Exception {
        mockMvc.perform(delete("/api/admin/blocked-times").param("id", "42"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));

        verify(blockedTimeService).delete(42L);
    }

    @Test
    void delete_forUnknownId_returns404WithProblemDetail() throws Exception {
        willThrow(new NotFoundException("Blocked time mit id=9999999 existiert nicht"))
                .given(blockedTimeService).delete(9999999L);

        mockMvc.perform(delete("/api/admin/blocked-times").param("id", "9999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Not found"))
                .andExpect(jsonPath("$.detail").value("Blocked time mit id=9999999 existiert nicht"));
    }
}
