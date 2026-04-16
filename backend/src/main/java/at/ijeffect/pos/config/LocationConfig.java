package at.ijeffect.pos.config;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Component
public class LocationConfig {

    public record OpeningHours(int day, String open, String close) {}

    public record LocationInfo(String id, List<OpeningHours> openingHours) {}

    private final Map<String, LocationInfo> locations = Map.of(
            "laxenburger", new LocationInfo("laxenburger", buildStandardHours()),
            "glockengasse", new LocationInfo("glockengasse", buildStandardHours())
    );

    private static List<OpeningHours> buildStandardHours() {
        List<OpeningHours> hours = new ArrayList<>();
        hours.add(new OpeningHours(0, null, null)); // Sunday — closed
        for (int d = 1; d <= 6; d++) {
            hours.add(new OpeningHours(d, "10:00", "20:00")); // Mon-Sat
        }
        return hours;
    }

    public Optional<LocationInfo> getById(String id) {
        return Optional.ofNullable(locations.get(id));
    }
}
