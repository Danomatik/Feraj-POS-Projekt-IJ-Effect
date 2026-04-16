package at.ijeffect.pos.exception;

// Wird vom Service geworfen, wenn eine angeforderte Ressource nicht existiert.
// Der GlobalExceptionHandler uebersetzt das in HTTP 404.
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) {
        super(message);
    }
}
