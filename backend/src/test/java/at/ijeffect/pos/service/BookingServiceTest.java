package at.ijeffect.pos.service;

import at.ijeffect.pos.dto.request.CreateAppointmentRequest;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import at.ijeffect.pos.exception.SlotUnavailableException;
import at.ijeffect.pos.repository.AppointmentRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BookingServiceTest {

    @Mock
    private AppointmentRepository appointmentRepository;

    @InjectMocks
    private BookingService bookingService;

    private static CreateAppointmentRequest validRequest(String email) {
        return new CreateAppointmentRequest(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                "2026-05-10", "10:00",
                "Max Mustermann", "+43 660 1234567",
                email, null
        );
    }

    private static Appointment existingAppointment(AppointmentStatus status) {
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
    void createBooking_persistsAppointmentWithComputedEndTimeAndConfirmedStatus() {
        given(appointmentRepository.save(any(Appointment.class)))
                .willAnswer(inv -> inv.getArgument(0));

        Appointment result = bookingService.createBooking(validRequest("max@example.com"));

        ArgumentCaptor<Appointment> captor = ArgumentCaptor.forClass(Appointment.class);
        verify(appointmentRepository).save(captor.capture());
        Appointment saved = captor.getValue();
        assertThat(saved.getStartTime()).isEqualTo(LocalTime.of(10, 0));
        assertThat(saved.getEndTime()).isEqualTo(LocalTime.of(10, 30));
        assertThat(saved.getStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
        assertThat(saved.getCustomerEmail().address()).isEqualTo("max@example.com");
        assertThat(result).isSameAs(saved);
    }

    @Test
    void createBooking_withBlankEmail_storesNullEmail() {
        given(appointmentRepository.save(any(Appointment.class)))
                .willAnswer(inv -> inv.getArgument(0));

        bookingService.createBooking(validRequest("  "));

        ArgumentCaptor<Appointment> captor = ArgumentCaptor.forClass(Appointment.class);
        verify(appointmentRepository).save(captor.capture());
        assertThat(captor.getValue().getCustomerEmail()).isNull();
    }

    @Test
    void createBooking_withPastDate_throwsIllegalArgument() {
        CreateAppointmentRequest pastRequest = new CreateAppointmentRequest(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                "2020-01-01", "10:00",
                "Max Mustermann", "+43 660 1234567",
                "max@example.com", null
        );

        assertThatThrownBy(() -> bookingService.createBooking(pastRequest))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Zukunft");

        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void createBooking_whenRepositoryThrowsDataIntegrityViolation_throwsSlotUnavailable() {
        willThrow(new DataIntegrityViolationException("unique violation"))
                .given(appointmentRepository).save(any(Appointment.class));

        assertThatThrownBy(() -> bookingService.createBooking(validRequest("max@example.com")))
                .isInstanceOf(SlotUnavailableException.class);
    }

    @Test
    void cancelBooking_forUnknownId_returnsEmpty() {
        given(appointmentRepository.findById(42L)).willReturn(Optional.empty());

        Optional<Appointment> result = bookingService.cancelBooking(42L);

        assertThat(result).isEmpty();
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void cancelBooking_forAlreadyCancelledAppointment_returnsEmpty() {
        given(appointmentRepository.findById(1L))
                .willReturn(Optional.of(existingAppointment(AppointmentStatus.CANCELLED)));

        Optional<Appointment> result = bookingService.cancelBooking(1L);

        assertThat(result).isEmpty();
        verify(appointmentRepository, never()).save(any());
    }

    @Test
    void cancelBooking_forConfirmedAppointment_cancelsAndSaves() {
        Appointment confirmed = existingAppointment(AppointmentStatus.CONFIRMED);
        given(appointmentRepository.findById(1L)).willReturn(Optional.of(confirmed));
        given(appointmentRepository.save(confirmed)).willReturn(confirmed);

        Optional<Appointment> result = bookingService.cancelBooking(1L);

        assertThat(result).isPresent();
        assertThat(result.get().getStatus()).isEqualTo(AppointmentStatus.CANCELLED);
        assertThat(result.get().getCancelledAt()).isNotNull();
        verify(appointmentRepository).save(confirmed);
    }
}
