package com.sems.repository;

import com.sems.entity.AttendanceRecord;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Integer> {
    boolean existsByRegistrationIdAndStatus(Integer registrationId, String status);
    List<AttendanceRecord> findByRegistrationIdInAndStatus(Collection<Integer> registrationIds, String status);
    boolean existsByRegistrationIdAndStatusIn(Integer registrationId, Collection<String> statuses);
    List<AttendanceRecord> findByRegistrationIdInAndStatusIn(Collection<Integer> registrationIds, Collection<String> statuses);
}
