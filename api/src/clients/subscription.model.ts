import { MedeOrderCategory } from "../orders/medex-orders-model";

class subscriptionStatus {
    static ACTIVE = "active";
    static INACTIVE = "inactive";
}

export class MedeOrderSubscription {
    name?: string;
    uniqueId?: string;
    webhookUrl?: string;
    orderCategory?: MedeOrderCategory;
    status?: subscriptionStatus;
}