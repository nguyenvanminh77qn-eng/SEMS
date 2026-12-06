package com.sems.controller.adminController;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verifyNoMoreInteractions;

import java.time.LocalDateTime;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;

import com.sems.common.exception.BusinessException;
import com.sems.dto.adminDTO.SaveAdminEventRequest;
import com.sems.dto.adminDTO.UpdateAdminEventStatusRequest;

class AdminEventControllerTest {

    @Test
    void cannotPublishDraftEventThroughUnlockAction() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject("SELECT COUNT(*) FROM events WHERE id = ?", Integer.class, 7)).thenReturn(1);
        when(jdbc.queryForObject("SELECT status FROM events WHERE id = ?", String.class, 7)).thenReturn("DRAFT");

        BusinessException exception = assertThrows(BusinessException.class,
                () -> new AdminEventController(jdbc).updateStatus(7,
                        new UpdateAdminEventStatusRequest("PUBLISHED", null)));

        assertEquals(HttpStatus.CONFLICT, exception.getStatus());
    }

    @Test
    void cannotCreateEventWithEndBeforeStart() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        LocalDateTime start = LocalDateTime.of(2026, 12, 4, 12, 0);
        SaveAdminEventRequest request = new SaveAdminEventRequest(
                "Sự kiện", "Mô tả", "Hội trường", "Khoa", 12, null,
                start, start.minusMinutes(1), 100, 5, null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> new AdminEventController(jdbc).createEvent(null, request));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
        verifyNoMoreInteractions(jdbc);
    }

    @Test
    void cannotCreateEventWhenBothUnitAndManagerAreBlank() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        LocalDateTime start = LocalDateTime.of(2026, 12, 4, 12, 0);
        SaveAdminEventRequest request = new SaveAdminEventRequest(
                "Sự kiện", "Mô tả", "Hội trường", "   ", null, "  ",
                start, start.plusHours(2), 100, 5, null);

        BusinessException exception = assertThrows(BusinessException.class,
                () -> new AdminEventController(jdbc).createEvent(null, request));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatus());
        verifyNoMoreInteractions(jdbc);
    }
}
