package at.ijeffect.pos.repository;

import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByTeamMemberIdAndDateAndStatusIn(
            String teamMemberId, LocalDate date, List<AppointmentStatus> statuses);

    @Query("SELECT a FROM Appointment a WHERE " +
           "(:locationId IS NULL OR a.locationId = :locationId) AND " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:date IS NULL OR a.date = :date) AND " +
           "(:dateFrom IS NULL OR a.date >= :dateFrom) AND " +
           "(:dateTo IS NULL OR a.date <= :dateTo) " +
           "ORDER BY a.date DESC, a.startTime ASC")
    List<Appointment> findFiltered(
            @Param("locationId") String locationId,
            @Param("status") AppointmentStatus status,
            @Param("date") LocalDate date,
            @Param("dateFrom") LocalDate dateFrom,
            @Param("dateTo") LocalDate dateTo);
}
