//@ts-nocheck
import { useEffect, useState } from "react";
import { Select } from "antd";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";

import { MedexOrderStatus, MedexOrderType, ahllServiceTypes } from "../../models/MedexOrder";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import referralService from "../../services/referrals.service";
import { Sku_Category, Sku_Type } from "../../models/MedexSku";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import { optionHandler } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import skuservice from "../../services/sku.service";
import emrService from "../../services/emr.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import AlertMesseages from "./AlertMesseages";
import Loader from "./Loader";

import "antd/dist/antd.css";
import { RootState } from "../../redux/store";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function PrescribedDoctor({ ApiData, setApiSchemaData, disabled }: any) {
  const [searchedValue, setSearchedValue] = useState<any>("");
  const [awarenessOptionsData, setAwarenessOptionsData] = useState<any[]>([]);
  const [awarenessDataValue, setAwarenessDataValue] = useState<any>({
    awarenessSourceId: "",
    awarenessSourceName: "",
  });
  const [loading, setLoading] = useState<boolean>(false);
  const [prescribedDoc, setPrescribedDoc] = useState<any>(null);
  const [data, setData] = useState<any[]>([]);
  const [sourceOfAwarenessList, setSourceOfAwarenessList] = useState<any[]>([]);
  const [headerPref, setHeadePref] = useState<any>("");
  const [footerContentPref, setFooterContentPref] = useState<any>("");
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>("");
  const [selectedDoctors, setSelectedDoctors] = useState<any>({
    doctorId: "",
    doctorName: "",
    qualification: "",
    registrationNo: "",
    departmentName: "",
  });
  const [PrescriptionButtonEnable, setPrescriptionButtonEnable] = useState<boolean>(false);
  const [alertMessageForDiscount, setAlertMessageForDisocunt] = useState<boolean>(false);
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const [alertMessageStatusForDisocunt, setAlertMessageStatusForDisocunt] = useState<boolean>(false);

  function extractCareProviderId(schema) {
    if (ApiData?.lineItems?.inclusions?.careProviderInfo.length > 0) {
      let careProviderId = ApiData?.lineItems?.inclusions?.map(
        (careProvider) => {
          careProvider?.careProviderId;
        }
      );
      return careProviderId;
    } else {
      return null; // Handle case where department information or departmentId is missing
    }
  }

  const sourceOfAwarenessFun = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.SOURCE_OF_AWARENESS
    );
    setSourceOfAwarenessList(getScopes?.preferenceInfo?.awarenessList);
    if (ApiData?.prescribedInfo?.doctorName) {
      const list: any = await referralService.listDoctors(
        ApiData?.prescribedInfo?.doctorName
      );
      let datavals: any = list?.data?.data;
      if (datavals.length > 0) {
        let referredVal: any = datavals.find(
          (item: any) => item.resourceId === ApiData?.prescribedInfo?.doctorId
        );
        setPrescribedDoc({
          label: referredVal?.user_metadata.fullName,
          value: referredVal?.resourceId,
        });
        setData(list?.data?.data);
      }
    }
  };

  useEffect(() => {
    sourceOfAwarenessFun();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, ApiData?.lineItems]);

  const sourceOfAwareness = (e: any) => {
    let tempAwarenessDetails = {
      awarenessSourceId: e,
      awarenessSourceName: sourceOfAwarenessList[e],
    };
    awarenessDataValue.awarenessSourceId = e;
    awarenessDataValue.awarenessSourceName = sourceOfAwarenessList[e];

    let tempApiData = { ...ApiData };

    tempApiData.sourceOfAwareness = tempAwarenessDetails;
    setApiSchemaData(tempApiData);

    setAwarenessDataValue(awarenessDataValue);
  };

  const consultingDoctorHandler = async (e: any) => {
    setLoading(() => true);
    const optionsData = optionHandler(e);
    let objConsultingDoc = {
      doctorId: optionsData[1],
      doctorName: optionsData[0],
    };
    let objDocData: any;
    let ResourceInfoFromEMRSchema: any = {};
    ApiData?.lineItems?.map((objItems: any) => {
      if (
        objItems?.itemType === Sku_Type?.PACKAGE ||
        objItems?.itemType === Sku_Type?.PROHEALTH_PACKAGE
      ) {
        objDocData = objItems?.inclusions
          ?.filter(
            (objInclusns: any) =>
              objInclusns?.itemType === Sku_Type?.CONSULTATION &&
              objInclusns?.careProviderInfo?.careProviderId?.length > 0
          )
          ?.filter(
            (objIncs: any) =>
              objIncs?.careProviderInfo?.careProviderId === optionsData[1]
          );
        objConsultingDoc.departmentName =
          objDocData?.[0]?.careProviderInfo?.specialityInfo?.specialityName;
        objConsultingDoc.careProviderId =
          objDocData?.[0]?.careProviderInfo?.careProviderId;
      } else if (
        objItems?.itemType !== Sku_Type?.PACKAGE &&
        objItems?.itemType === Sku_Type?.CONSULTATION
      ) {
        objDocData = objItems;
        objConsultingDoc.departmentName =
          objDocData?.careProviderInfo?.specialityInfo?.specialityName;
        objConsultingDoc.careProviderId =
          objDocData?.careProviderInfo?.careProviderId;
      }
    });

    await iamService
      .getSignature(
        objConsultingDoc?.doctorId,
        loggedInUser?.decodedTokenInfo?.token
      )
      .then((objDoc: any) => {
        if (objDoc?.data?.resource) {
          objConsultingDoc.qualification =
            objDoc?.data?.resource?.qualification;
          objConsultingDoc.registrationNo =
            objDoc?.data?.resource?.registrationId;
          ResourceInfoFromEMRSchema = {
            qualification: objDoc?.data?.resource?.qualification,
            registrationId: objDoc?.data?.resource?.registrationId,
            fullName: objDoc?.data?.resource?.user_metadata?.fullName,
          };
        }
      });
    if (
      !ResourceInfoFromEMRSchema?.qualification ||
      !ResourceInfoFromEMRSchema?.registrationId
    ) {
      await emrService
        .getEmrResourceInfo(objConsultingDoc?.doctorId)
        .then((res) => {
          if (res?.data?.data?.length > 0) {
            res?.data?.data?.map((item) => {
              if (objConsultingDoc?.doctorId === item?.attributes?.providerId) {
                ResourceInfoFromEMRSchema = {
                  qualification: item?.attributes?.qualification,
                  registrationId: item?.attributes?.registrationId,
                  fullName: item?.attributes?.fullName,
                };
              }
            });
            objConsultingDoc.qualification =
              ResourceInfoFromEMRSchema?.qualification;
            objConsultingDoc.registrationNo =
              ResourceInfoFromEMRSchema?.registrationId;
          } else {
            setEmrResourceInfoFromEMR({});
          }
        });
    }
    setEmrResourceInfoFromEMR(() => ResourceInfoFromEMRSchema);
    setPrescriptionButtonEnable(true);
    setSelectedDoctors({ ...objConsultingDoc });
    setLoading(() => false);
  };

  const fetchPreferences = async (preferenceType) => {
    try {
      const response = await iamService.getPreferenceByPreferenceType(
        preferenceType
      );
      return response?.preferenceInfo;
    } catch (error) {
      console.error("Error fetching preferences:", error);
      return null;
    }
  };

  const dobInEpochToAge = (dob: any) => {
    let monthAge: any;
    let daysAge: any;
    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) daysAge = currentDay - diffDays;
      else {
        monthAge--;
        daysAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${
        yearAge > 0
          ? yearAge + "Y"
          : monthAge > 0
          ? monthAge + "M"
          : daysAge > 0
          ? daysAge + "D"
          : ""
      }`;

      // console.log(age, diffDays, diffMonths, diffYears, currentDay, "dobInEpochToAgedobInEpochToAge");
      return age;
    }
  };

  const appointmentSlotTime = ApiData?.lineItems?.find((objItems: any) => objItems?.appointmentSlot)?.appointmentSlot?.time || "";

  const printAll = async () => {
    if (
      selectedDoctors?.doctorId === "" ||
      selectedDoctors?.doctorId === undefined ||
      selectedDoctors?.doctorId === null
    ) {
      setAlertMessageForDisocunt("Please Select Doctor");
      setAlertMessageStatusForDisocunt(true);
      return;
    }
    const appointmentSlotTime =
      ApiData?.lineItems?.find((objItems: any) => objItems?.appointmentSlot)
        ?.appointmentSlot?.time || "";
    // console.log(appointmentSlotTime, "appointmentSlotTime")

    const headerPref = await fetchPreferences(PREFERENCE_TYPES.PRINT_LOGOS);
    const footerContentPref = await fetchPreferences(
      PREFERENCE_TYPES.PRINT_LOGOS
    );
    // console.log(footerContentPref, headerPref, "headerPrefheaderPref")

    var today = new Date();

    var dd = String(today.getDate()).padStart(2, "0");
    var mm = String(today.getMonth() + 1).padStart(2, "0"); // January is 0!
    var yyyy = today.getFullYear();

    let html = `<!DOCTYPE html>
    <html>
       <head>
          <title>Prescription</title>
          <style>
             @page {
             size: A4;
             margin: 0;
             }
             body {
             margin: 0;
             }
             .page-footer {
              position: fixed;
              height:170px;
              bottom: 0;
              width: 100%;
              }
              .page-header {
              position: fixed;
              height:100px;
              top: 0mm;
              width: 100%;
              }
             .center {
             text-align: center;
             }  
             .page {
             page-break-after: always;
             }
             @media print {
             thead {
             display: table-header-group;
             }
             tfoot {
             display: table-footer-group;
             }
             button {
             display: none;
             }
             }

             .header {
              position: fixed;
              height:100px;
              top: 0;
              }
              .footer {
                position: fixed;
                height:100px;
                bottom:0;
              }
             .content{
               padding-left: 2rem;
               padding-right: 2rem;
             }
             .grid-container {
             display: grid;
             row-gap: 3px;
             grid-template-columns: repeat(4, 200px);
             }
             .p1 {
             font-family: "Times New Roman", Times, serif;
             }
             .grid-item {
             padding: 3px;
             word-wrap: break-word;
             }

             .grid-item1 {
              margin-right: -2px;
              text-align: left;
             }
             
             #bg-text
             {
             color:lightgrey;
             font-size:100px;
             transform:rotate(300deg);
             -webkit-transform:rotate(300deg);
             }
              .empty-footer {
              height:100px
              }
              .empty-header{
                height:140px
              }
              table {
                border-collapse: collapse;
                width: 100%;
            }
    
            .styled-table th,
            .styled-table td {
                border: 1px solid black;
                padding: 8px;
                text-align: left;
            }
            .container {
              display: flex;
          }
          
          .left-panel {
              width: 40%;
              padding: 20px;
              background-color: #f0f0f0;
              height: 45vh;
              border: 1px solid #ccc; 
          }
          
          .right-panel {
            width: 60%;
            padding: 20px;
            background-color: #e0e0e0;
            height: 45vh;
            border: 1px solid #ccc;
            display: flex;
            justify-content: space-between;
        }
          .signature {
           margin-top: 42vh;
            display: flex;
            justify-content: flex-end;
            margin-right: -10px;
        }
        .followup{
         margin-top: 42vh;
          display: flex;
          justify-content: flex-start;
          margin-left: -500px; 

        }

          </style>
       </head>
       <body>
       <table>
          <thead>
             <tr>
                <th>
                   <td>
                      <div class="empty-header"></div>
                   </td>
                </th>
             </tr>
          </thead>
          <tbody>
             <tr>
                <td>
                   <div class="content">
                      <div>
                         <div class="grid-container ; p1">
                            <div class="grid-item">Date</div>
                            <div class="grid-item1">:&nbsp${
                              dd + "/" + mm + "/" + yyyy
                            }</div>
                            <div class="grid-item">Department</div>
                            <div class="grid-item1">:&nbsp${
                              selectedDoctors?.departmentName === undefined ||
                              selectedDoctors?.departmentName === null
                                ? "--"
                                : selectedDoctors?.departmentName
                            }</div>
                            <div class="grid-item">Patient Name</div>
                            <div class="grid-item1">:&nbsp${
                              ApiData?.customerInfo?.fullName
                            }</div>
                            <div class="grid-item">Doctor</div>
                            <div class="grid-item1">:&nbsp${
                              selectedDoctors?.doctorName !== undefined ||
                              selectedDoctors?.doctorName !== null
                                ? selectedDoctors?.doctorName
                                : "--"
                            }</div>
                            <div class="grid-item">UHID</div>
                            <div class="grid-item1">:&nbsp${
                              ApiData?.customerInfo?.appUserDisplayId
                            }</div>
                            <div class="grid-item">Registration No.</div>
                            <div class="grid-item1">:&nbsp${
                              selectedDoctors?.registrationNo
                                ? selectedDoctors?.registrationNo !==
                                    undefined ||
                                  selectedDoctors?.registrationNo !== null
                                  ? selectedDoctors?.registrationNo
                                  : "--"
                                : "--"
                            }</div>
                            <div class="grid-item">Age / Gender </div>
                            <div class="grid-item1">:&nbsp${dobInEpochToAge(
                              dateNew(ApiData?.customerInfo?.dobInEpoch)
                            )}/ ${ApiData?.customerInfo?.gender}
                            </div>
                            <div class="grid-item">Qualification</div>
                            <div class="grid-item1">:&nbsp${
                              selectedDoctors?.qualification
                                ? selectedDoctors?.qualification !== null ||
                                  selectedDoctors?.qualification !== undefined
                                  ? selectedDoctors?.qualification
                                  : "--"
                                : "--"
                            }</div>
                            <div class="grid-item1">Consulation Timing</div>
                            <div class="grid-item1">:&nbsp${
                              appointmentSlotTime
                                ? appointmentSlotTime
                                : `${
                                    new Date().getHours() % 12 || 12
                                  }:${new Date()
                                    .getMinutes()
                                    .toString()
                                    .padStart(2, "0")} ${
                                    new Date().getHours() >= 12 ? "PM" : "AM"
                                  }`
                            }</div>                         </div>
                      </div>
                   </div>
                </td>
             </tr>
          </tbody>
          
       </table>
      
    
    </body>
    
    </html>
    `;
    let finalTemplate = html;

    document.body.innerHTML = finalTemplate;

    const iframe: any = document.createElement("iframe");
    iframe.style.display = "none";

    document.body.appendChild(iframe);

    const iframeDocument =
      iframe.contentDocument || iframe.contentWindow.document;
    iframeDocument.open();
    iframeDocument.write(finalTemplate);
    iframeDocument.close();

    // Wait for the iframe's content to load
    iframe.addEventListener("load", () => {
      iframe.contentWindow.addEventListener("afterprint", () => {
        location.reload();
      });
      iframe.contentWindow.print();
    });

    iframe.addEventListener("error", () => {
      document.body.removeChild(iframe);
      console.error("Failed to load the print template.");
    });
  };

  async function handleDoctorChange(val: any): Promise<any[]> {    
    if (val && val.length >= 3) {
      let result: any = await referralService.listDoctors(val);
      let referrals: any = result?.data?.data || [];
      if (referrals.length > 0) {
        referrals = referrals.map((item: any) => {
          return { label: item.user_metadata.fullName, value: item.resourceId };
        });
      }
      setData([...result?.data?.data]);
      return [...referrals];
    } else {
      setData([]);
      return [];
    }
  };

  function handlePrescribedDocSelection(val: any) {
    setPrescribedDoc(val);
    if (val) {
      let context: any = data.find((child: any) => child.resourceId === val.value);
      let prescribedInfo = {
        doctorId: context?.resourceId ? context?.resourceId : "",
        doctorName: context?.user_metadata?.fullName
          ? context?.user_metadata?.fullName
          : context?.lastName
          ? context?.firstName + " " + context?.lastName
          : context?.firstName,
        doctorDisplayId: context?.resourceDisplayId
          ? context?.resourceDisplayId
          : "",
      };
      ApiData.prescribedInfo = prescribedInfo;
    } else {
      ApiData.prescribedInfo = {};
    }
  }

  return (
    <>
      <div>
        {alertMessageForDiscount && (
          <AlertMesseages
            open={alertMessageStatusForDisocunt}
            setOpen={setAlertMessageStatusForDisocunt}
            message={alertMessageForDiscount}
          />
        )}
      </div>
      <div className="py-4 px-2 border-b w-full ">
        <div className="w-max grid grid-cols-4 text-center gap-4 items-center">
          <div className="flex flex-col gap-1 items-start">
            <label htmlFor="prescribedDoc" className="text-md font-semibold">Prescribed/ Advised Doctor</label>
            <DebounceSelect id="prescribedDoc" className="text-left w-60" noFoundContent={"No Doctors Found"}
              value={prescribedDoc}
              placeholder={"Search and Select a Doctor"}
              fetchOptions={handleDoctorChange}
              allowClear
              disabled={(ApiData?.orderType === MedexOrderType.CUSTOM &&
                    ApiData?.status === MedexOrderStatus.OPEN) ||
                  ApiData?.status === MedexOrderStatus.CLOSED ||
                  ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                  ApiData?.status === MedexOrderStatus.CANCELLED ||
                  ApiData?.status ===
                    MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                  disabled}
              onChange={(newValue) => handlePrescribedDocSelection(newValue)}
              onClear={() => setPrescribedDoc(null)}
              debounceTimeout={500} />
          </div>
          <div className="flex flex-col gap-1 items-start">
            <label className="text-md font-semibold" htmlFor="sourceOfAwareness">Source of Awareness</label>
            <Select id="sourceOfAwareness" allowClear value={ApiData?.sourceOfAwareness?.awarenessSourceName || null} className="w-60 text-left" onChange={(e) => sourceOfAwareness(e)} disabled={
                  (ApiData?.orderType === MedexOrderType.CUSTOM &&
                    ApiData?.status === MedexOrderStatus.OPEN) ||
                  ApiData?.status === MedexOrderStatus.CLOSED ||
                  ApiData?.status === MedexOrderStatus.SELFCREDIT ||
                  ApiData?.status === MedexOrderStatus.CANCELLED ||
                  ApiData?.status ===
                    MedexOrderStatus.CANCELLED_WITH_VALUE_TRANSFER ||
                  disabled
                } placeholder="Select Source Of Awareness">
                  {sourceOfAwarenessList?.map(
                  (awarenessOptionsData: any, idx: any) => (
                    <Select.Option
                      key={idx}
                    >
                      {awarenessOptionsData}
                    </Select.Option>
                  )
                )}
              </Select>
          </div>
          {ApiData?.status === MedexOrderStatus?.CLOSED &&
          ApiData?.lineItems?.filter(
            (objItems: any) =>
              objItems?.itemType === Sku_Type?.CONSULTATION ||
              objItems?.itemType === Sku_Type?.PROCEDURE ||
              (objItems?.inclusions?.length > 0 &&
                objItems?.inclusions?.filter(
                  (objInc: any) =>
                    objInc?.itemType === Sku_Type?.CONSULTATION ||
                    objInc?.itemType === Sku_Type?.PROCEDURE
                ))
          )?.length > 0 ? (
            <>
              <div className="col-span-1 py-4 px-4 sm:grid sm:grid-cols-1 sm:gap-8 sm:items-start font-bold">
                Consulting Doctor(s) :
              </div>
              <div className="py-4 col-span-1 sm:grid sm:grid-cols-1 sm:gap-4 sm:items-start font-bold">
                <div className="sm:col-span-1">
                  <select onChange={(e) => consultingDoctorHandler(e)} className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm">
                    <option value="none" hidden>
                      -- Select --
                    </option>
                    {ApiData?.lineItems?.map((objItems: any) => {
                      if (
                        objItems?.itemType === Sku_Type?.PACKAGE ||
                        objItems?.itemType === Sku_Type?.PROHEALTH_PACKAGE
                      ) {
                        return objItems?.inclusions
                          ?.filter(
                            (objInclusns: any) =>
                              (objInclusns?.itemType ===
                                Sku_Type?.CONSULTATION ||
                                objInclusns?.itemType ===
                                  Sku_Type?.PROCEDURE) &&
                              objInclusns?.careProviderInfo?.careProviderId
                                ?.length > 0
                          )
                          ?.map((objIncs: any) => (
                            <option
                              className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                              key={objIncs?.careProviderInfo?.careProviderId}
                              value={objIncs?.careProviderInfo?.careProviderId}
                            >
                              {objIncs?.careProviderInfo?.careProviderName}
                            </option>
                          ));
                      } else if (
                        objItems?.itemType !== Sku_Type?.PACKAGE &&
                        (objItems?.itemType === Sku_Type?.CONSULTATION ||
                          objItems?.itemType === Sku_Type?.PROCEDURE)
                      ) {
                        return (
                          <option
                            className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                            key={objItems?.careProviderInfo?.careProviderId}
                            value={objItems?.careProviderInfo?.careProviderId}
                          >
                            {objItems?.careProviderInfo?.careProviderName}
                          </option>
                        );
                      }
                      return null; // Add this to handle other cases or return nothing if conditions are not met
                    })}
                    {/* {consultingDoctors?.flat()?.map((objConsult: any, idx: any) => (
                      <option
                        className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                        key={objConsult?.itemId}
                        value={objConsult?.careProviderInfo?objConsult?.careProviderInfo?.careProviderId:objConsult?.itemId}
                      >
                        {objConsult?.careProviderInfo?objConsult?.careProviderInfo?.careProviderName:objConsult?.itemName}
                      </option>))} */}
                  </select>
                </div>
              </div>
              {loading ? (
                <Loader loading={loading} />
              ) : PrescriptionButtonEnable ? (
                <div className="col-span-1 sm:grid sm:grid-cols-1 sm:gap-8 sm:items-start font-bold">
                  <div>
                    <div>
                      <button
                        className="m-4 p-4 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600 mb-10 mr-20 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        onClick={() => printAll()}
                      >
                        Prescription
                      </button>
                    </div>
                  </div>
                </div>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}

export default PrescribedDoctor;
