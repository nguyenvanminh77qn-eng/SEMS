package com.sems.repository.eventRepository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.sems.entity.Event;
import com.sems.entity.User;

public interface EventRepository extends JpaRepository<Event, Integer> {

    // Admin lấy tất cả sự kiện chưa xóa
    List<Event> findByIsDeletedFalseOrderByCreatedAtDesc();

    // Organizer chỉ lấy sự kiện được giao cho đúng userId của mình
    List<Event> findByOrganizerIdAndIsDeletedFalseOrderByStartTimeDesc(Integer organizerId);

    // Đếm số sinh viên đã đăng ký của sự kiện
    @Query(value = "SELECT COUNT(*) FROM event_registrations WHERE event_id = :eventId AND status = 'REGISTERED'", nativeQuery = true)
    int countRegisteredByEventId(@Param("eventId") Integer eventId);

    // Lấy danh sách user có vai trò ORGANIZER để Admin chọn khi tạo/sửa sự kiện
    @Query("""
            SELECT ur.user FROM UserRole ur
            WHERE ur.role.name = 'ORGANIZER' AND ur.user.status = 'ACTIVE'
            ORDER BY ur.user.fullName ASC
            """)
    List<User> findAllActiveOrganizers();
}