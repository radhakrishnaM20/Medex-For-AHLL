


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
    leadId: "",
    clientId: "",

    leadSource:"" ,
    leadStatus: "",
    lineItems: [],   

    customerInfo: CustomerInfo,

    facilityInfo: FacilityInfo, // preferred facility of customer

    sourceFacility: FacilityInfo,//Lead generated facility

}

export const LeadSourcesArray = [
    "DOCTOR_PRESCRIPTION",
    "CALL_CENTER"
]