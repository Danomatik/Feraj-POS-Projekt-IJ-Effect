package at.ijeffect.pos.service;

import at.ijeffect.pos.dto.request.CreateAppointmentRequest;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import at.ijeffect.pos.exception.SlotUnavailableException;
import at.ijeffect.pos.repository.AppointmentRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.Optional;

@Service
public class BookingService {

    private static final ZoneId VIENNA = ZoneId.of("Europe/Vienna");

    private final AppointmentRepository appointmentRepository;

    public BookingService(AppointmentRepository appointmentRepository) {
        this.appointmentRepository = appointmentRepository;
    }

    public Appointment createBooking(CreateAppointmentRequest request) {
        LocalDate appointmentDate = LocalDate.parse(request.date());
        if (appointmentDate.isBefore(LocalDate.now(VIENNA))) {
            throw new IllegalArgumentException("Termin muss in der Zukunft liegen");
        }

        LocalTime startTime = LocalTime.parse(request.startTime());
        LocalTime endTime = startTime.plusMinutes(request.serviceDuration());

        Email email = (request.customerEmail() != null && !request.customerEmail().isBlank())
                ? new Email(request.customerEmail())
                : null;

        Appointment appointment = new Appointment(
                request.locationId(),
                request.serviceId(),
                request.serviceName(),
                request.serviceDuration(),
                request.servicePrice(),
                request.teamMemberId(),
                request.teamMemberName(),
                new CustomerName(request.customerName()),
                new PhoneNumber(request.customerPhone()),
                email,
                request.notes(),
                appointmentDate,
                startTime,
                endTime,
                AppointmentStatus.CONFIRMED,
                null,
                null,
                null
        );

        try {
            appointment = appointmentRepository.save(appointment);
        } catch (DataIntegrityViolationException e) {
            throw new SlotUnavailableException();
        }

        return appointment;
    }

    public Optional<Appointment> cancelBooking(Long appointmentId) {
        Optional<Appointment> optAppointment = appointmentRepository.findById(appointmentId);

        if (optAppointment.isEmpty()) return Optional.empty();

        Appointment appointment = optAppointment.get();
        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) return Optional.empty();

        appointment.cancel();
        return Optional.of(appointmentRepository.save(appointment));
    }
}
