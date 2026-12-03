package com.sems.service.eventService;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.sems.common.exception.BusinessException;
import com.sems.dto.eventDTO.EventRequest;
import com.sems.dto.eventDTO.EventResponse;
import com.sems.dto.eventDTO.OrganizerOption;
import com.sems.entity.Event;
import com.sems.entity.User;
import com.sems.repository.authRepository.UserRepository;
import com.sems.repository.eventRepository.EventRepository;
import com.sems.security.SecurityUtils;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final UserRepository userRepository;

    public EventService(EventRepository eventRepository, UserRepository userRepository) {
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
    }

    public List<OrganizerOption> getActiveOrganizers() {
        return eventRepository.findAllActiveOrganizers().stream()
                .map(u -> new OrganizerOption(
                        u.getId(),
                        u.getFullName() != null ? u.getFullName() : u.getEmail(),
                        u.getEmail()
                ))
                .toList();
    }

    public List<EventResponse> getAllEventsForAdmin() {
        return eventRepository.findByIsDeletedFalseOrderByCreatedAtDesc().stream()
                .map(e -> EventResponse.from(e, eventRepository.countRegisteredByEventId(e.getId())))
                .toList();
    }

    public List<EventResponse> getMyEventsForOrganizer() {
        Integer organizerId = SecurityUtils.requireCurrentUserId();
        return eventRepository.findByOrganizerIdAndIsDeletedFalseOrderByStartTimeDesc(organizerId).stream()
                .filter(e -> !"LOCKED".equals(e.getStatus()))
                .map(e -> EventResponse.from(e, eventRepository.countRegisteredByEventId(e.getId())))
                .toList();
    }

    @Transactional
    public EventResponse createEvent(EventRequest req) {
        validateRequest(req);
        Integer adminId = SecurityUtils.requireCurrentUserId();

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản Admin"));
        User organizer = userRepository.findById(req.organizerId())
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy Organizer được chọn"));

        Event e = new Event();
        applyRequestToEvent(e, req, organizer);
        e.setCreatedBy(admin);
        e.setStatus("ACTIVE");
        e.setDeleted(false);

        Event saved = eventRepository.save(e);
        return EventResponse.from(saved, 0);
    }

    @Transactional
    public EventResponse updateEvent(Integer id, EventRequest req) {
        validateRequest(req);
        Event e = findActiveEvent(id);
        User organizer = userRepository.findById(req.organizerId())
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy Organizer được chọn"));

        applyRequestToEvent(e, req, organizer);
        Event saved = eventRepository.save(e);
        return EventResponse.from(saved, eventRepository.countRegisteredByEventId(id));
    }

    @Transactional
    public EventResponse lockEvent(Integer id, String reason) {
        Event e = findActiveEvent(id);
        e.setStatus("LOCKED");
        e.setLockReason(reason);
        return EventResponse.from(eventRepository.save(e), eventRepository.countRegisteredByEventId(id));
    }

    @Transactional
    public EventResponse unlockEvent(Integer id) {
        Event e = findActiveEvent(id);
        e.setStatus("ACTIVE");
        e.setLockReason(null);
        return EventResponse.from(eventRepository.save(e), eventRepository.countRegisteredByEventId(id));
    }

    @Transactional
    public EventResponse cancelEvent(Integer id, String reason) {
        Event e = findActiveEvent(id);
        e.setStatus("CANCELLED");
        e.setCancelReason(reason);
        return EventResponse.from(eventRepository.save(e), eventRepository.countRegisteredByEventId(id));
    }

    @Transactional
    public void deleteEvent(Integer id, String reason) {
        Event e = findActiveEvent(id);
        e.setDeleted(true);
        e.setDeleteReason(reason);
        eventRepository.save(e);
    }

    private Event findActiveEvent(Integer id) {
        Event e = eventRepository.findById(id)
                .orElseThrow(() -> new BusinessException(HttpStatus.NOT_FOUND, "Không tìm thấy sự kiện"));
        if (e.isDeleted()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Sự kiện đã bị xóa");
        }
        return e;
    }

    private void validateRequest(EventRequest req) {
        if (req.title() == null || req.title().isBlank()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Tên sự kiện không được để trống");
        }
        if (req.organizerId() == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng chọn Organizer phụ trách");
        }
        if (req.start() == null || req.end() == null || !req.end().isAfter(req.start())) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Thời gian kết thúc phải sau thời gian bắt đầu");
        }
    }

    private void applyRequestToEvent(Event e, EventRequest req, User organizer) {
        e.setName(req.title().trim());
        e.setCoverText(req.title().trim().toUpperCase());
        e.setDescription(req.description());
        e.setLocation(req.location());
        e.setOrganizerUnit(req.unit());
        e.setStartTime(req.start());
        e.setEndTime(req.end());
        e.setMaxParticipants(req.capacity());
        if (req.image() != null && !req.image().isBlank()) {
            e.setImageUrl(req.image());
        }
        e.setOrganizer(organizer);
    }

    public List<EventResponse> getPublicEventsForStudent() {
        return eventRepository.findByIsDeletedFalseOrderByCreatedAtDesc().stream()
                .filter(e -> "ACTIVE".equals(e.getStatus()))
                .map(e -> EventResponse.from(e, eventRepository.countRegisteredByEventId(e.getId())))
                .toList();
    }

    public EventResponse getPublicEventById(Integer id) {
        Event e = findActiveEvent(id);
        if (!"ACTIVE".equals(e.getStatus())) {
            throw new BusinessException(HttpStatus.NOT_FOUND, "Sự kiện không khả dụng");
        }
        return EventResponse.from(e, eventRepository.countRegisteredByEventId(id));
    }
}