package at.ijeffect.pos.entity.valueobject;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

@Embeddable
public record CustomerName(
        @NotBlank
        @Size(max = 100)
        @Pattern(regexp = "^[a-zA-ZäöüÄÖÜß .\\-]+$")
        String value
) {}
