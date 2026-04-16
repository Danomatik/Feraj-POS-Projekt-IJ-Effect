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

class EmailTest {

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
    void validEmail_hasNoViolations() {
        Set<ConstraintViolation<Email>> violations = validator.validate(new Email("kunde@example.com"));
        assertThat(violations).isEmpty();
    }

    @Test
    void missingAtSign_producesViolation() {
        Set<ConstraintViolation<Email>> violations = validator.validate(new Email("kein-at-zeichen"));
        assertThat(violations).hasSize(1);
    }

    @Test
    void blankString_producesViolation() {
        Set<ConstraintViolation<Email>> violations = validator.validate(new Email(""));
        assertThat(violations).isNotEmpty();
    }

    @Test
    void addressAccessor_returnsTheValue() {
        Email email = new Email("x@y.at");
        assertThat(email.address()).isEqualTo("x@y.at");
    }
}
