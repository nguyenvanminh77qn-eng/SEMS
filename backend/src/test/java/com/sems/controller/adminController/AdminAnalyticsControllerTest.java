package com.sems.controller.adminController;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;

import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;

class AdminAnalyticsControllerTest {

    @Test
    void eventStatisticsReturnsDatabaseRowsWithoutFillingMissingMonthsWithSamples() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        doReturn(
                List.of(Map.of("month", 3, "total", 2, "past", 1, "upcoming", 1, "cancelled", 0)),
                List.of(Map.of("id", 1, "name", "Sự kiện thật", "registrations", 5))
        ).when(jdbc).queryForList(anyString(), any(Object[].class));

        var result = new AdminAnalyticsController(jdbc).eventStatistics(2024).result();

        assertEquals(1, ((List<?>) result.get("monthly")).size());
        assertEquals(1, ((List<?>) result.get("events")).size());
        assertEquals("Sự kiện thật",
                ((Map<?, ?>) ((List<?>) result.get("events")).get(0)).get("name"));
    }
}
