package com.sems.dto;

import java.time.LocalDateTime;

public record RegistrationResponse(Integer id, String registrationCode, String status,
                                   LocalDateTime registeredAt, LocalDateTime cancelledAt, String cancelReason,
                                   String phone, String email, boolean canCancel, EventSummary event) {}
