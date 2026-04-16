package at.ijeffect.pos.service;

import at.ijeffect.pos.config.LocationConfig;
import at.ijeffect.pos.dto.response.SlotResponse;
import at.ijeffect.pos.dto.response.TimeSlotDto;
import at.ijeffect.pos.entity.Appointment;
import at.ijeffect.pos.entity.AppointmentStatus;
import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import at.ijeffect.pos.repository.AppointmentRepository;
import at.ijeffect.pos.repository.BlockedTimeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.BDDMockito.given;

@ExtendWith(MockitoExtension.class)
class SlotServiceTest {

    private static final ZoneId VIENNA = ZoneId.of("Europe/Vienna");

    @Mock
    private AppointmentRepository appointmentRepository;

    @Mock
    private BlockedTimeRepository blockedTimeRepository;

    private SlotService slotService;

    private final LocalDate nextMonday = LocalDate.now(VIENNA)
            .plusYears(1).with(TemporalAdjusters.next(DayOfWeek.MONDAY));
    private final LocalDate nextSunday = LocalDate.now(VIENNA)
            .plusYears(1).with(TemporalAdjusters.next(DayOfWeek.SUNDAY));

    @BeforeEach
    void setUp() {
        slotService = new SlotService(appointmentRepository, blockedTimeRepository, new LocationConfig());
    }

    @Test
    void getAvailableSlots_unknownLocation_returnsEmptyWithMessage() {
        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "unknown", nextMonday.toString(), 30);

        assertThat(response.slots()).isEmpty();
        assertThat(response.message()).isEqualTo("Standort nicht gefunden");
    }

    @Test
    void getAvailableSlots_onSunday_returnsEmptyWithClosedMessage() {
        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "laxenburger", nextSunday.toString(), 30);

        assertThat(response.slots()).isEmpty();
        assertThat(response.message()).isEqualTo("Geschlossen an diesem Tag");
    }

    @Test
    void getAvailableSlots_onWeekday_generatesAllSlotsAsAvailable() {
        given(appointmentRepository.findByTeamMemberIdAndDateAndStatusIn(any(), any(), anyList()))
                .willReturn(List.of());
        given(blockedTimeRepository.findForSlotCheck(any(), any(), any()))
                .willReturn(List.of());

        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "laxenburger", nextMonday.toString(), 30);

        // 10:00–20:00, 15-min grid, 30-min duration → 39 Slots (letzter Start 19:30)
        assertThat(response.slots()).hasSize(39);
        assertThat(response.slots().get(0).startTime()).isEqualTo("10:00");
        assertThat(response.slots().get(response.slots().size() - 1).startTime()).isEqualTo("19:30");
        assertThat(response.slots()).allMatch(TimeSlotDto::available);
    }

    @Test
    void getAvailableSlots_withExistingAppointment_marksOverlappingSlotsUnavailable() {
        Appointment existing = appointmentAt(nextMonday, LocalTime.of(14, 0), LocalTime.of(14, 30));
        given(appointmentRepository.findByTeamMemberIdAndDateAndStatusIn(any(), any(), anyList()))
                .willReturn(List.of(existing));
        given(blockedTimeRepository.findForSlotCheck(any(), any(), any()))
                .willReturn(List.of());

        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "laxenburger", nextMonday.toString(), 30);

        assertThat(slotAvailabilityAt(response, "13:45")).isFalse();
        assertThat(slotAvailabilityAt(response, "14:00")).isFalse();
        assertThat(slotAvailabilityAt(response, "14:15")).isFalse();
        assertThat(slotAvailabilityAt(response, "13:30")).isTrue();
        assertThat(slotAvailabilityAt(response, "14:30")).isTrue();
    }

    @Test
    void getAvailableSlots_allDayBlock_marksEverySlotUnavailable() {
        BlockedTime allDay = new BlockedTime(
                null, "laxenburger", nextMonday, null, null, "Feiertag", null);
        given(appointmentRepository.findByTeamMemberIdAndDateAndStatusIn(any(), any(), anyList()))
                .willReturn(List.of());
        given(blockedTimeRepository.findForSlotCheck(any(), any(), any()))
                .willReturn(List.of(allDay));

        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "laxenburger", nextMonday.toString(), 30);

        assertThat(response.slots()).hasSize(39);
        assertThat(response.slots()).noneMatch(TimeSlotDto::available);
    }

    @Test
    void getAvailableSlots_partialBlock_onlyOverlappingSlotsUnavailable() {
        BlockedTime block = new BlockedTime(
                "tm1", "laxenburger", nextMonday,
                LocalTime.of(14, 0), LocalTime.of(16, 0), "Pause", null);
        given(appointmentRepository.findByTeamMemberIdAndDateAndStatusIn(any(), any(), anyList()))
                .willReturn(List.of());
        given(blockedTimeRepository.findForSlotCheck(any(), any(), any()))
                .willReturn(List.of(block));

        SlotResponse response = slotService.getAvailableSlots(
                "tm1", "laxenburger", nextMonday.toString(), 30);

        assertThat(slotAvailabilityAt(response, "13:30")).isTrue();
        assertThat(slotAvailabilityAt(response, "13:45")).isFalse();
        assertThat(slotAvailabilityAt(response, "14:00")).isFalse();
        assertThat(slotAvailabilityAt(response, "15:45")).isFalse();
        assertThat(slotAvailabilityAt(response, "16:00")).isTrue();
    }

    private static boolean slotAvailabilityAt(SlotResponse response, String startTime) {
        return response.slots().stream()
                .filter(s -> s.startTime().equals(startTime))
                .findFirst()
                .orElseThrow()
                .available();
    }

    private static Appointment appointmentAt(LocalDate date, LocalTime start, LocalTime end) {
        return new Appointment(
                "laxenburger", "haircut", "Haarschnitt",
                30, 3500, "tm1", "Jane Doe",
                new CustomerName("Max Mustermann"),
                new PhoneNumber("+43 660 1234567"),
                new Email("max@example.com"),
                null, date, start, end,
                AppointmentStatus.CONFIRMED,
                null, null, null
        );
    }
}
