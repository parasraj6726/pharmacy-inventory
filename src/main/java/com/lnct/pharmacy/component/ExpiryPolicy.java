package com.lnct.pharmacy.component;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/** Central place for the "what counts as expired / expiring soon" rule (injected via IoC). */
@Component
public class ExpiryPolicy {

    private final int warningDays;

    public ExpiryPolicy(@Value("${pharmacy.expiry-warning-days:30}") int warningDays) {
        this.warningDays = warningDays;
    }

    public int getWarningDays() {
        return warningDays;
    }

    public boolean isExpired(LocalDate expiryDate, LocalDate today) {
        return expiryDate.isBefore(today);
    }

    /** EXPIRED, EXPIRING_SOON or OK. */
    public String statusOf(LocalDate expiryDate, LocalDate today) {
        if (isExpired(expiryDate, today)) {
            return "EXPIRED";
        }
        return !expiryDate.isAfter(today.plusDays(warningDays)) ? "EXPIRING_SOON" : "OK";
    }
}
