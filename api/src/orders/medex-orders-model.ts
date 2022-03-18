import { MedexMetaInfo } from "../appcommons/mede-auth-middleware.service";

class EncounterType {

}

class Encounter {
    encounterId: string;
    encounterType: EncounterType;
}

export class OrderStatus {
    static CREATED = "created";
    static PLACED = "placed";
    static PACKED = "packed";
    static SHIPPED = "shipped";
    static DELIVERED = "delivered";
    static COMPLETED = "completed";

}

class Fulfillment {
    fulfillmentType: string;
    fulfillmentRefId: string;
}

export class StatusUpdate {
    status: OrderStatus;
    subStatus?: OrderStatus[];
    statusInfo?: any;
    updatedAt?: number;
    updatedBy?: string;
}

export class MedeOrderCategory {
    static PHARMACY = "pharmacy";
    static DIAGNOSTICS = "diagnostics";
    static RADIOLOGY = "radiology";
    static HOMECARE = "homecare";
}

export class MedexOrder {
    medexOrderId?: string;
    encounter?: Encounter;
    metaInfo?: MedexMetaInfo;
    status?: OrderStatus;
    fulfillment?: Fulfillment;
    statusLog?: StatusUpdate[];
    orderCategory?: MedeOrderCategory;
    patientInfo?: MedePatientInfo;
    medicine?: Medecine[];
}

class MedeAddress {
    houseNo?: string;
    location?: string;
    street?: string;
    municipality?: string;
    district?: string;
    state?: string;
    country?: string;
    zipcode?: number;
}

class Gender {
    static MALE = "male";
    static FEMALE = "female";
}

export class MedePatientInfo {

    title: string;
    firstName: string;
    lastname: string;
    phone: string;
    gender: Gender;
    email: string;
    dob: number;
    address: MedeAddress;

}

class Medecine {
    strength: number;
    unit: string;
    quantity: number;
}