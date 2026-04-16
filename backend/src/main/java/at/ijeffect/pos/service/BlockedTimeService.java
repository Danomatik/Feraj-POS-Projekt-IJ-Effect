package at.ijeffect.pos.service;

import at.ijeffect.pos.dto.request.CreateBlockedTimeRequest;
import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.exception.NotFoundException;
import at.ijeffect.pos.repository.BlockedTimeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class BlockedTimeService {

    private final BlockedTimeRepository repository;

    public BlockedTimeService(BlockedTimeRepository repository) {
        this.repository = repository;
    }

    public List<BlockedTime> getAll() {
        return repository.findAllByOrderByDateAsc();
    }

    public BlockedTime create(CreateBlockedTimeRequest request) {
        // startTime und endTime gehoeren zusammen: entweder beide gesetzt (Zeitfenster)
        // oder beide leer (Ganztages-Block). Einseitig gesetzt ist immer ein Fehler.
        boolean hasStart = request.startTime() != null;
        boolean hasEnd = request.endTime() != null;
        if (hasStart != hasEnd) {
            throw new IllegalArgumentException(
                    "startTime und endTime müssen beide gesetzt oder beide leer sein");
        }

        LocalTime start = hasStart ? LocalTime.parse(request.startTime()) : null;
        LocalTime end = hasEnd ? LocalTime.parse(request.endTime()) : null;
        if (start != null && !start.isBefore(end)) {
            throw new IllegalArgumentException("startTime muss vor endTime liegen");
        }

        BlockedTime bt = new BlockedTime(
                request.teamMemberId(),
                request.locationId(),
                LocalDate.parse(request.date()),
                start,
                end,
                request.reason(),
                null
        );
        return repository.save(bt);
    }

    public void delete(Long id) {
        // deleteById ist seit Spring Data JPA 3 ein No-Op bei unbekannter ID -
        // wir pruefen explizit, damit der Client eine 404 bekommt.
        if (!repository.existsById(id)) {
            throw new NotFoundException("Blocked time mit id=" + id + " existiert nicht");
        }
        repository.deleteById(id);
    }
}
