package at.ijeffect.pos.exception;

public class SlotUnavailableException extends RuntimeException {
    public SlotUnavailableException() {
        super("Dieser Termin wurde gerade von jemand anderem gebucht. Bitte wähle einen anderen Zeitpunkt.");
    }
}
