package at.ijeffect.pos.entity;

import at.ijeffect.pos.entity.valueobject.CustomerName;
import at.ijeffect.pos.entity.valueobject.Email;
import at.ijeffect.pos.entity.valueobject.PhoneNumber;
import jakarta.persistence.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.springframework.data.jpa.domain.AbstractPersistable;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

@Entity
@Table(name = "appointments", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"team_member_id", "date", "start_time"})
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Getter
@ToString
@EqualsAndHashCode(callSuper = true)
public class Appointment extends AbstractPersistable<Long> {

    @NotNull
    @Size(max = 50)
    @Column(name = "location_id", nullable = false)
    private String locationId;

    @NotNull
    @Size(max = 50)
    @Column(name = "service_id", nullable = false)
    private String serviceId;

    @NotNull
    @Size(max = 100)
    @Column(name = "service_name", nullable = false)
    private String serviceName;

    @NotNull
    @Min(1)
    @Column(name = "service_duration", nullable = false)
    private Integer serviceDuration;

    @NotNull
    @Min(0)
    @Column(name = "service_price", nullable = false)
    private Integer servicePrice;

    @NotNull
    @Size(max = 50)
    @Column(name = "team_member_id", nullable = false)
    private String teamMemberId;

    @NotNull
    @Size(max = 100)
    @Column(name = "team_member_name", nullable = false)
    private String teamMemberName;

    @NotNull
    @Valid
    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "customer_name", nullable = false))
    private CustomerName customerName;

    @NotNull
    @Valid
    @Embedded
    @AttributeOverride(name = "value", column = @Column(name = "customer_phone", nullable = false))
    private PhoneNumber customerPhone;

    @Valid
    @Embedded
    @AttributeOverride(name = "address", column = @Column(name = "customer_email"))
    private Email customerEmail;

    @Size(max = 2000)
    @Column(name = "notes")
    private String notes;

    @NotNull
    @Column(name = "date", nullable = false)
    private LocalDate date;

    @NotNull
    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @NotNull
    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @NotNull
    @Column(name = "status", nullable = false)
    private AppointmentStatus status;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @Column(name = "cancelled_at")
    private OffsetDateTime cancelledAt;

    @PrePersist
    private void onPrePersist() {
        updatedAt = OffsetDateTime.now();
    }

    @PreUpdate
    private void onPreUpdate() {
        updatedAt = OffsetDateTime.now();
    }

    public void cancel() {
        this.status = AppointmentStatus.CANCELLED;
        this.cancelledAt = OffsetDateTime.now();
    }

    public void updateStatus(AppointmentStatus status) {
        this.status = status;
        if (status == AppointmentStatus.CANCELLED) {
            this.cancelledAt = OffsetDateTime.now();
        }
    }
}
