package com.lnct.pharmacy.exception;

import org.springframework.http.HttpStatus;

/** Base class for rule violations (duplicates, invalid quantity, blocked sales ...). */
public class BusinessException extends RuntimeException {
    private final HttpStatus status;

    public BusinessException(String message) {
        this(message, HttpStatus.BAD_REQUEST);
    }

    public BusinessException(String message, HttpStatus status) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
