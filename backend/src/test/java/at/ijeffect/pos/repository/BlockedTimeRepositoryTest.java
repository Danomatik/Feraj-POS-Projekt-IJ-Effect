package at.ijeffect.pos.repository;

import at.ijeffect.pos.entity.BlockedTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@AutoConfigureTestDatabase
class BlockedTimeRepositoryTest {

    @Autowired
    private TestEntityManager em;

    @Autowired
    private BlockedTimeRepository repository;

    private BlockedTime sample(String teamMemberId, String locationId, LocalDate date,
                                LocalTime start, LocalTime end, String reason) {
        return new BlockedTime(teamMemberId, locationId, date, start, end, reason, null);
    }

    @Test
    void findForSlotCheck_returnsTeamMemberSpecificBlocks() {
        LocalDate date = LocalDate.of(2026, 6, 1);
        em.persistAndFlush(sample("tm1", "laxenburger", date, LocalTime.of(9, 0), LocalTime.of(11, 0), "Pause"));

        List<BlockedTime> result = repository.findForSlotCheck("tm1", date, "laxenburger");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getReason()).isEqualTo("Pause");
    }

    @Test
    void findForSlotCheck_includesGlobalBlocksWithNullTeamMember() {
        LocalDate date = LocalDate.of(2026, 6, 2);
        em.persistAndFlush(sample(null, "laxenburger", date, null, null, "Feiertag"));

        List<BlockedTime> result = repository.findForSlotCheck("tm1", date, "laxenburger");

        assertThat(result).hasSize(1);
        assertThat(result.get(0).getTeamMemberId()).isNull();
        assertThat(result.get(0).getReason()).isEqualTo("Feiertag");
    }

    @Test
    void findForSlotCheck_filtersByLocationId() {
        LocalDate date = LocalDate.of(2026, 6, 3);
        em.persistAndFlush(sample(null, "glockengasse", date, null, null, "Nur Glockengasse"));

        List<BlockedTime> result = repository.findForSlotCheck("tm1", date, "laxenburger");

        assertThat(result).isEmpty();
    }

    @Test
    void findAllByOrderByDateAsc_sortsAscending() {
        em.persistAndFlush(sample(null, "laxenburger", LocalDate.of(2026, 7, 10), null, null, "späterer Block"));
        em.persistAndFlush(sample(null, "laxenburger", LocalDate.of(2026, 7, 1), null, null, "früherer Block"));

        List<BlockedTime> result = repository.findAllByOrderByDateAsc();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).getDate()).isEqualTo(LocalDate.of(2026, 7, 1));
        assertThat(result.get(1).getDate()).isEqualTo(LocalDate.of(2026, 7, 10));
    }
}
