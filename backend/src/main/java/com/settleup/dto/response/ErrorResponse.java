package com.settleup.dto.response;

import java.time.Instant;
import java.util.Map;

public class ErrorResponse {

    private final int status;
    private final String message;
    private final Instant timestamp;
    private final Map<String, String> errors;

    public ErrorResponse(int status, String message) {
        this(status, message, Map.of());
    }

    public ErrorResponse(int status, String message,
                         Map<String, String> errors) {
        this.status = status;
        this.message = message;
        this.timestamp = Instant.now();
        this.errors = Map.copyOf(errors);
    }

    public int getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public Map<String, String> getErrors() {
        return errors;
    }
}
