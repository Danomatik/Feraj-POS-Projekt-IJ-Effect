package at.ijeffect.pos.repository;

import at.ijeffect.pos.entity.BlockedTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface BlockedTimeRepository extends JpaRepository<BlockedTime, Long> {

    @Query("SELECT bt FROM BlockedTime bt WHERE bt.date = :date " +
           "AND (bt.teamMemberId = :teamMemberId OR bt.teamMemberId IS NULL) " +
           "AND bt.locationId = :locationId")
    List<BlockedTime> findForSlotCheck(
            @Param("teamMemberId") String teamMemberId,
            @Param("date") LocalDate date,
            @Param("locationId") String locationId);

    List<BlockedTime> findAllByOrderByDateAsc();
}
