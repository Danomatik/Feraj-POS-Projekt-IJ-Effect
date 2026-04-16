package at.ijeffect.pos.controller;

import at.ijeffect.pos.dto.request.CreateBlockedTimeRequest;
import at.ijeffect.pos.dto.response.BlockedTimeResponse;
import at.ijeffect.pos.entity.BlockedTime;
import at.ijeffect.pos.service.BlockedTimeService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/blocked-times")
public class AdminBlockedTimeController {

    private final BlockedTimeService blockedTimeService;

    public AdminBlockedTimeController(BlockedTimeService blockedTimeService) {
        this.blockedTimeService = blockedTimeService;
    }

    @GetMapping
    public ResponseEntity<?> list() {
        var blockedTimes = blockedTimeService.getAll()
                .stream().map(BlockedTimeResponse::fromEntity).toList();
        return ResponseEntity.ok(Map.of("blockedTimes", blockedTimes));
    }

    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody CreateBlockedTimeRequest request) {
        BlockedTime bt = blockedTimeService.create(request);
        return ResponseEntity.ok(Map.of("success", true, "blockedTime", BlockedTimeResponse.fromEntity(bt)));
    }

    @DeleteMapping
    public ResponseEntity<?> delete(@RequestParam Long id) {
        blockedTimeService.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
