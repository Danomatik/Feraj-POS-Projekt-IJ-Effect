package at.ijeffect.pos.entity;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.util.stream.Stream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class AppointmentStatusConverterTest {

    private final AppointmentStatusConverter converter = new AppointmentStatusConverter();

    static Stream<Arguments> mappings() {
        return Stream.of(
                Arguments.of(AppointmentStatus.CONFIRMED, "confirmed"),
                Arguments.of(AppointmentStatus.COMPLETED, "completed"),
                Arguments.of(AppointmentStatus.CANCELLED, "cancelled"),
                Arguments.of(AppointmentStatus.NO_SHOW, "no_show")
        );
    }

    @ParameterizedTest
    @MethodSource("mappings")
    void convertToDatabaseColumn_mapsEveryStatusToItsKey(AppointmentStatus status, String expected) {
        assertThat(converter.convertToDatabaseColumn(status)).isEqualTo(expected);
    }

    @ParameterizedTest
    @MethodSource("mappings")
    void convertToEntityAttribute_mapsEveryKeyBackToItsStatus(AppointmentStatus expected, String dbValue) {
        assertThat(converter.convertToEntityAttribute(dbValue)).isEqualTo(expected);
    }

    @Test
    void convertToDatabaseColumn_nullIsNullSafe() {
        assertThat(converter.convertToDatabaseColumn(null)).isNull();
    }

    @Test
    void convertToEntityAttribute_nullIsNullSafe() {
        assertThat(converter.convertToEntityAttribute(null)).isNull();
    }

    @Test
    void convertToEntityAttribute_unknownDbValueThrows() {
        assertThatThrownBy(() -> converter.convertToEntityAttribute("bogus"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("bogus");
    }
}
