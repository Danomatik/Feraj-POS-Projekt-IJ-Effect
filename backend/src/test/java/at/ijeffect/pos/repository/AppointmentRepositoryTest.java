package at.ijeffect.pos.repository;

import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.hibernate.exception.ConstraintViolationException;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@DataJpaTest
@AutoConfigureTestDatabase
class AppointmentRepositoryTest {

    @Autowired
    private TestEntityManager em;

    @Autowired
    private AppointmentRepository repository;

    private Appointment sample(String teamMemberId, LocalDate date, LocalTime start, AppointmentStatus status) {
        return new Appointment(
                "laxenburger",
                "haircut",
                "Haarschnitt",
                30,
                3500,
                teamMemberId,
                "Jane Doe",
                new CustomerName("Max Mustermann"),
                new PhoneNumber("+43 660 1234567"),
                new Email("max@example.com"),
                null,
                date,
                start,
                start.plusMinutes(30),
                status,
                null, null, null
        );
    }

    @Test
    void persistAndLoad_roundTripsRichTypes() {
        Appointment persisted = em.persistFlushFind(sample("tm1", LocalDate.of(2026, 5, 1), LocalTime.of(10, 0), AppointmentStatus.CONFIRMED));

        assertThat(persisted.getId()).isNotNull();
        assertThat(persisted.getCustomerName().value()).isEqualTo("Max Mustermann");
        assertThat(persisted.getCustomerPhone().value()).isEqualTo("+43 660 1234567");
        assertThat(persisted.getCustomerEmail().address()).isEqualTo("max@example.com");
        assertThat(persisted.getStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
    }

    @Test
    void statusIsStoredAsLowercaseStringInDatabase() {
        Appointment persisted = em.persistFlushFind(sample("tm2", LocalDate.of(2026, 5, 2), LocalTime.of(9, 0), AppointmentStatus.CANCELLED));

        Object dbStatus = em.getEntityManager()
                .createNativeQuery("SELECT status FROM appointments WHERE id = :id")
                .setParameter("id", persisted.getId())
                .getSingleResult();

        assertThat(dbStatus).isEqualTo("cancelled");
    }

    @Test
    void uniqueConstraint_blocksDoubleBooking() {
        LocalDate date = LocalDate.of(2026, 5, 3);
        LocalTime start = LocalTime.of(11, 0);
        em.persistAndFlush(sample("tm3", date, start, AppointmentStatus.CONFIRMED));

        assertThatThrownBy(() ->
                em.persistAndFlush(sample("tm3", date, start, AppointmentStatus.CONFIRMED))
        ).isInstanceOfAny(
                ConstraintViolationException.class,
                jakarta.persistence.PersistenceException.class,
                org.springframework.dao.DataIntegrityViolationException.class);
    }

    @Test
    void findByTeamMemberIdAndDateAndStatusIn_returnsMatchingAppointments() {
        LocalDate date = LocalDate.of(2026, 5, 4);
        em.persistAndFlush(sample("tmX", date, LocalTime.of(9, 0), AppointmentStatus.CONFIRMED));
        em.persistAndFlush(sample("tmX", date, LocalTime.of(10, 0), AppointmentStatus.CANCELLED));

        List<Appointment> result = repository.findByTeamMemberIdAndDateAndStatusIn(
                "tmX", date, List.of(AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED));

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getStatus()).isEqualTo(AppointmentStatus.CONFIRMED);
    }
}
