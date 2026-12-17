package com.lnct.pharmacy.exception;

import org.springframework.http.HttpStatus;

/** Thrown when a sale is attempted for a medicine whose only stock is expired. */
public class ExpiredMedicineException extends BusinessException {
    public ExpiredMedicineException(String message) {
        super(message, HttpStatus.UNPROCESSABLE_ENTITY);
    }
}
