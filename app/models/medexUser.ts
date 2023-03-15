export class MedexUser{
    medexUID?: string;
    appId?: string;
    appUserId?: string;
    appUserInfo?: {
        mobileNumber?: string
    };
    employerInfo?: {
        employerId: string,
        employerName: string,
        employeeId: string,
        documents: string[]
    }
    registrationInfo?:{
        registrationFee:number,
        registrationFeeRequired:boolean,
        registrationFeeStatus:string
    }
    deactivatedInfo?: DeactivateInfo;

    additionalInfo?: any;  //{docEngageId: string}
}

export class PatientTypeTags{
    static DOMESTIC='domestic';
    static INTERNATIONAL='international';
    static ARROGANT='arrogant';
    static GREEDY = 'greedy';
    static MLC='mlc';
    static VIP='vip';
    static HAPPY ='happy';
    static RICH = 'rich';
}


class DeactivateType {
    static DEATH = "DEATH";
    static OTHERS = "OTHERS";
}

export interface DeactivateInfo {
    type: DeactivateType;
    deactivatedAt: number;
    reason: string;
    remarks: string;
    reportedBy: {
        name:string;
        mobileNumber:string;
        address:string;
        relation:string;
    }
    documents: {
        url: string; //blob url
        name: string //document Name
    }[];
}