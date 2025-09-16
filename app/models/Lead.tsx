export class LeadStatus {
    static DEFAULT = "default";
    static CREATED = "CREATED";
    static CONVERTED = "CONVERTED";
}

export class CapStatus {
    static DEFAULT = "default";
    static CREATED = "CREATED";
    static CONVERTED = "CONVERTED";
}

export class BookStatus {
    static DEFAULT = "default";
    static BOOKED = "Booked";
    static CONFORMED = "confirmed";
    static RESCHADULE = "rescheduled";
    static LEAD = "lead"
}


export class LeadSource {
    static DOCTOR_PRESCRIPTION = "DOCTOR_PRESCRIPTION";
    static CALL_CENTER = "CALL_CENTER";
}