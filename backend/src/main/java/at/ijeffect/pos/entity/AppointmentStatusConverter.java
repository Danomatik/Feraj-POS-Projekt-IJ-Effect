package at.ijeffect.pos.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class AppointmentStatusConverter implements AttributeConverter<AppointmentStatus, String> {

    @Override
    public String convertToDatabaseColumn(AppointmentStatus status) {
        return switch (status) {
            case CONFIRMED -> "confirmed";
            case COMPLETED -> "completed";
            case CANCELLED -> "cancelled";
            case NO_SHOW -> "no_show";
            case null -> null;
        };
    }

    @Override
    public AppointmentStatus convertToEntityAttribute(String dbValue) {
        return switch (dbValue) {
            case "confirmed" -> AppointmentStatus.CONFIRMED;
            case "completed" -> AppointmentStatus.COMPLETED;
            case "cancelled" -> AppointmentStatus.CANCELLED;
            case "no_show" -> AppointmentStatus.NO_SHOW;
            case null -> null;
            default -> throw new IllegalArgumentException("Unknown AppointmentStatus: " + dbValue);
        };
    }
}
