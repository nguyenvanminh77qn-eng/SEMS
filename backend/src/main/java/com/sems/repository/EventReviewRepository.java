package com.sems.repository;

import com.sems.entity.EventReview;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EventReviewRepository extends JpaRepository<EventReview, Integer> {
    Optional<EventReview> findByRegistrationId(Integer registrationId);
    List<EventReview> findByRegistrationIdIn(Collection<Integer> registrationIds);
}
