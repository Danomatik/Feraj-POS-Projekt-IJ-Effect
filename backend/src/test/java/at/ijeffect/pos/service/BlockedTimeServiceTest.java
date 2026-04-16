package at.ijeffect.pos.service;

import at.ijeffect.pos.dto.request.CreateBlockedTimeRequest;
import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.exception.NotFoundException;
import at.ijeffect.pos.repository.BlockedTimeRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class BlockedTimeServiceTest {

    @Mock
    private BlockedTimeRepository repository;

    @InjectMocks
    private BlockedTimeService service;

    @Test
    void getAll_delegatesToFindAllByOrderByDateAsc() {
        List<BlockedTime> expected = List.of();
        given(repository.findAllByOrderByDateAsc()).willReturn(expected);

        List<BlockedTime> result = service.getAll();

        assertThat(result).isSameAs(expected);
    }

    @Test
    void create_withNullTimes_storesEntityWithNullStartAndEnd() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", null, "2026-06-01", null, null, "Feiertag");
        given(repository.save(any(BlockedTime.class))).willAnswer(inv -> inv.getArgument(0));

        service.create(request);

        ArgumentCaptor<BlockedTime> captor = ArgumentCaptor.forClass(BlockedTime.class);
        verify(repository).save(captor.capture());
        BlockedTime saved = captor.getValue();
        assertThat(saved.getStartTime()).isNull();
        assertThat(saved.getEndTime()).isNull();
        assertThat(saved.getDate()).isEqualTo(LocalDate.of(2026, 6, 1));
        assertThat(saved.getLocationId()).isEqualTo("laxenburger");
        assertThat(saved.getReason()).isEqualTo("Feiertag");
    }

    @Test
    void create_withTimes_parsesThemIntoLocalTime() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", "tm1", "2026-06-01", "10:00", "12:00", "Pause");
        given(repository.save(any(BlockedTime.class))).willAnswer(inv -> inv.getArgument(0));

        service.create(request);

        ArgumentCaptor<BlockedTime> captor = ArgumentCaptor.forClass(BlockedTime.class);
        verify(repository).save(captor.capture());
        BlockedTime saved = captor.getValue();
        assertThat(saved.getStartTime()).isEqualTo(LocalTime.of(10, 0));
        assertThat(saved.getEndTime()).isEqualTo(LocalTime.of(12, 0));
        assertThat(saved.getTeamMemberId()).isEqualTo("tm1");
    }

    @Test
    void delete_delegatesToRepository() {
        given(repository.existsById(42L)).willReturn(true);

        service.delete(42L);

        verify(repository).deleteById(42L);
    }

    @Test
    void delete_forUnknownId_throwsNotFoundException() {
        given(repository.existsById(9999L)).willReturn(false);

        assertThatThrownBy(() -> service.delete(9999L))
                .isInstanceOf(NotFoundException.class)
                .hasMessageContaining("9999");

        verify(repository, never()).deleteById(any());
    }

    @Test
    void create_withStartTimeButNoEndTime_throwsIllegalArgument() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", null, "2026-06-01", "10:00", null, "Pause");

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("startTime und endTime");

        verify(repository, never()).save(any());
    }

    @Test
    void create_withEndTimeButNoStartTime_throwsIllegalArgument() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", null, "2026-06-01", null, "12:00", "Pause");

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("startTime und endTime");

        verify(repository, never()).save(any());
    }

    @Test
    void create_withEndBeforeStart_throwsIllegalArgument() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", null, "2026-06-01", "12:00", "10:00", "Pause");

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("startTime muss vor endTime");

        verify(repository, never()).save(any());
    }

    @Test
    void create_withEqualStartAndEnd_throwsIllegalArgument() {
        CreateBlockedTimeRequest request = new CreateBlockedTimeRequest(
                "laxenburger", null, "2026-06-01", "10:00", "10:00", "Pause");

        assertThatThrownBy(() -> service.create(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("startTime muss vor endTime");

        verify(repository, never()).save(any());
    }
}
