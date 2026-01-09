export class LeadStatus {
    static DEFAULT = "default";
    static CREATED = "CREATED";
    static CONVERTED = "CONVERTED";
    static COMPLETED = 'COMPLETED';
    static CANCELLED = 'CANCELLED';
}

export class CapStatus {
    static DEFAULT = "default";
    static CREATED = "CREATED";
    static CONVERTED = "CONVERTED";
}

export class BookStatus {
    static DEFAULT = "default";
    static BOOKED = "Booked";
    static CONFIRMED = "confirmed";
    static CANCELLED = "cancelled";
    static RESCHADULE = "rescheduled";
    static LEAD = "lead"
    static CONVERTED = "converted";
}


export class LeadSource {
    static DOCTOR_PRESCRIPTION = "DOCTOR_PRESCRIPTION";
    static CALL_CENTER = "CALL_CENTER";
}