// //@ts-nocheck

// import React, { useEffect, useState } from "react";
// import cardiologyService from "../../services/cardiology.service";
// import ActionCentre from "./ActionCentre";
// import CustomerInfo from "./CustomerInfo";
// import TestInfo from "./TestInfo";
// import router from "next/router";
// import { useAppSelector } from "../../redux/hooks";
// import ordersService from "../../services/orders.service";
// import {
//   MedexDiagnosisStatus,
//   CardiologyStatus,
// } from "../../models/MedexOrder";
// import StatusActionCenter from "./StatusActionCenter";
// import TemplatesInfo from "./TemplatesInfo";
// import TemplateEditLog from "./TemplateEditLog";
// import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
// import { CardiologyReportSchema } from "../../schemaFiles/cardiologySchema";
// import { toast } from "react-toastify";
// import TestInfoSCM from "./TestInfoSCM";
// import blobService from "../../services/blob.service";
// import { dobInEpochToAge } from "../../utilities/commons";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import moment from "moment";
// import { PREFERENCE_TYPES } from "../../constants";
// import ahllCustomerReports from "../../services/reports.service";
// import { REPORT_TYPE } from "../../constants/index";
// import emrService from "../../services/emr.service";
// import Model from "../Billing/model";
// import AlertMesseages from "../Billing/AlertMesseages";
// import iamService from "../../services/iam.service";

// function Cardiology() {
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [facilityId, setFacilityId] = useState(
//     loggedInUser?.decodedTokenInfo?.facility?.facilityId
//   );
//   const [openCommentBox, setOpenCommentBox] = useState(false);
//   const [cardiologyData, setCardiologyData] = useState<any>();
//   const [reversedReportNotes, setReversedReportNotes] = useState<any>();
//   const [reportBlobUrl, setReportBlobUrl] = useState({});
//   const [finalReport, setFinalReport] = useState("");
//   const [logo, setLogo] = useState<any>();
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const [openDocModal, setOpenDocModal] = useState(false);
//   const [hideScmTestInfo, setHideScmTestInfo] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
//   const [disableSaveButton, setDisableSaveButton] = useState(false);
//   const [reportStatus, setReportStatus] = useState(null);
//   const [openModal, setOpenModal] = useState(false);
//   const [open, setOpen] = useState(false);
//   const [alertMessage, setAlertMessage] = useState<any>("")
//   const [isPacsRequired, setIsPacsRequired] = useState(router?.query?.isRequired ? router?.query?.isRequired : false);
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   const getAhllAppScopes = () => {
//     let cardiologyPreferences = userPreferences?.find(
//       (AllScopes: any) =>
//         AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//     );
//     // console.log(cardiologyPreferences, `cardiologyPreferencess`);
//     setOneHubUserPreferences(cardiologyPreferences);
//     if (userPreferences?.length > 0) {
//       let Logo = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
//       );
//       setLogo(Logo);
//     }
//   };
//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);

//   const apiBody = CardiologyReportSchema;

//   const getDiagnosisItems = async (reportId: any) => {
//     let filters: any = {};
//     filters["reportId"] = router?.query?.reportId;
//     const getData = await cardiologyService.cardiologyTestByReportId(reportId);
//     // console.log("getData444455", getData);
//     setCardiologyData({ ...getData });
//     (apiBody.clientId = getData?.clientId),
//       (apiBody.reportId = reportId),
//       (apiBody.status = getData?.status);
//     apiBody.conductingDoctorInfo = getData?.conductingDoctorInfo;
//     apiBody.customerInfo = getData?.customerInfo;
//     apiBody.departmentInfo = getData?.departmentInfo;
//     apiBody.facilityInfo = getData?.facilityInfo;
//     apiBody.fulfillmentDisplayId = getData?.fulfillmentDisplayId;
//     apiBody.fulfillmentId = getData?.fulfillmentId;
//     apiBody.group = getData?.group;
//     apiBody.subStatus = getData?.subStatus;
//     apiBody.orderInfo = getData?.orderInfo;
//     apiBody.reportDocuments = getData?.reportDocuments;
//     apiBody.reportImages = getData?.reportImages;
//     apiBody.isPacsRequired = getData?.isPacsRequired;
//     apiBody.Req_Proc_Priority = getData?.Req_Proc_Priority;
//     apiBody.pacsStatus = getData?.pacsStatus;
//     apiBody.reportNotes = getData?.reportNotes?.length
//       ? getData?.reportNotes
//       : [];
//     apiBody.serviceType = getData?.serviceType;
//     apiBody.statusLog = getData?.statusLog;
//     apiBody.subGroup = getData?.subGroup;
//     apiBody.technicianNotes = getData?.technicianNotes;
//     apiBody.testCode = getData?.testCode;
//     apiBody.testId = getData?.testId;
//     apiBody.testName = getData?.testName;
//     apiBody.testDisplayId = getData?.testDisplayId;
//     apiBody.testType = getData?.testType;
//     apiBody.requiredFilms = getData?.requiredFilms;
//     apiBody.suggestedScmItems = getData?.suggestedScmItems
//       ? getData?.suggestedScmItems
//       : [];
//     apiBody.scmItemsUsed = getData?.scmItemsUsed ? getData?.scmItemsUsed : [];
//     apiBody.isProHealth = getData?.isProHealth;
//     setReportStatus(() => getData?.status);
//     // console.log("apiBodyapiBody", getData?.reportNotes, apiBody?.reportNotes);
//     if (getData?.reportNotes?.length > 0) {
//       let reportNotes: any = getData?.reportNotes;
//       setReversedReportNotes([...reportNotes]?.reverse());
//     }
//     if (getData?.isPacsRequired && (getData?.isPacsRequired?.toLowerCase() === "true" || getData?.isPacsRequired === true)) {
//       setIsPacsRequired(() => getData?.isPacsRequired);
//     }
//     if (getData?.conductingDoctorInfo?.conductedById) {
//       if (
//         getData?.conductingDoctorInfo?.conductedById ===
//         loggedInUser?.resourceId
//       ) {
//         setHideScmTestInfo(true);
//       } else {
//         setHideScmTestInfo(false);
//       }
//     } else {
//       setHideScmTestInfo(false);
//     }
//   };



//   useEffect(() => {
//     setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//     getDiagnosisItems(router?.query?.reportId);
//     if (apiBody?.conductingDoctorInfo?.conductedById) {
//       getDoctorInfo();
//     }
//   }, [router?.query?.reportId, loggedInUser]);

//   const getDoctorInfo = async () => {
//     let ResourceInfoFromEMRSchema: any;
//     await iamService.getSignature(apiBody?.conductingDoctorInfo?.conductedById).then((objDoc: any) => {
//       if (objDoc?.data?.resource?.length > 0) {
//         ResourceInfoFromEMRSchema = {
//           qualification: objDoc?.data?.resource?.qualification,
//           registrationId: objDoc?.data?.resource?.registrationId,
//           fullName: objDoc?.data?.resource?.user_metadata?.fullName
//         };
//       }
//       // console.log(ResourceInfoFromEMRSchema, "ResourceInfoFromEMRSchema");
//       setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
//     });
//     // await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById).then((res) => {
//     //   // console.log(res?.data?.data, `ress===>1`)
//     //   if (res?.data?.data?.length > 0) {
//     //     let ResourceInfoFromEMRSchema: any = {};
//     //     res?.data?.data?.map(item => {
//     //       if (apiBody?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
//     //         ResourceInfoFromEMRSchema = {
//     //           qualification: item?.attributes?.qualification,
//     //           registrationId: item?.attributes?.registrationId,
//     //           fullName: item?.attributes?.fullName
//     //         }
//     //         setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
//     //         // console.log("ResourceInfoFromEMRSchema", ResourceInfoFromEMRSchema)
//     //       }
//     //     }
//     //     );
//     //   }
//     // })
//   }


//   const updateCardiologyData = async (e: any) => {
//     // console.log("cardiologyDatacardiologyData", cardiologyData, reportStatus, apiBody)
//     if (reportStatus === CardiologyStatus?.ASSIGNED_TO_DOCTOR) {
//       apiBody.status = reportStatus;
//       if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
//         setOpen(true);
//         setAlertMessage('Please select doctor and try again once.');
//         return;
//       }
//     }
//     else if (reportStatus === CardiologyStatus?.REPORT_SIGNED_OFF) {
//       apiBody.status = reportStatus;
//       if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
//         setOpen(true);
//         setAlertMessage('Please select doctor properly and try again once.');
//         return;
//       }
//     }
//     else if (apiBody?.status !== CardiologyStatus?.REPORT_CANCELLED) {
//       apiBody.status = reportStatus;
//     }
//     if (isPacsRequired === 'true' && reportStatus === CardiologyStatus?.PATIENT_ARRIVED && (apiBody?.Req_Proc_Priority === "" || apiBody?.Req_Proc_Priority === " " || apiBody?.Req_Proc_Priority === undefined || apiBody?.Req_Proc_Priority === null)) {
//       setOpen(true);
//       setAlertMessage('Please select Priority');
//       return;
//     }
//     setOpenModal(() => true);
//     setOpenCommentBox(false);
//     setOpenDocModal(false);
//     let cardiologyData = apiBody;
//     cardiologyData.isPacsRequired = cardiologyData?.isPacsRequired ? cardiologyData?.isPacsRequired : isPacsRequired;
//     // console.log(cardiologyData?.status, `changedStatus`);
//     try {
//       const response: any = await cardiologyService.addCardiologyReport({ cardiologyData });
//       if (response?.data?.Report === 'Please configure the modality and try again once') {
//         // const message = `Error Updating report status`;
//         // console.log(response?.data?.Report);
//         toast.error(response?.data?.Report);
//       } else {
//         // console.log("next response", response);
//         const message = "Updated Successfully";
//         toast.success(message);
//       }
//     }
//     catch (error) {
//       const message = `Error Updating report status`;
//       // console.log(message, err);
//       toast.error(message);
//     }


//     // console.log(
//     //   `cardiologyDatareport`,
//     //   cardiologyData
//     // );
//     await getDiagnosisItems(router?.query?.reportId);
//     setOpenModal(() => false);
//   };

//   // console.log(openCommentBox, apiBody, reportStatus, `OpenCommentBox`);
//   return (
//     <div>
//       <AlertMesseages
//         open={open}
//         setOpen={setOpen}
//         message={alertMessage}
//       />
//       <div>
//         <Model onClose={() => setOpenModal(false)} show={openModal} />
//       </div>
//       <StatusActionCenter
//         cardiologyData={cardiologyData}
//         openCommentBox={openCommentBox}
//         setOpenCommentBox={setOpenCommentBox}
//         getDiagnosisItems={getDiagnosisItems}
//         updateCardiologyData={updateCardiologyData}
//         apiBody={apiBody}
//         loading={loading}
//         setLoading={setLoading}
//         setReportStatus={setReportStatus}
//         setCardiologyData={setCardiologyData}
//         isPacs={isPacsRequired}
//       />
//       <TemplatesInfo
//         cardiologyData={cardiologyData}
//         apiBody={apiBody}
//         setCardiologyData={setCardiologyData}
//         reversedReportNotes={reversedReportNotes}
//         setReversedReportNotes={setReversedReportNotes}
//         setReportBlobUrl={setReportBlobUrl}
//         reportBlobUrl={reportBlobUrl}
//         finalReport={finalReport}
//         setFinalReport={setFinalReport}
//         openCommentBox={openCommentBox}
//         setOpenCommentBox={setOpenCommentBox}
//         updateCardiologyData={updateCardiologyData}
//         openDocModal={openDocModal}
//         setOpenDocModal={setOpenDocModal}
//         loading={loading}
//         setLoading={setLoading}
//         disableSaveButton={disableSaveButton}
//         setDisableSaveButton={setDisableSaveButton}
//         isPacs={isPacsRequired}
//       />

//       <div className="overflow-y-scroll lg:h-full">
//         <TemplateEditLog
//           cardiologyData={cardiologyData}
//           apiBody={apiBody}
//           reversedReportNotes={reversedReportNotes}
//           setCardiologyData={setCardiologyData}
//           setReversedReportNotes={setReversedReportNotes}
//           loading={loading}
//           setLoading={setLoading}
//           disableSaveButton={disableSaveButton}
//           setDisableSaveButton={setDisableSaveButton}
//         />
//       </div>
//       {/* {console.log("hideScmTestInfo", hideScmTestInfo)}
//       {hideScmTestInfo ? null : (
//         <TestInfoSCM
//           cardiologyData={cardiologyData}
//           setCardiologyData={setCardiologyData}
//           apiBody={apiBody}
//           setReversedReportNotes={setReversedReportNotes}
//         />
//       )} */}
//     </div>
//   );
// }

// export default Cardiology;


//@ts-nocheck

import React, { useCallback, useEffect, useState } from "react";
import cardiologyService from "../../services/cardiology.service";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import { CardiologyStatus } from "../../models/MedexOrder";
import StatusActionCenter from "./StatusActionCenter";
import TemplatesInfo from "./TemplatesInfo";
import TemplateEditLog from "./TemplateEditLog";
import TestInfoSCM from "./TestInfoSCM";
import { CardiologyReportSchema } from "../../schemaFiles/cardiologySchema";
import { toast } from "react-toastify";
import { PREFERENCE_TYPES } from "../../constants";
import Model from "../Billing/model";
import AlertMesseages from "../Billing/AlertMesseages";
import iamService from "../../services/iam.service";

const MemoStatusActionCenter = React.memo(StatusActionCenter);
const MemoTemplatesInfo = React.memo(TemplatesInfo);
const MemoTemplateEditLog = React.memo(TemplateEditLog);

function Cardiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [cardiologyData, setCardiologyData] = useState<any>();
  const [reversedReportNotes, setReversedReportNotes] = useState<any>();
  const [reportBlobUrl, setReportBlobUrl] = useState({});
  const [finalReport, setFinalReport] = useState("");
  const [logo, setLogo] = useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [openDocModal, setOpenDocModal] = useState(false);
  const [hideScmTestInfo, setHideScmTestInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] =
    useState<any>();
  const [disableSaveButton, setDisableSaveButton] = useState(false);
  const [reportStatus, setReportStatus] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<any>("");
  const [isPacsRequired, setIsPacsRequired] = useState(
    router?.query?.isRequired ? router?.query?.isRequired : false
  );
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  const getAhllAppScopes = useCallback(() => {
    const cardiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    setOneHubUserPreferences(cardiologyPreferences);
    if (userPreferences?.length > 0) {
      const LogoPref = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(LogoPref);
    }
  }, [userPreferences]);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [getAhllAppScopes, userPreferences]);

  const apiBody = CardiologyReportSchema;

  const getDoctorInfo = useCallback(async () => {
    let ResourceInfoFromEMRSchema: any;
    await iamService
      .getSignature(apiBody?.conductingDoctorInfo?.conductedById)
      .then((objDoc: any) => {
        if (objDoc?.data?.resource?.length > 0) {
          ResourceInfoFromEMRSchema = {
            qualification: objDoc?.data?.resource?.qualification,
            registrationId: objDoc?.data?.resource?.registrationId,
            fullName: objDoc?.data?.resource?.user_metadata?.fullName,
          };
        }
        setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
      });
  }, [apiBody?.conductingDoctorInfo?.conductedById]);

  const getDiagnosisItems = useCallback(
    async (reportId: any) => {
      const filters: any = {};
      filters["reportId"] = reportId;
      const getData = await cardiologyService.cardiologyTestByReportId(
        reportId
      );
      setCardiologyData({ ...getData });
      apiBody.clientId = getData?.clientId;
      apiBody.reportId = reportId;
      apiBody.status = getData?.status;
      apiBody.conductingDoctorInfo = getData?.conductingDoctorInfo;
      apiBody.customerInfo = getData?.customerInfo;
      apiBody.departmentInfo = getData?.departmentInfo;
      apiBody.facilityInfo = getData?.facilityInfo;
      apiBody.fulfillmentDisplayId = getData?.fulfillmentDisplayId;
      apiBody.fulfillmentId = getData?.fulfillmentId;
      apiBody.group = getData?.group;
      apiBody.subStatus = getData?.subStatus;
      apiBody.orderInfo = getData?.orderInfo;
      apiBody.reportDocuments = getData?.reportDocuments;
      apiBody.reportImages = getData?.reportImages;
      apiBody.isPacsRequired = getData?.isPacsRequired;
      apiBody.Req_Proc_Priority = getData?.Req_Proc_Priority;
      apiBody.pacsStatus = getData?.pacsStatus;
      apiBody.reportNotes = getData?.reportNotes?.length
        ? getData?.reportNotes
        : [];
      apiBody.serviceType = getData?.serviceType;
      apiBody.statusLog = getData?.statusLog;
      apiBody.subGroup = getData?.subGroup;
      apiBody.technicianNotes = getData?.technicianNotes;
      apiBody.testCode = getData?.testCode;
      apiBody.testId = getData?.testId;
      apiBody.testName = getData?.testName;
      apiBody.testDisplayId = getData?.testDisplayId;
      apiBody.testType = getData?.testType;
      apiBody.requiredFilms = getData?.requiredFilms;
      apiBody.suggestedScmItems = getData?.suggestedScmItems
        ? getData?.suggestedScmItems
        : [];
      apiBody.scmItemsUsed = getData?.scmItemsUsed ? getData?.scmItemsUsed : [];
      apiBody.isProHealth = getData?.isProHealth;
      setReportStatus(() => getData?.status);
      if (getData?.reportNotes?.length > 0) {
        const reportNotes: any = getData?.reportNotes;
        setReversedReportNotes([...reportNotes].reverse());
      }
      if (
        getData?.isPacsRequired &&
        (getData?.isPacsRequired?.toLowerCase() === "true" ||
          getData?.isPacsRequired === true)
      ) {
        setIsPacsRequired(() => getData?.isPacsRequired);
      }
      if (getData?.conductingDoctorInfo?.conductedById) {
        if (
          getData?.conductingDoctorInfo?.conductedById ===
          loggedInUser?.resourceId
        ) {
          setHideScmTestInfo(true);
        } else {
          setHideScmTestInfo(false);
        }
      } else {
        setHideScmTestInfo(false);
      }
    },
    [loggedInUser?.resourceId]
  );

  useEffect(() => {
    getDiagnosisItems(router?.query?.reportId);
    if (apiBody?.conductingDoctorInfo?.conductedById) {
      getDoctorInfo();
    }
  }, [router?.query?.reportId, loggedInUser, getDiagnosisItems, getDoctorInfo]);

  const updateCardiologyData = useCallback(
    async (e: any) => {
      if (reportStatus === CardiologyStatus?.ASSIGNED_TO_DOCTOR) {
        apiBody.status = reportStatus;
        if (
          !apiBody?.conductingDoctorInfo?.conductedByName ||
          apiBody?.conductingDoctorInfo?.conductedByName === "" ||
          apiBody?.conductingDoctorInfo?.conductedByName === undefined ||
          apiBody?.conductingDoctorInfo?.conductedByName === null ||
          !apiBody?.conductingDoctorInfo
        ) {
          setOpen(true);
          setAlertMessage("Please select doctor and try again once.");
          return;
        }
      } else if (reportStatus === CardiologyStatus?.REPORT_SIGNED_OFF) {
        apiBody.status = reportStatus;
        if (
          !apiBody?.conductingDoctorInfo?.conductedByName ||
          apiBody?.conductingDoctorInfo?.conductedByName === "" ||
          apiBody?.conductingDoctorInfo?.conductedByName === undefined ||
          apiBody?.conductingDoctorInfo?.conductedByName === null ||
          !apiBody?.conductingDoctorInfo
        ) {
          setOpen(true);
          setAlertMessage("Please select doctor properly and try again once.");
          return;
        }
      } else if (apiBody?.status !== CardiologyStatus?.REPORT_CANCELLED) {
        apiBody.status = reportStatus;
      }
      if (
        isPacsRequired === "true" &&
        reportStatus === CardiologyStatus?.PATIENT_ARRIVED &&
        (apiBody?.Req_Proc_Priority === "" ||
          apiBody?.Req_Proc_Priority === " " ||
          apiBody?.Req_Proc_Priority === undefined ||
          apiBody?.Req_Proc_Priority === null)
      ) {
        setOpen(true);
        setAlertMessage("Please select Priority");
        return;
      }
      setOpenModal(() => true);
      setOpenCommentBox(false);
      setOpenDocModal(false);
      const payload = apiBody;
      payload.isPacsRequired = payload?.isPacsRequired
        ? payload?.isPacsRequired
        : isPacsRequired;
      try {
        const response: any = await cardiologyService.addCardiologyReport({
          cardiologyData: payload,
        });
        if (
          response?.data?.Report ===
          "Please configure the modality and try again once"
        ) {
          toast.error(response?.data?.Report);
        } else {
          toast.success("Updated Successfully");
        }
      } catch (error) {
        toast.error(`Error Updating report status`);
      }
      await getDiagnosisItems(router?.query?.reportId);
      setOpenModal(() => false);
    },
    [
      getDiagnosisItems,
      isPacsRequired,
      reportStatus,
      router?.query?.reportId,
    ]
  );

  const handleCloseModal = useCallback(() => setOpenModal(false), []);

  return (
    <div>
      <AlertMesseages
        open={open}
        setOpen={setOpen}
        message={alertMessage}
      />
      <div>
        <Model onClose={handleCloseModal} show={openModal} />
      </div>
      <MemoStatusActionCenter
        cardiologyData={cardiologyData}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        getDiagnosisItems={getDiagnosisItems}
        updateCardiologyData={updateCardiologyData}
        apiBody={apiBody}
        loading={loading}
        setLoading={setLoading}
        setReportStatus={setReportStatus}
        setCardiologyData={setCardiologyData}
        isPacs={isPacsRequired}
      />
      <MemoTemplatesInfo
        cardiologyData={cardiologyData}
        apiBody={apiBody}
        setCardiologyData={setCardiologyData}
        reversedReportNotes={reversedReportNotes}
        setReversedReportNotes={setReversedReportNotes}
        setReportBlobUrl={setReportBlobUrl}
        reportBlobUrl={reportBlobUrl}
        finalReport={finalReport}
        setFinalReport={setFinalReport}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        getDiagnosisItems={getDiagnosisItems}
        updateCardiologyData={updateCardiologyData}
        openDocModal={openDocModal}
        setOpenDocModal={setOpenDocModal}
        loading={loading}
        setLoading={setLoading}
        disableSaveButton={disableSaveButton}
        setDisableSaveButton={setDisableSaveButton}
        isPacs={isPacsRequired}
      />

      <div className="overflow-y-scroll lg:h-full">
        <MemoTemplateEditLog
          cardiologyData={cardiologyData}
          apiBody={apiBody}
          reversedReportNotes={reversedReportNotes}
          setCardiologyData={setCardiologyData}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
          disableSaveButton={disableSaveButton}
          setDisableSaveButton={setDisableSaveButton}
        />
      </div>
      {/* {console.log("hideScmTestInfo", hideScmTestInfo)}
      {hideScmTestInfo ? null : (
        <TestInfoSCM
          cardiologyData={cardiologyData}
          setCardiologyData={setCardiologyData}
          apiBody={apiBody}
          setReversedReportNotes={setReversedReportNotes}
        />
      )} */}
    </div>
  );
}

export default Cardiology;
