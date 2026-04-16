package at.ijeffect.pos.entity.valueobject;

import jakarta.persistence.Embeddable;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Embeddable
public record Email(
        @NotBlank
        @jakarta.validation.constraints.Email
        @Size(max = 255)
        String address
) {}
