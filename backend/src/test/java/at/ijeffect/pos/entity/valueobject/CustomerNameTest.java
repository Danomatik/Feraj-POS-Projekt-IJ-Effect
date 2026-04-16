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

class CustomerNameTest {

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
    void simpleName_isValid() {
        Set<ConstraintViolation<CustomerName>> violations = validator.validate(new CustomerName("Anna Müller"));
        assertThat(violations).isEmpty();
    }

    @Test
    void hyphenatedName_isValid() {
        assertThat(validator.validate(new CustomerName("Hans-Peter Groß"))).isEmpty();
    }

    @Test
    void digitsInNameAreRejected() {
        Set<ConstraintViolation<CustomerName>> violations = validator.validate(new CustomerName("Anna 007"));
        assertThat(violations).hasSize(1);
    }

    @Test
    void blankNameIsRejected() {
        assertThat(validator.validate(new CustomerName(""))).isNotEmpty();
    }

    @Test
    void tooLongNameIsRejected() {
        String tooLong = "a".repeat(101);
        assertThat(validator.validate(new CustomerName(tooLong))).isNotEmpty();
    }
}
