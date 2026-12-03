package com.sems.dto;

import com.sems.entity.EventReview;
import java.time.LocalDateTime;
import java.util.List;

public record ReviewResponse(Integer id, Integer registrationId, int rating, List<String> goodPoints,
                             String comment, boolean anonymous, LocalDateTime submittedAt) {
    public static ReviewResponse from(EventReview r) {
        return new ReviewResponse(r.getId(), r.getRegistrationId(), r.getRating(),
            r.getGoodPoints() == null ? List.of() : r.getGoodPoints(),
            r.getComment(), r.isAnonymous(), r.getSubmittedAt());
    }
}
