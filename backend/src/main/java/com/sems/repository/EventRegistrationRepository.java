package com.sems.repository;

import com.sems.entity.EventRegistration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EventRegistrationRepository extends JpaRepository<EventRegistration, Integer> {

    boolean existsByStudentIdAndEvent_IdAndStatus(Integer studentId, Integer eventId, String status);

    long countByEvent_IdAndStatus(Integer eventId, String status);

    Optional<EventRegistration> findFirstByStudentIdAndEvent_IdAndStatus(Integer studentId, Integer eventId, String status);

    Optional<EventRegistration> findByIdAndStudentId(Integer id, Integer studentId);

    @Query("""
        select r from EventRegistration r join fetch r.event e
        where r.studentId = :sid and r.status = :status
        order by e.startTime asc
        """)
    List<EventRegistration> findByStudentAndStatus(@Param("sid") Integer studentId,
                                                   @Param("status") String status);

    /** Các đăng ký còn hiệu lực có thời gian giao với khoảng [start, end) — dùng cho lịch và kiểm tra trùng lịch. */
    @Query("""
        select r from EventRegistration r join fetch r.event e
        where r.studentId = :sid and r.status = 'REGISTERED'
          and e.startTime < :end and e.endTime > :start
        order by e.startTime asc
        """)
    List<EventRegistration> findRegisteredOverlapping(@Param("sid") Integer studentId,
                                                      @Param("start") LocalDateTime start,
                                                      @Param("end") LocalDateTime end);

    /** Lịch sử tham gia: đã được điểm danh (PRESENT hoặc LATE). */
    @Query("""
        select r from EventRegistration r join fetch r.event e
        where r.studentId = :sid
          and exists (select 1 from AttendanceRecord a
                      where a.registrationId = r.id and a.status in ('PRESENT', 'LATE'))
        order by e.startTime desc
        """)
    List<EventRegistration> findAttended(@Param("sid") Integer studentId);
}
