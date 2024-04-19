import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import radiologyService from "../../services/radiology.service";
import style from "../Billing/Billing.module.css";
import { dateNew } from "../Billing/ReUsableFunctions";
import { RadiologyStatus, medexRadiologyStatus } from "../../models/MedexOrder";
import Notes from "./Notes";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import Router from "next/router";
import Loader from "./Loader";
import AlertMesseages from "../Billing/AlertMesseages";

function StatusActionCenter({
  radiologyData,
  openCommentBox,
  setOpenCommentBox,
  getDiagnosisItems,
  updateRadiologyData,
  apiBody,
  loading,
  setLoading

}: any) {
  const [nextPossibleEvents, setNextPossibleEvents] = useState([]);
  const [machineAccess, setMachineAccess] = useState<any>();
  const [access, setAccess] = useState(true);
  const [subStatusArray, setSubStatusArray] = useState<any>([]);
  const [updateStatusVisible, setUpdateStatusVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<any>("")
  const [subStatusState, setSubStatusState] = useState();
  const [rejectReason, setRejectReason] = useState("");
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const getScopes = useAppSelector((state: any) => state?.preferences);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(getScopes, "getScopesgetScopes");
  const getNextPossibleEvents = async () => {
    let events = [];
    try {
      const getNextEvents: any = await radiologyService.nextEvents(
        radiologyData?.status
      );
      events = getNextEvents?.data?.nextEvents;
    } catch (error) {
      console.log(error);
    }
    setNextPossibleEvents(events);
    if (getScopes?.length > 0) {
      let userPreferences = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );

      console.log(
        userPreferences?.preferenceInfo?.radiologyActions?.config
          ?.isRadiologyUpdateStatusEnable,
        `userPreferencesradiology`
      );
      setUpdateStatusVisible(
        userPreferences?.preferenceInfo?.radiologyActions?.config
          ?.isRadiologyUpdateStatusEnable
      );
      //   events?.map((event:any) => {
      //     navPreferences?.map((scopes: any) => {
      //       console.log(medexRadiologyStatus(scopes?.key),scopes?.value, `navPreferences222`)

      //       if (event === medexRadiologyStatus(scopes?.key) && scopes?.value) {
      //         scopesToDisplay.push(event);
      //       }
      //     });
      //   });
      //   setNextPossibleEvents(scopesToDisplay)
      //   console.log(scopesToDisplay, `navPreferences1234`)
    }
  };

  useEffect(() => {
    getNextPossibleEvents();
    getReportAccess();
  }, [radiologyData]);

  useEffect(() => {
    setNextPossibleEvents([])
    getNextPossibleEvents();
  }, [openCommentBox])


  console.log("OpenCommentBox-123", apiBody);
  const getAgeFromEpoch = (dob: any) => {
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

      if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${monthAge == -1 ? 11 : monthAge
        }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };
  console.log(loggedInUser?.signUrl, "signUrl")
  const closebox = () => {
    setOpenCommentBox(false);
  }
  const updateStatus = async (e: any) => {
    if (e.target.value === RadiologyStatus?.REPORT_DRAFTED && radiologyData?.reportNotes?.length === 0) {
      setAlertMessage(() => 'Please choose template before drafting...!');
      setOpen(() => true);
      const dropdownElement = document.getElementById('reportStatus') as HTMLSelectElement;
      dropdownElement.selectedIndex = 0;
      return;
    }
    e.preventDefault();
    setLoading(true);
    setOpenCommentBox(true);
    console.log(e.target.value, `123212`);
    const body = {
      status: apiBody?.status.toLowerCase(),
      event: e.target.value,
      subStatus : subStatusState
    };

    // await radiologyService
    //   .transition(body)
    //   .then((response: any) => {
    //     console.log("next response", response);
    //     toast.success(response?.data?.message);
    //   })
    //   .catch((err) => {
    //     const message = `Error Updating fulfillment status`;
    //     console.log(message, err);
    //     toast.error(message);
    //   });

    apiBody.status = e.target.value === RadiologyStatus?.CANCEL ? RadiologyStatus?.REPORT_CANCELLED : e.target.value;
    apiBody.subStatus = subStatusState;

    if (e.target.value !== RadiologyStatus?.CANCEL) {
      if (radiologyData?.status === RadiologyStatus.ASSIGNED_TO_DOCTOR) {
        apiBody.conductingDoctorInfo.signUrl = loggedInUser?.signUrl;
      }
    }

    console.log(apiBody?.conductingDoctorInfo?.signUrl, "apiBody.conductingDoctorInfo.signUrl")
    const statusLogSchema = {
      status: apiBody.status,
      subStatus: subStatusState,
      updatedAt: moment().unix(),
      updatedBy: loggedInUser?.user_metadata?.fullName,
      revertInfo: {
        revertedBy:
          e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? loggedInUser?.user_metadata?.fullName
            : "",
        revertedAt:
          e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? moment().unix()
            : "",
        revertRemarks: "",
        revertedTemplateInfo: {
          templateId:
            e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
              e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
              ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.noteId
              : "",
          // templateName: apiBody.reportNotes[apiBody.reportNotes.length-1]?.noteId,
          templateContent:
            e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
              e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
              ? apiBody.reportNotes[apiBody.reportNotes.length - 1]?.notes
              : "",
        },
        revertType:
          e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
            e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
            ? e.target.value === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM
              ? "addendum"
              : "amendment"
            : "",
      },
    };
    apiBody?.statusLog.push({ ...statusLogSchema });

    // if (radiologyData?.status === RadiologyStatus.PATIENT_ARRIVED && !radiologyData?.reportNotes?.length){

    // }
    // getNextPossibleEvents();
    setLoading(false);
  };
  const getReportAccess = async () => {
    await radiologyService
      .machineMetaInfo(radiologyData?.status)
      .then((response: any) => {
        console.log("meta data response", response?.data?.metaData);
        setMachineAccess(response?.data?.metaData?.reportAccess);
        if (
          response?.data?.metaData?.reportAccess === "provider" &&
          apiBody?.conductingDoctorInfo?.conductedById ===
          loggedInUser?.resourceId
        ) {
          setAccess(true);
        } else {
          setAccess(false);
        }
        toast.success(response?.data?.message);
      })
      .catch((err) => {
        const message = `Error getting Meta Data `;
        console.log(message, err);
        toast.error(message);
      });
  };

  const updatingSubStatus = (e: any, item: any) => {
    const selectedOption = {
      sampleCollectionItemId: item?.sampleCollectionItemId,
      status: item?.status,
      subStatus: e.target.value,
    };
    console.log(e?.target?.value, "apiBody.conductingDoctorInfo.signUrl")

    const existingItemIndex = subStatusArray.findIndex(
      (option: any) =>
        option.sampleCollectionItemId === selectedOption.sampleCollectionItemId
    );

    if (existingItemIndex !== -1) {
      // Update the status of the existing item
      const updatedOptions = [...subStatusArray];
      updatedOptions[existingItemIndex].status = selectedOption.status;
      updatedOptions[existingItemIndex].subStatus = e.target.value;
      setSubStatusArray(updatedOptions);
    } else {
      // Add a new item to the array
      // radiologyData.push([radiologyData,selectedOption]);
      setSubStatusArray([...subStatusArray, selectedOption]);
    }

    apiBody.subStatus = e.target.value;
    setSubStatusState(e.target.value);

    const statusLogSchema = {
      subStatus: apiBody.subStatus,
      updatedAt: moment().unix(),
      updatedBy: loggedInUser?.user_metadata?.fullName,
    };
    apiBody?.statusLog.push({ ...statusLogSchema });

    console.log(statusLogSchema, apiBody, "apiBody.conductingDoctorInfo.signUrl")
  };

  const saveSubstatus = async() => {
    let radiologyData = apiBody;
    await radiologyService
      .addRadiologyReport({ radiologyData })
      .then((response: any) => {
        console.log("next response", response);
        const message = "Updated Successfully";
        toast.success(message);
      })
      .catch((err) => {
        const message = `Error Updating report status`;
        console.log(message, err);
        toast.error(message);
      });
  }

  console.log(loggedInUser, apiBody, "machineAccessmachineAccess");
  console.log(access, "technicianAccess");

  return (
    <div className="border-b border-gray-200 " >
      <div className="border-b border-gray-200 p-2">
        <div className="px-2">
          <div className="pr-8 grid grid-cols-1 gap-y-4 sm:grid-cols-5">
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">Status</dt>
              <dd className="mt-1 text-sm text-secondary-900">
                <span
                  className={
                    radiologyData?.status === RadiologyStatus.PENDING
                      ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                      : radiologyData?.status === RadiologyStatus.REPORT_CANCELLED || radiologyData?.status === RadiologyStatus.CANCEL
                        ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                        : radiologyData?.status === RadiologyStatus.PATIENT_ARRIVED
                          ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                          : radiologyData?.status === RadiologyStatus.REPORT_DRAFTED
                            ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                            : radiologyData?.status ===
                              RadiologyStatus.REPORT_SIGNED_OFF
                              ? "bg-green-200 text-green-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : radiologyData?.status ===
                                RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                                radiologyData?.status ===
                                RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
                                ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                  }
                >
                  {radiologyData?.status === RadiologyStatus?.CANCEL ? RadiologyStatus?.REPORT_CANCELLED : radiologyData?.status}
                </span>
              </dd>
            </div>

            <div className="pl-12 sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Visit Id
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.orderInfo?.visitDisplayId
                  ? radiologyData?.orderInfo?.visitDisplayId
                  : "--"}
              </dd>
            </div>
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Bill No
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.orderInfo?.orderBillId
                  ? radiologyData?.orderInfo?.orderBillId
                  : "--"}
              </dd>
            </div>

            {/* {access === true &&
            RadiologyStatus?.ASSIGNED_TO_DOCTOR === radiologyData?.status ? (
              <div className="sm:col-span-1">
                <select
                  className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
                  onChange={(e) => updateStatus(e)}
                >
                  <option key={0} value="" hidden>
                    Update Status
                  </option>
                  {nextPossibleEvents?.map((event: any, idx: any) => (
                    <option key={event} value={event}>
                      {event}
                    </option>
                  ))}
                </select>
              </div>
            ) : access === false &&
              RadiologyStatus?.ASSIGNED_TO_DOCTOR !== radiologyData?.status ? (
              <div className="sm:col-span-1">
                <select
                  className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
                  onChange={(e) => updateStatus(e)}
                >
                  <option key={0} value="" hidden>
                    Update Status
                  </option>
                  {nextPossibleEvents?.map((event: any, idx: any) => (
                    <option key={event} value={event}>
                      {event}
                    </option>
                  ))}
                </select>
              </div>
            ) : null} */}

            <div className="flex">
            {radiologyData?.status  ?
              <div className="sm:col-span-1">
                <button
                  onClick={() => saveSubstatus()}
                  type="button"
                  className="float inline-flex -ml-[7rem] items-center p-1  border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </button>
              </div>
              : null }
              {
                <div>
                  {radiologyData?.status == "pending" || radiologyData?.status == "patient_arrived" || radiologyData?.status == "report_drafted" ? (
                    <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                      <div className="-ml-[5rem] -mt-[1rem]">
                        <select
                          className="w-74 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                          name="substatus"
                          defaultValue={radiologyData?.subStatus}
                          id="substatus"
                          onChange={(e) =>
                            updatingSubStatus(e, radiologyData)
                          }
                        >
                          <option selected>
                            Select Substatus
                          </option>
                          <option value="Customer didnot turn up">
                            Customer Did not Turn-Up
                          </option>
                          <option value="Customer Biologically not ready">
                            Customer Biologically Not ready
                          </option>
                          <option value="Machine Issue">
                            Machine Issue
                          </option>
                          <option value="Customer Consented">
                            Customer Consented
                          </option>
                          <option value="Machine/Equipment Down">
                            Machine / Equipment Down
                          </option>
                        </select>
                      </div>
                    </td>
                  ) : null}
                  {console.log(radiologyData, "radiologyData")}
                  {/* {radiologyData?.status == "cancelled" ? (
                    <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                      <div className="-ml-[5rem] -mt-[1rem]">
                        <select
                          className="w-74 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                          name="substatus"
                          defaultValue={radiologyData?.subStatus}
                          id="substatus"
                          // label="Type Product"
                          onChange={(e) =>
                            updatingSubStatus(e, radiologyData)
                          }
                        >
                          <option selected>
                            Select Substatus
                          </option>
                          <option value="Customer Consented">
                            Customer Consented
                          </option>
                          <option value="Machine/Equipment Down">
                            Machine / Equipment Down
                          </option>
                        </select>
                      </div>
                    </td>
                  ) : null} */}
                  {/* {radiologyData?.status == "sample collected" ? (
                    <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                      Completed
                    </td>
                  ) : null}
                  {radiologyData?.status == "sample transferred" ? (
                    <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                      Transferred
                    </td>
                  ) : null} */}
                </div>
              }
              {updateStatusVisible ? (

                <div>
                  {(access === true &&
                    (RadiologyStatus?.ASSIGNED_TO_DOCTOR ===
                      radiologyData?.status ||
                      RadiologyStatus?.REPORT_SIGNED_OFF ===
                      radiologyData?.status)) ||
                    (access === false &&
                      RadiologyStatus?.ASSIGNED_TO_DOCTOR !==
                      radiologyData?.status &&
                      RadiologyStatus?.REPORT_SIGNED_OFF !==
                      radiologyData?.status) ? (

                    <div className="sm:col-span-1">
                      {console.log(access, "access")}
                      {loading ? (
                        <Loader />
                      ) : (
                        <select id="reportStatus"
                          className="z-10 cursor-pointer text-sm bg-white divide-y divide-gray-100 rounded-lg shadow w-64 dark:bg-gray-700"
                          onChange={(e) => updateStatus(e)}
                        >
                          <option key={0} value="" hidden>
                            Select status
                          </option>
                          {nextPossibleEvents?.map((event: any, idx: any) => (
                            <option key={event} value={event}>
                              {event}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  ) : null}
                </div>

              ) : null}
            </div>

          </div>
        </div>
      </div>

      <div className="bg-surface">
        <div className=" px-4 py-4">
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-4">
            <div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Customer
                </dt>
                <dd className="mt-1 text-sm text-secondary-900">
                  {radiologyData?.customerInfo?.fullName
                    ? radiologyData?.customerInfo?.fullName
                    : "--"}{" "}
                  (
                  {getAgeFromEpoch(
                    dateNew(radiologyData?.customerInfo?.dobInEpoch)
                  )}{" "}
                  |{" "}
                  {radiologyData?.customerInfo?.gender
                    ? radiologyData?.customerInfo?.gender
                    : "--"}
                  )
                </dd>

              </div>
              <div className=" grid grid-cols-6">
                {console.log(
                  "customer type handling",
                  radiologyData?.customerInfo?.appUserInfo?.fdeFeedback
                )}
                {radiologyData?.customerInfo?.appUserInfo?.fdeFeedback?.map(
                  (feedbackType: any, idx: any) =>
                    feedbackType?.isChecked === true ? (
                      <>
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip={feedbackType?.id}
                        >
                          <img
                            key={idx}
                            className="h-6 w-8 px-1"
                            src={feedbackType?.src}
                            alt="AHLL"
                          />
                        </div>
                      </>
                    ) : null
                )}
                <div>
                  {radiologyData?.customerInfo?.appUserInfo
                    ?.identificationDetails?.isCustomerInternational ? (
                    <>
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="International"
                      >
                        <img
                          className="h-6 w-8 px-1"
                          src="/customerType/international.png"
                          alt="AHLL"
                        />
                      </div>
                    </>
                  ) : radiologyData?.customerInfo?.appUserInfo
                    ?.identificationDetails?.isCustomerDomestic ? (
                    <>
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="Domestic"
                      >
                        <img
                          className="h-6 w-8 px-1"
                          src="/customerType/domestic.png"
                          alt="AHLL"
                        />
                      </div>
                    </>
                  ) : null}
                </div>
                {radiologyData?.customerInfo?.appUserInfo?.identificationDetails
                  ?.isCustomerMlc ? (
                  <>
                    <div
                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="MLC"
                    >
                      <img
                        className="h-6 w-8 px-1"
                        src="/customerType/mlc.png"
                        alt="AHLL"
                      />
                    </div>
                  </>
                ) : null}
                {radiologyData?.customerInfo?.appUserInfo?.identificationDetails
                  ?.isCustomerVip ? (
                  <div className="flex-shrink-0 flex items-center">
                    <div
                      className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="VIP"
                    >
                      <img
                        className="h-6 w-8 px-1 mr-8"
                        src="/customerType/vip.png"
                        alt="AHLL"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
            {/* <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.customerInfo?.appUserDisplayId
                  ? radiologyData?.customerInfo?.appUserDisplayId
                  : "--"}
              </dd>
            </div> */}
            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Customer Identifier
              </dt>
              <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
                <button
                  onClick={() =>
                    Router.push(
                      `/customer/${radiologyData?.customerInfo?.medexUID}`
                    )
                  }
                >
                  {radiologyData?.customerInfo?.appUserDisplayId
                    ? radiologyData?.customerInfo?.appUserDisplayId
                    : "--"}
                </button>
              </dd>
            </div>

            <div className="sm:col-span-1 ">
              <dt className="text-sm font-medium text-secondary-500">
                Contact Info
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                +91{" "}
                {radiologyData?.customerInfo?.phone
                  ? radiologyData?.customerInfo?.phone
                  : "--"}{" "}
                {/* <span className="lg:break-all">
                  {radiologyData?.customerInfo?.email
                    ? radiologyData?.customerInfo?.customerInfo
                        ?.email
                    : "--"}
                </span> */}
              </dd>
            </div>

            <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Address
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.customerInfo?.address
                  ? radiologyData?.customerInfo?.address
                  : "--"}
              </dd>
            </div>
            {/* <div className="sm:col-span-1">
              <dt className="text-sm font-medium text-secondary-500">
                Department
              </dt>
              <dd className="mt-1 text-sm text-secondary-900">
                {radiologyData?.departmentInfo?.departmentName
                  ? radiologyData?.departmentInfo?.departmentName
                  : "--"}
              </dd>
            </div> */}
          </div>
        </div>
      </div>
      <Notes
        open={openCommentBox}
        closebox={closebox}
        setOpen={setOpenCommentBox}
        setRejectReason={setRejectReason}
        apiBody={apiBody}
        radiologyData={radiologyData}
        // setApiBody={setApiBody}
        updateRadiologyData={updateRadiologyData}
      // rejectDiscount={rejectDiscount}
      />
      <AlertMesseages
        open={open}
        setOpen={setOpen}
        message={alertMessage}
      />
    </div>
  );
}

export default StatusActionCenter;
