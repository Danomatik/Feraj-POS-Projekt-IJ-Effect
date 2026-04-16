package at.ijeffect.pos.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateAppointmentRequest(
        @NotBlank @Size(max = 50) String locationId,
        @NotBlank @Size(max = 50) String serviceId,
        @NotBlank @Size(max = 100) String serviceName,
        @NotNull @Min(1) @Max(1440) Integer serviceDuration,
        @NotNull @Min(0) @Max(1_000_000) Integer servicePrice,
        @NotBlank @Size(max = 50) String teamMemberId,
        @NotBlank @Size(max = 100) String teamMemberName,
        @NotBlank @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String date,
        @NotBlank @Pattern(regexp = "\\d{2}:\\d{2}") String startTime,
        @NotBlank
        @Size(max = 100)
        @Pattern(regexp = "^[a-zA-ZäöüÄÖÜß .\\-]+$")
        String customerName,
        @NotBlank
        @Size(max = 30)
        @Pattern(regexp = "^[+0-9 /\\-()]+$")
        String customerPhone,
        @Email @Size(max = 255) String customerEmail,
        @Size(max = 2000) String notes
) {}
