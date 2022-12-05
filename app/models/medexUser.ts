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
}
