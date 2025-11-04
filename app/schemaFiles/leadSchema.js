// @ts-nocheck


// class LeadSource {
//     static DOCTOR_PRESCRIPTION = "DOCTOR_PRESCRIPTION";
//     static CALL_CENTER = "CALL_CENTER";
// }

// const LeadStatus = {
//      CREATED = "CREATED",
//      CONVERTED = "CONVERTED"
// }
const CustomerInfo = {
    medexUID: "", 
    uhid:"",  
    appUserId: "",
    appUserDisplayId: "",
    fullName: "",
    dobInEpoch:0,
    gender: "",
    email: "",
    phone: "",
    address: "",
  }
  const FacilityInfo ={
    facilityId: "",
    facilityName:"",
  }

  const CareProviderInfo = {
    careProviderId: "",
    careProviderName: "",
    specialityInfo: {
      specialityId: "",
      specialityName: "",
    }
  };
  const Sku = {
    skuId:"",
    skuName:"",
    skuType:"",
    servicetype:"",
    careProviderInfo: CareProviderInfo,
  }
export const LeadsSchema = {
    leadSource:"" ,
    leadStatus: "",
    lineItems: [],   
    preferredTime:"",
    customerInfo: CustomerInfo,
    facilityInfo: FacilityInfo, // preferred facility of customer
    // sourceFacility: sourceFacilityInfo,//Lead generated facility

}

export const LeadSourcesArray = [
    "DOCTOR_PRESCRIPTION",
    "CALL_CENTER"
]

export class leadSource {
  static DOCTOR_PRESCRIPTION="DOCTOR_PRESCRIPTION";
  static CALL_CENTER="CALL_CENTER";
  static CAP_PORTAL= 'CAP_PORTAL';
  static HR_ADMIN = "HR_ADMIN"
}