//@ts-nocheck

import React, { useEffect, useState } from "react";
import radiologyService from "../../services/radiology.service";
import ActionCentre from "./ActionCentre";
import CustomerInfo from "./CustomerInfo";
import TestInfo from "./TestInfo";
import router from "next/router";
import { useAppSelector } from "../../redux/hooks";
import ordersService from "../../services/orders.service";
import { MedexDiagnosisStatus, RadiologyStatus } from "../../models/MedexOrder";
import StatusActionCenter from "./StatusActionCenter";
import TemplatesInfo from "./TemplatesInfo";
import TemplateEditLog from "./TemplateEditLog";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import { RadiologyReportSchema } from "../../schemaFiles/radiologySchema";
import { toast } from "react-toastify";
import TestInfoSCM from "./TestInfoSCM";
import blobService from "../../services/blob.service";
import { dobInEpochToAge } from "../../utilities/commons";
import { dateNew } from "../Billing/ReUsableFunctions";
import moment from "moment";
import { PREFERENCE_TYPES } from "../../constants";
import ahllCustomerReports from "../../services/reports.service";
import { REPORT_TYPE } from "../../constants/index";
import emrService from "../../services/emr.service";
import Model from "../Billing/model";
import AlertMesseages from "../Billing/AlertMesseages";
import iamService from "../../services/iam.service";

function Radiology() {
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [facilityId, setFacilityId] = useState(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId
  );
  const [openCommentBox, setOpenCommentBox] = useState(false);
  const [radiologyData, setRadiologyData] = useState<any>();
  const [reversedReportNotes, setReversedReportNotes] = useState<any>();
  const [reportBlobUrl, setReportBlobUrl] = useState({});
  const [finalReport, setFinalReport] = useState("");
  const [logo, setLogo] = useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [openDocModal, setOpenDocModal] = useState(false);
  const [hideScmTestInfo, setHideScmTestInfo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
  const [disableSaveButton, setDisableSaveButton] = useState(false)
  const [reportStatus, setReportStatus] = useState(null);
  const [openModal, setOpenModal] = useState(false);
  const [isPacsRequired, setIsPacsRequired] = useState();//router?.query?.isRequired ? router?.query?.isRequired : false
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [open, setOpen] = useState(false);
  const [alertMessage, setAlertMessage] = useState<any>("")

  const getAhllAppScopes = () => {
    let radiologyPreferences = userPreferences?.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    // console.log(radiologyPreferences, `radiologyPreferencess`);
    setOneHubUserPreferences(radiologyPreferences);
    if (userPreferences?.length > 0) {
      let Logo = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.PRINT_LOGOS
      );
      setLogo(Logo);
    }
  };
  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);

  const apiBody = RadiologyReportSchema;
  const getDiagnosisItems = async (reportId: any) => {
    let filters: any = {};
    filters["reportId"] = router?.query?.reportId;
    const getData = await radiologyService.radiologyTestByReportId(reportId);
    // console.log("getData444455", getData);
    setRadiologyData({ ...getData });
    (apiBody.clientId = getData?.clientId),
      (apiBody.reportId = reportId),
      (apiBody.status = getData?.status);
    apiBody.conductingDoctorInfo = getData?.conductingDoctorInfo;
    apiBody.customerInfo = getData?.customerInfo;
    apiBody.departmentInfo = getData?.departmentInfo;
    apiBody.facilityInfo = getData?.facilityInfo;
    apiBody.fulfillmentDisplayId = getData?.fulfillmentDisplayId;
    apiBody.fulfillmentId = getData?.fulfillmentId;
    apiBody.group = getData?.group;
    apiBody.orderInfo = getData?.orderInfo;
    apiBody.referralInfo = getData?.referralInfo;
    apiBody.reportDocuments = getData?.reportDocuments;
    apiBody.reportImages = getData?.reportImages;
    apiBody.reportNotes = getData?.reportNotes?.length
      ? getData?.reportNotes
      : [];
    apiBody.isPacsRequired = Boolean(getData?.isPacsRequired);
    apiBody.subStatus = getData?.subStatus;
    apiBody.Req_Proc_Priority = getData?.Req_Proc_Priority;
    apiBody.pacsStatus = getData?.pacsStatus;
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
    // console.log("apiBodyapiBody", getData?.reportNotes, apiBody?.reportNotes);
    if (getData?.reportNotes?.length > 0) {
      let reportNotes: any = getData?.reportNotes;
      setReversedReportNotes([...reportNotes]?.reverse());
    }

    if (getData?.isPacsRequired === "true" || getData?.isPacsRequired === true) {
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
    if (apiBody?.conductingDoctorInfo?.conductedById) {
      getDoctorResourceList();
    }
  };

  useEffect(async () => {
    setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    getDiagnosisItems(router?.query?.reportId);

  }, [router?.query?.reportId, loggedInUser]);


  const getDoctorResourceList = async () => {
    let ResourceInfoFromEMRSchema: any;
    await iamService.getSignature(apiBody?.conductingDoctorInfo?.conductedById).then((objDoc: any) => {
      if (objDoc?.data?.resource?.length > 0) {
        ResourceInfoFromEMRSchema = {
          qualification: objDoc?.data?.resource?.qualification,
          registrationId: objDoc?.data?.resource?.registrationId,
          fullName: objDoc?.data?.resource?.user_metadata?.fullName
        };
      }
      // console.log(ResourceInfoFromEMRSchema, "ResourceInfoFromEMRSchema");
      setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    });
    // await emrService.getEmrResourceInfo(apiBody?.conductingDoctorInfo?.conductedById).then((res) => {
    //   // console.log(res?.data?.data, `ress===>1`)
    //   if (res?.data?.data?.length > 0) {
    //     let ResourceInfoFromEMRSchema: any = {};
    //     res?.data?.data?.map(item => {
    //       if (apiBody?.conductingDoctorInfo?.conductedById === item?.attributes?.providerId) {
    //         ResourceInfoFromEMRSchema = {
    //           qualification: item?.attributes?.qualification,
    //           registrationId: item?.attributes?.registrationId,
    //           fullName: item?.attributes?.fullName
    //         }
    //         setEmrResourceInfoFromEMR({ ...ResourceInfoFromEMRSchema });
    //         // console.log("ResourceInfoFromEMRSchema", ResourceInfoFromEMRSchema)
    //       }
    //     }
    //     );
    //   }
    // })
  }

  // console.log("Latest updatedAt value:", moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY HH:mm"), radiologyData);
  // console.log("radiologyDataradiologyData", radiologyData);

  const updateRadiologyData = async (e: any) => {

    if (reportStatus === RadiologyStatus?.ASSIGNED_TO_DOCTOR) {
      apiBody.status = reportStatus;
      if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
        setOpen(true);
        setAlertMessage('Please select doctor and try again once.');
        return;
      }
    }
    else if (reportStatus === RadiologyStatus?.REPORT_SIGNED_OFF) {
      apiBody.status = reportStatus;
      if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
        setOpen(true);
        setAlertMessage('Please select doctor properly and try again once');
        return;
      }
    } else if (apiBody?.status !== RadiologyStatus?.REPORT_CANCELLED) {
      apiBody.status = reportStatus;
    }
    debugger;
    if ((isPacsRequired === true || isPacsRequired === "true") && reportStatus === RadiologyStatus?.PATIENT_ARRIVED && (apiBody?.Req_Proc_Priority === "" || apiBody?.Req_Proc_Priority === " " || apiBody?.Req_Proc_Priority === undefined || apiBody?.Req_Proc_Priority === null)) {//isPacsRequired === 'true'
      setOpen(true);
      setAlertMessage('Please select Priority');
      return;
    }
    setOpenModal(() => true);
    setOpenCommentBox(false);
    setOpenDocModal(false);
    let radiologyData = apiBody;
    radiologyData.isPacsRequired =  isPacsRequired;//radiologyData?.isPacsRequired ? radiologyData?.isPacsRequired :
    // console.log(e, `changedStatus`);
    try {
      const response: any = await radiologyService.addRadiologyReport({ radiologyData });
      if (response?.data?.Report === 'Please configure the modality and try again once') {
        // const message = `Error Updating report status`;
        // console.log(response?.data?.Report);
        toast.error(response?.data?.Report);
      } else {
        // console.log("next response", response);
        const message = "Updated Successfully";
        toast.success(message);
      }
    } catch (error: any) {
      alert(error);
      const message = `Error Updating report status`;
      // console.log(message, error);
      toast.error(error);
    }
    getDiagnosisItems(router?.query?.reportId);
    setOpenModal(() => false);
  };
  // console.log(radiologyData, "radiologyDataradiologyData")
  // console.log(openCommentBox, apiBody, `OpenCommentBox`);
  return (
    <div>
      <div>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
      </div>
      <AlertMesseages
        open={open}
        setOpen={setOpen}
        message={alertMessage}
      />
      <StatusActionCenter
        radiologyData={radiologyData}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        getDiagnosisItems={getDiagnosisItems}
        updateRadiologyData={updateRadiologyData}
        apiBody={apiBody}
        loading={loading}
        setLoading={setLoading}
        setReportStatus={setReportStatus}
        setRadiologyData={setRadiologyData}
        isPacs={isPacsRequired}
      />

      <TemplatesInfo
        radiologyData={radiologyData}
        apiBody={apiBody}
        setRadiologyData={setRadiologyData}
        reversedReportNotes={reversedReportNotes}
        setReversedReportNotes={setReversedReportNotes}
        setReportBlobUrl={setReportBlobUrl}
        reportBlobUrl={reportBlobUrl}
        finalReport={finalReport}
        setFinalReport={setFinalReport}
        openCommentBox={openCommentBox}
        setOpenCommentBox={setOpenCommentBox}
        updateRadiologyData={updateRadiologyData}
        openDocModal={openDocModal}
        setOpenDocModal={setOpenDocModal}
        loading={loading}
        setLoading={setLoading}
        disableSaveButton={disableSaveButton}
        setDisableSaveButton={setDisableSaveButton}
        isPacs={isPacsRequired}
        setIsPacsRequired={setIsPacsRequired}
        pacsRequired={router?.query?.isRequired}
      />

      <div className="overflow-y-scroll lg:h-full">
        <TemplateEditLog
          radiologyData={radiologyData}
          apiBody={apiBody}
          reversedReportNotes={reversedReportNotes}
          setRadiologyData={setRadiologyData}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
          disableSaveButton={disableSaveButton}
          setDisableSaveButton={setDisableSaveButton}
        />
      </div>
      {/* {console.log("hideScmTestInfo", hideScmTestInfo)} */}
      {hideScmTestInfo ? null : (
        <TestInfoSCM
          radiologyData={radiologyData}
          setRadiologyData={setRadiologyData}
          apiBody={apiBody}
          setReversedReportNotes={setReversedReportNotes}
          loading={loading}
          setLoading={setLoading}
        />
      )}
    </div>
  );
}

export default Radiology;
