package at.ijeffect.pos.entity.valueobject;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Embeddable
public record PhoneNumber(
        @NotBlank
        @Size(max = 30)
        @Pattern(regexp = "^[+0-9 /\\-()]+$")
        String value
) {}
