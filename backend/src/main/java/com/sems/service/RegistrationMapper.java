package com.sems.service;

import com.sems.dto.EventSummary;
import com.sems.dto.RegistrationResponse;
import com.sems.entity.Event;
import com.sems.entity.EventRegistration;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import org.springframework.stereotype.Component;

@Component
public class RegistrationMapper {

    /** Chỉ được hủy khi còn hơn 24 giờ trước giờ bắt đầu. */
    public static final Duration CANCEL_MIN_NOTICE = Duration.ofHours(24);

    private final Clock clock;

    public RegistrationMapper(Clock clock) {
        this.clock = clock;
    }

    public boolean canCancel(EventRegistration r) {
        return Statuses.REG_REGISTERED.equals(r.getStatus())
            && Duration.between(LocalDateTime.now(clock), r.getEvent().getStartTime()).compareTo(CANCEL_MIN_NOTICE) > 0;
    }

    public EventSummary toSummary(Event e) {
        return new EventSummary(e.getId(), e.getName(), e.getCoverText(), e.getLocation(),
            e.getOrganizerUnit(), e.getStartTime(), e.getEndTime());
    }

    public RegistrationResponse toResponse(EventRegistration r) {
        return new RegistrationResponse(r.getId(), r.getRegistrationCode(), r.getStatus(), r.getRegisteredAt(),
            r.getCancelledAt(), r.getCancelReason(), r.getPhone(), r.getEmail(), canCancel(r), toSummary(r.getEvent()));
    }
}
