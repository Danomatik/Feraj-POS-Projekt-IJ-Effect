package at.ijeffect.pos.entity.valueobject;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;

class PhoneNumberTest {

    private static ValidatorFactory factory;
    private static Validator validator;

    @BeforeAll
    static void setup() {
        factory = Validation.buildDefaultValidatorFactory();
        validator = factory.getValidator();
    }

    @AfterAll
    static void teardown() {
        factory.close();
    }

    @Test
    void internationalFormat_isValid() {
        assertThat(validator.validate(new PhoneNumber("+43 660 1234567"))).isEmpty();
    }

    @Test
    void nationalFormatWithSlash_isValid() {
        assertThat(validator.validate(new PhoneNumber("0660/1234567"))).isEmpty();
    }

    @Test
    void letters_areRejected() {
        Set<ConstraintViolation<PhoneNumber>> violations = validator.validate(new PhoneNumber("CALL-ME"));
        assertThat(violations).hasSize(1);
    }

    @Test
    void blank_isRejected() {
        assertThat(validator.validate(new PhoneNumber(""))).isNotEmpty();
    }
}
