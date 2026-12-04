package com.sems.dto;

import java.time.LocalDateTime;

/** Một dòng trong "Lịch sử đã tham gia". */
public record HistoryItemResponse(Integer registrationId, String registrationCode, EventSummary event,
                                  LocalDateTime checkedInAt, boolean reviewed, Integer rating) {}
