package com.sems.dto;

import java.time.LocalDateTime;

public record EventSummary(Integer id, String name, String coverText, String location,
                           String organizerUnit, LocalDateTime startTime, LocalDateTime endTime) {}
