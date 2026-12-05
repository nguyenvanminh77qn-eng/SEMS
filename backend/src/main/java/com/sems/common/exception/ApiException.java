package com.sems.common.exception;

import java.util.Map;

import org.springframework.http.HttpStatus;

/** Lỗi nghiệp vụ kèm mã lỗi (errorCode) cho frontend; trả về trong result.errorCode. */
public class ApiException extends BusinessException {

    private final String errorCode;

    public ApiException(HttpStatus status, String errorCode, String message) {
        super(status, message, Map.of("errorCode", errorCode));
        this.errorCode = errorCode;
    }

    public String getErrorCode() {
        return errorCode;
    }

    public static ApiException notFound(String errorCode, String message) {
        return new ApiException(HttpStatus.NOT_FOUND, errorCode, message);
    }

    public static ApiException conflict(String errorCode, String message) {
        return new ApiException(HttpStatus.CONFLICT, errorCode, message);
    }

    public static ApiException badRequest(String errorCode, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, errorCode, message);
    }
}
