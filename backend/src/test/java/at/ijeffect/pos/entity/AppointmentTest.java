package at.ijeffect.pos.entity;

import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.assertj.core.api.Assertions.assertThat;

class AppointmentTest {

    private Appointment confirmedSample() {
        return new Appointment(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                new CustomerName("Max Mustermann"),
                new PhoneNumber("+43 660 1234567"),
                new Email("max@example.com"),
                null,
                LocalDate.of(2026, 6, 1),
                LocalTime.of(10, 0), LocalTime.of(10, 30),
                AppointmentStatus.CONFIRMED,
                null, null, null
        );
    }

    @Test
    void cancel_setsStatusToCancelledAndCancelledAt() {
        Appointment appointment = confirmedSample();

        appointment.cancel();

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(appointment.getCancelledAt()).isNotNull();
    }

    @Test
    void updateStatus_toCompleted_setsStatusAndLeavesCancelledAtNull() {
        Appointment appointment = confirmedSample();

        appointment.updateStatus(AppointmentStatus.COMPLETED);

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.COMPLETED);
        assertThat(appointment.getCancelledAt()).isNull();
    }

    @Test
    void updateStatus_toCancelled_setsStatusAndCancelledAt() {
        Appointment appointment = confirmedSample();

        appointment.updateStatus(AppointmentStatus.CANCELLED);

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(appointment.getCancelledAt()).isNotNull();
    }

    @Test
    void updateStatus_toNoShow_doesNotSetCancelledAt() {
        Appointment appointment = confirmedSample();

        appointment.updateStatus(AppointmentStatus.NO_SHOW);

        assertThat(appointment.getStatus()).isEqualTo(AppointmentStatus.NO_SHOW);
        assertThat(appointment.getCancelledAt()).isNull();
    }
}
