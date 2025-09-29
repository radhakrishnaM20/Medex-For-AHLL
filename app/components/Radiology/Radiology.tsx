// //@ts-nocheck

// import React, { useEffect, useState } from "react";
// import radiologyService from "../../services/radiology.service";
// import ActionCentre from "./ActionCentre";
// import CustomerInfo from "./CustomerInfo";
// import TestInfo from "./TestInfo";
// import router from "next/router";
// import { useAppSelector } from "../../redux/hooks";
// import ordersService from "../../services/orders.service";
// import { MedexDiagnosisStatus, RadiologyStatus } from "../../models/MedexOrder";
// import StatusActionCenter from "./StatusActionCenter";
// import TemplatesInfo from "./TemplatesInfo";
// import TemplateEditLog from "./TemplateEditLog";
// import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
// import { RadiologyReportSchema } from "../../schemaFiles/radiologySchema";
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

// function Radiology() {
//   const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
//   const [facilityId, setFacilityId] = useState(
//     loggedInUser?.decodedTokenInfo?.facility?.facilityId
//   );
//   const [openCommentBox, setOpenCommentBox] = useState(false);
//   const [radiologyData, setRadiologyData] = useState<any>();
//   const [reversedReportNotes, setReversedReportNotes] = useState<any>();
//   const [reportBlobUrl, setReportBlobUrl] = useState({});
//   const [finalReport, setFinalReport] = useState("");
//   const [logo, setLogo] = useState<any>();
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const [openDocModal, setOpenDocModal] = useState(false);
//   const [hideScmTestInfo, setHideScmTestInfo] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [getEmrResourceInfoFromEMR, setEmrResourceInfoFromEMR] = useState<any>();
//   const [disableSaveButton, setDisableSaveButton] = useState(false)
//   const [reportStatus, setReportStatus] = useState(null);
//   const [openModal, setOpenModal] = useState(false);
//   const [isPacsRequired, setIsPacsRequired] = useState(router?.query?.isRequired ? router?.query?.isRequired : false);
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   const [open, setOpen] = useState(false);
//   const [alertMessage, setAlertMessage] = useState<any>("")

//   const getAhllAppScopes = () => {
//     let radiologyPreferences = userPreferences?.find(
//       (AllScopes: any) =>
//         AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//     );
//     // console.log(radiologyPreferences, `radiologyPreferencess`);
//     setOneHubUserPreferences(radiologyPreferences);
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

//   const apiBody = RadiologyReportSchema;
//   const getDiagnosisItems = async (reportId: any) => {
//     let filters: any = {};
//     filters["reportId"] = router?.query?.reportId;
//     const getData = await radiologyService.radiologyTestByReportId(reportId);
//     // console.log("getData444455", getData);
//     setRadiologyData({ ...getData });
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
//     apiBody.orderInfo = getData?.orderInfo;
//     apiBody.reportDocuments = getData?.reportDocuments;
//     apiBody.reportImages = getData?.reportImages;
//     apiBody.reportNotes = getData?.reportNotes?.length
//       ? getData?.reportNotes
//       : [];
//     apiBody.isPacsRequired = getData?.isPacsRequired;
//     apiBody.subStatus = getData?.subStatus;
//     apiBody.Req_Proc_Priority = getData?.Req_Proc_Priority;
//     apiBody.pacsStatus = getData?.pacsStatus;
//     apiBody.serviceType = getData?.serviceType;
//     apiBody.statusLog = getData?.statusLog;
//     apiBody.subGroup = getData?.subGroup;
//     apiBody.technicianNotes = getData?.technicianNotes;
//     apiBody.testCode = getData?.testCode;
//     apiBody.testId = getData?.testId;
//     apiBody.testName = getData?.testName;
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

//     if (getData?.isPacsRequired?.toLowerCase() === "true" || getData?.isPacsRequired === true ) {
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
//     if (apiBody?.conductingDoctorInfo?.conductedById) {
//       getDoctorResourceList();
//     }
//   };

//   useEffect(async () => {
//     setFacilityId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
//     getDiagnosisItems(router?.query?.reportId);

//   }, [router?.query?.reportId, loggedInUser]);

//   const getDoctorResourceList = async () => {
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

//   // console.log("Latest updatedAt value:", moment(radiologyData?.reportNotes?.[radiologyData?.reportNotes?.length - 1]?.updatedAt * 1000).format("DD-MM-YYYY HH:mm"), radiologyData);
//   // console.log("radiologyDataradiologyData", radiologyData);

//   const updateRadiologyData = async (e: any) => {

//     if (reportStatus === RadiologyStatus?.ASSIGNED_TO_DOCTOR ) {
//       apiBody.status = reportStatus;
//       if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
//         setOpen(true);
//         setAlertMessage('Please select doctor and try again once.');
//         return;
//       }
//     }
//     else if (reportStatus === RadiologyStatus?.REPORT_SIGNED_OFF) {
//       apiBody.status = reportStatus;
//       if (!apiBody?.conductingDoctorInfo?.conductedByName || apiBody?.conductingDoctorInfo?.conductedByName === '' || apiBody?.conductingDoctorInfo?.conductedByName === undefined || apiBody?.conductingDoctorInfo?.conductedByName === null || !apiBody?.conductingDoctorInfo) {
//         setOpen(true);
//         setAlertMessage('Please select doctor properly and try again once');
//         return;
//       }
//     } else if (apiBody?.status !== RadiologyStatus?.REPORT_CANCELLED) {
//       apiBody.status = reportStatus;
//     }
//     if (isPacsRequired === 'true' && reportStatus === RadiologyStatus?.PATIENT_ARRIVED && (apiBody?.Req_Proc_Priority === "" || apiBody?.Req_Proc_Priority === " " || apiBody?.Req_Proc_Priority === undefined || apiBody?.Req_Proc_Priority === null)) {
//       setOpen(true);
//       setAlertMessage('Please select Priority');
//       return;
//     }
//     setOpenModal(() => true);
//     setOpenCommentBox(false);
//     setOpenDocModal(false);
//     let radiologyData = apiBody;
//     radiologyData.isPacsRequired = radiologyData?.isPacsRequired ? radiologyData?.isPacsRequired : isPacsRequired;
//     // console.log(e, `changedStatus`);
//     try {
//       const response: any = await radiologyService.addRadiologyReport({ radiologyData });
//       if (response?.data?.Report === 'Please configure the modality and try again once') {
//         // const message = `Error Updating report status`;
//         // console.log(response?.data?.Report);
//         toast.error(response?.data?.Report);
//       } else {
//         // console.log("next response", response);
//         const message = "Updated Successfully";
//         toast.success(message);
//       }
//     } catch (error: any) {
//       alert(error);
//       const message = `Error Updating report status`;
//       // console.log(message, error);
//       toast.error(error);
//     }
//     getDiagnosisItems(router?.query?.reportId);
//     setOpenModal(() => false);
//   };
//   // console.log(radiologyData, "radiologyDataradiologyData")
//   // console.log(openCommentBox, apiBody, `OpenCommentBox`);
//   return (
//     <div>
//       <div>
//         <Model onClose={() => setOpenModal(false)} show={openModal} />
//       </div>
//       <AlertMesseages
//         open={open}
//         setOpen={setOpen}
//         message={alertMessage}
//       />
//       <StatusActionCenter
//         radiologyData={radiologyData}
//         openCommentBox={openCommentBox}
//         setOpenCommentBox={setOpenCommentBox}
//         getDiagnosisItems={getDiagnosisItems}
//         updateRadiologyData={updateRadiologyData}
//         apiBody={apiBody}
//         loading={loading}
//         setLoading={setLoading}
//         setReportStatus={setReportStatus}
//         setRadiologyData={setRadiologyData}
//         isPacs={isPacsRequired}
//       />

//       <TemplatesInfo
//         radiologyData={radiologyData}
//         apiBody={apiBody}
//         setRadiologyData={setRadiologyData}
//         reversedReportNotes={reversedReportNotes}
//         setReversedReportNotes={setReversedReportNotes}
//         setReportBlobUrl={setReportBlobUrl}
//         reportBlobUrl={reportBlobUrl}
//         finalReport={finalReport}
//         setFinalReport={setFinalReport}
//         openCommentBox={openCommentBox}
//         setOpenCommentBox={setOpenCommentBox}
//         updateRadiologyData={updateRadiologyData}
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
//           radiologyData={radiologyData}
//           apiBody={apiBody}
//           reversedReportNotes={reversedReportNotes}
//           setRadiologyData={setRadiologyData}
//           setReversedReportNotes={setReversedReportNotes}
//           loading={loading}
//           setLoading={setLoading}
//           disableSaveButton={disableSaveButton}
//           setDisableSaveButton={setDisableSaveButton}
//         />
//       </div>
//       {/* {console.log("hideScmTestInfo", hideScmTestInfo)} */}
//       {hideScmTestInfo ? null : (
//         <TestInfoSCM
//           radiologyData={radiologyData}
//           setRadiologyData={setRadiologyData}
//           apiBody={apiBody}
//           setReversedReportNotes={setReversedReportNotes}
//           loading={loading}
//           setLoading={setLoading}
//         />
//       )}
//     </div>
//   );
// }

// export default Radiology;

import { useCallback, useEffect, useMemo, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Breadcrumb,
  Button,
  Card,
  Collapse,
  Descriptions,
  Dropdown,
  Input,
  MenuProps,
  message,
  Modal,
  Select,
  Statistic,
  TableProps,
  Tooltip,
} from "antd";

import StatusBadge from "../../common/Status/StatusBadge";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import BillSponsorInfo from "../Billing/BillSponsorInfo";
import { PencilAltOutline } from "heroicons-react";
import {
  ChevronDownIcon,
  InformationCircleIcon,
} from "@heroicons/react/outline";
import Link from "next/link";
import DataTable from "../../common/DataTable/DataTableComponent";
import { formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import { useFormatLabel } from "../../hooks/useFormatLabel";
import { EditOutlined } from "@ant-design/icons";
import { PREFERENCE_TYPES } from "../../constants";
import EditTemplateModal from "./EditTemplate";
import ChooseTemplate from "./ChooseTemplate";
import DoctorSelection from "./DoctorSelection";
import radiologyService from "../../services/radiology.service";
import { RadiologyStatus } from "../../models/MedexOrder";
import scmService from "../../services/scm.service";

const { Panel } = Collapse;
const { TextArea } = Input;

const subStatusOptions = [
  {
    key: "1",
    label: "Customer Did not Turn-Up",
    value: "Customer didnot turn up",
  },
  {
    key: "2",
    label: "Customer Biologically Not ready",
    value: "Customer Biologically not ready",
  },
  { key: "3", label: "Machine Issue", value: "Machine Issue" },
  { key: "4", label: "Customer Consented", value: "Customer Consented" },
  {
    key: "5",
    label: "Machine / Equipment Down",
    value: "Machine/Equipment Down",
  },
];

enum PacsOptionsEnums {
  Stat = "STAT",
  High = "HIGH",
  Routine = "ROUTINE",
  Medium = "MEDIUM",
  Low = "LOW",
}

const PacsOptions = Object.values(PacsOptionsEnums).map(
  (value: any, index: number) => ({
    key: `${index + 1}`,
    label: value,
    value,
  })
);

const { Option } = Select;
const Radiology = () => {
  const router: NextRouter = useRouter();
  // state variables
  const userPreferences = useAppSelector(
    (state: RootState) => state.preferences
  );
  const loggedInUserInfo = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  // component variables
  const { snakeToTitle } = useFormatLabel();
  const [loading, setLoading] = useState<boolean>(true);
  const [rateCards, setRateCards] = useState<any>(null);
  const [reportInfo, setReportInfo] = useState<any>(null);
  const [stateEvents, setStateEvents] = useState<any>(null);
  const [showRemarks, setShowRemarks] = useState<boolean>(false);
  const [selectedFilm, setSelectedFilm] = useState<any>(null);
  const [selectPriority, setSelectPriority] = useState<any>(null);
  const [preferenceActions, setPreferenceActions] = useState<any>(null);
  const [openChooseTemplate, setOpenChooseTemplate] = useState<boolean>(false);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [isPacsRequired, setIsPacsRequired] = useState(false);
  const [doctorSelection, setDoctorSelection] = useState<any>({
    open: false,
    type: "select",
  });
  const [editTemplateModal, setEditTemplateModal] = useState<any>({
    open: false,
    record: null,
    mode: "edit",
  });

  // side-effects
  useEffect(() => {
    (async () => {
      const reportId: any = router?.query?.reportId;
      const reportsResponse = await radiologyService.radiologyTestByReportId(
        reportId
      );
      setReportInfo(reportsResponse);
      if (router?.query?.isRequired === "true")
        setSelectPriority(reportsResponse?.Req_Proc_Priority);
      const getStatusList = await radiologyService.nextEvents(
        reportsResponse.status
      );
      const statusList = getStatusList.data.nextEvents?.map((item: any) => ({
        key: item,
        label: snakeToTitle(item),
        value: item,
      }));
      if (
        router?.query?.isRequired === "true" &&
        reportsResponse?.status !== RadiologyStatus.PENDING
      ) {
        let list: any = statusList?.map((item: any, index: number) => {
          if (index === 0) {
            return {
              ...item,
              disabled: true,
            };
          }
          return { ...item };
        });
        setStateEvents(list);
      } else {
        setStateEvents(statusList);
      }
      setIsPacsRequired(router.query?.isRequired === "true" ? true : false);
      setLoading(false);
    })();
  }, []);

  useEffect(() => {
    if (userPreferences) {
      getPreferences();
    }
  }, [userPreferences]);

  function getPreferences() {
    let scopesList: any = userPreferences?.find((item: any) => {
      return item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS;
    });
    let rateCardsList = userPreferences?.find((item: any) => {
      return item.preferenceType === PREFERENCE_TYPES.CONSULTATION_RATE_CARDS;
    });
    let passingRateCards = "";
    rateCardsList?.preferenceInfo?.rateCards?.map((id: any) => {
      passingRateCards = id?.doctorRateCardId
        ? passingRateCards?.length
          ? passingRateCards + "," + id?.doctorRateCardId
          : id?.doctorRateCardId
        : passingRateCards?.length
        ? passingRateCards + "," + id?.rateCardId
        : id?.rateCardId;
    });
    setRateCards(passingRateCards);
    let actions = scopesList
      ? scopesList.preferenceInfo?.radiologyActions?.config
      : [];
    setPreferenceActions(actions);
  }

  function renderHeader(data: any) {
    return (
      <div className="flex">
        <span className="">Customer Info: &nbsp;</span>
        <span className="font-semibold">
          {data?.customerInfo?.fullName} &nbsp;-&nbsp;
        </span>
        <Button
          onClick={() =>
            router.push(`/customer/${data?.customerInfo?.medexUID}`)
          }
          type="text"
          className="h-max p-0 m-0 text-blue-500 underline font-semibold"
        >
          {data?.customerInfo?.appUserDisplayId}
        </Button>
      </div>
    );
  }

  const exchangeToken = localStorage.getItem("exchangeToken");

  const handleMenuClick: MenuProps["onClick"] = (e) => {
    if (e.key === "1") {
      window.open(
        `/print/radiologyPdf?reportRefId=${
          reportInfo?.fulfillmentDisplayId
        }&authToken=${exchangeToken}&status=${false}&facilityId=${
          reportInfo?.facilityInfo?.facilityId
        }`
      );
    }
  };

  function renderSponsorInfo() {
    return (
      <div className="flex items-center">
        <span>Sponsor Info: </span>
        <span className="text-md font-semibold">
          &nbsp;{reportInfo?.employerInfo?.employerName}
        </span>
      </div>
    );
  }

  const items: MenuProps["items"] = [
    {
      label: "Print Report Without Header & Footer",
      key: "1",
    },
  ];

  function renderTitle() {
    return <div>Templates Log</div>;
  }

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      dataIndex: "key",
      title: "S.No",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "createdBy",
      dataIndex: "createdBy",
      title: "Created By",
      render(value, record, index) {
        return <div className="w-24">{value}</div>;
      },
    },
    {
      key: "updatedBy",
      dataIndex: "updatedBy",
      title: "Updated By",
      render(value, record, index) {
        return <div className="w-24">{value}</div>;
      },
    },
    {
      key: "updatedAt",
      dataIndex: "updatedAt",
      title: "Updated At",
      render(value, record, index) {
        return (
          <div className="w-44">{formatUnixToDDMMYYYYWithTime(value)}</div>
        );
      },
    },
    {
      key: "notes",
      dataIndex: "notes",
      title: "Updated Notes",
      render(value, record, index) {
        return (
          <div className="w-max">
            <TextArea
              value={value}
              style={{ height: 120, width: 320, resize: "none" }}
            />
          </div>
        );
      },
    },
    {
      key: "actions",
      dataIndex: "actions",
      align: "center",
      title: "Actions",
      render(value, record, index) {
        return (
          <div className="w-16 flex items-center justify-center">
            {index === 0 &&
            reportInfo?.status !== RadiologyStatus.REPORT_SIGNED_OFF &&
            reportInfo?.status !==
              RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ? (
              <Tooltip title="Edit">
                <Button
                  onClick={() =>
                    setEditTemplateModal({
                      open: true,
                      record: record,
                      mode: "edit",
                    })
                  }
                  disabled={
                    handleDisableSelection("edit") &&
                    !checkActionEnabled("isRadiologyEdittemplateEnable")
                  }
                  className="w-max flex items-center justify-center"
                  type="text"
                  icon={<PencilAltOutline width={24} height={24} />}
                ></Button>
              </Tooltip>
            ) : (
              <Tooltip title="View">
                <Button
                  onClick={() =>
                    setEditTemplateModal({
                      open: true,
                      record: record,
                      mode: "view",
                    })
                  }
                  className="w-max flex items-center justify-center"
                  type="text"
                  icon={<InformationCircleIcon width={24} height={24} />}
                ></Button>
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  async function handleStatusChange(e: any) {
    let check = checkActionEnabled("isRadiologyUpdateStatusEnable");
    if (!check) {
      message.error("You are not authorized to perform this action", 2);
    } else {
      let proceedWithStatusChange = true;
      let errorMessage = "";
      switch (e) {
        case RadiologyStatus.PATIENT_ARRIVED:
          if (isPacsRequired) {
            if (!selectPriority) {
              proceedWithStatusChange = false;
              errorMessage = "Invalid Selection. Select Priority to continue.";
            }
          }
          break;
        case RadiologyStatus.ASSIGNED_TO_DOCTOR:
          setDoctorSelection({ open: true, type: "select" });
          proceedWithStatusChange = false;
          break;
        case RadiologyStatus.REPORT_DRAFTED:
          proceedWithStatusChange = reportInfo?.reportNotes !== undefined;
          if (!proceedWithStatusChange) {
            errorMessage = "Please choose template before proceeding";
          }
          break;
        case RadiologyStatus.CANCELLED:
          proceedWithStatusChange = checkActionEnabled(
            "isRadiologyCancelTestEnable"
          );
          if (!proceedWithStatusChange) {
            errorMessage = "You are not authorized to cancel the test";
          }
          break;
        default:
          proceedWithStatusChange = true;
          break;
      }
      if (proceedWithStatusChange) {
        setLoading(true);
        let payload: any = {
          ...reportInfo,
          status: e,
        };
        if (isPacsRequired) {
          payload = {
            ...payload,
            isPacsRequired: true,
            Req_Proc_Priority: selectPriority,
          };
        }
        const result = await radiologyService.addRadiologyReport({
          radiologyData: payload,
        });
        if (
          result?.data?.Report ===
          "Please configure the modality and try again once"
        ) {
          message.error(
            "Error while updating, Configure the modality and try again.",
            2
          );
        } else if (result?.data?.success) {
          message.success("Status updated Successfully", 2);
          const reportsResponse =
            await radiologyService.radiologyTestByReportId(reportInfo.reportId);
          setReportInfo(reportsResponse);
          if (router?.query?.isRequired === "true")
            setSelectPriority(reportsResponse?.Req_Proc_Priority);
          const getStatusList = await radiologyService.nextEvents(
            reportsResponse.status
          );
          if (e === RadiologyStatus.CANCELLED) setOpenModal(false);
          const statusList = getStatusList.data.nextEvents?.map(
            (item: any) => ({
              key: item,
              label: snakeToTitle(item),
              value: item,
            })
          );
          setStateEvents(statusList);
        } else {
          message.error("Error while updating Status", 2);
        }
        setLoading(false);
      } else {
        errorMessage.length > 0 ? message.error(errorMessage, 2) : null;
      }
    }
  }

  function checkActionEnabled(action: string): boolean {
    if (preferenceActions) {
      return preferenceActions[action];
    }
    return false;
  }

  async function handleSubStatusChange(e: any) {
    let check = checkActionEnabled("isRadiologyUpdateStatusEnable");
    if (!check) {
      message.error("You are not authorized to perform this action", 2);
    } else {
      setLoading(true);
      let payload: any = {
        ...reportInfo,
        subStatus: e,
      };
      const result = await radiologyService.addRadiologyReport({
        radiologyData: payload,
      });
      setLoading(false);
      if (result.data?.success) {
        message.success("Sub-Status updated Successfully", 2);
        const reportsResponse = await radiologyService.radiologyTestByReportId(
          reportInfo.reportId
        );
        setReportInfo(reportsResponse);
        if (router?.query?.isRequired === "true")
          setSelectPriority(reportsResponse?.Req_Proc_Priority);
        const getStatusList = await radiologyService.nextEvents(
          reportsResponse.status
        );
        const statusList = getStatusList.data.nextEvents?.map((item: any) => ({
          key: item,
          label: snakeToTitle(item),
          value: item,
        }));
        setStateEvents(statusList);
      } else {
        message.error("Error while updating Sub-Status", 2);
      }
    }
  }

  const subStatusValue = useMemo(() => {
    if (reportInfo) {
      let statusLogs = reportInfo?.statusLog;
      if (statusLogs) {
        let lastLog = statusLogs[statusLogs?.length - 1];
        if (lastLog.status === reportInfo.status) {
          return lastLog.subStatus || null;
        }
      }
      return null;
    }
    return null;
  }, [reportInfo]);

  const statusValue = useMemo(() => {
    if (reportInfo) {
      if (
        reportInfo.status === RadiologyStatus.REPORT_SIGNED_OFF &&
        loggedInUserInfo.resourceId ===
          reportInfo?.conductingDoctorInfo.conductedById
      ) {
        return true;
      } else if (
        reportInfo.status === RadiologyStatus.REPORT_SIGNED_OFF &&
        loggedInUserInfo.resourceId !==
          reportInfo?.conductingDoctorInfo.conductedById
      ) {
        return false;
      } else if (
        reportInfo.status === RadiologyStatus.ASSIGNED_TO_DOCTOR &&
        loggedInUserInfo.resourceId ===
          reportInfo?.conductingDoctorInfo.conductedById
      ) {
        return true;
      } else if (
        reportInfo.status === RadiologyStatus.ASSIGNED_TO_DOCTOR &&
        loggedInUserInfo.resourceId !==
          reportInfo?.conductingDoctorInfo.conductedById
      ) {
        return false;
      } else {
        return true;
      }
    }
  }, [stateEvents, reportInfo]);

  const handleDisableSelection = useCallback(
    (type: string) => {
      if (type === "choose") {
        const status = reportInfo?.status;
        if (
          status === RadiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
          status === RadiologyStatus.PATIENT_ARRIVED
        ) {
          if (
            status === RadiologyStatus.PATIENT_ARRIVED &&
            reportInfo?.reportNotes?.length > 0
          ) {
            return true;
          }
          return false;
        }
        return true;
      }
      if (type === "edit") {
        const status = reportInfo?.status;
        if (
          status === RadiologyStatus.REPORT_DRAFTED ||
          status === RadiologyStatus.ASSIGNED_TO_DOCTOR ||
          status === RadiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
        ) {
          return false;
        }
        return true;
      }
      return true;
    },
    [reportInfo?.status]
  );

  async function handleFilmSelection(val:any) {
    try {
      setSelectedFilm(val);
      if (val) {
        let payload: any = {
          location_id: loggedInUserInfo?.decodedTokenInfo?.facility?.facilityId,
          item_variant_id: val,
          department_id: reportInfo?.departmentInfo?.departmentId
        }
        let findQuantity = await scmService.availableQuantity(payload);
        debugger
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while getting Quantity.`, 2);
    }
  }

  return (
    <>
      <div className="sticky top-0 bg-white p-2" style={{ zIndex: 6 }}>
        <Card
          bodyStyle={{ padding: "8px" }}
          loading={loading}
          className="rounded-md shadow-md bg-blue-50 border-blue-50"
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Breadcrumb>
                <Breadcrumb.Item key={"home"}>
                  <Link href={"/home"}>
                    <span className="cursor-pointer">Home</span>
                  </Link>
                </Breadcrumb.Item>
                <Breadcrumb.Item key={"radiologyDashboard"}>
                  <Link href="/Radiology/radiologyDashboard">
                    <span className="cursor-pointer">Radiology Dashboard</span>
                  </Link>
                </Breadcrumb.Item>
                <Breadcrumb.Item key={reportInfo?.orderInfo?.visitDisplayId}>
                  {reportInfo?.orderInfo?.visitDisplayId}
                </Breadcrumb.Item>
              </Breadcrumb>
              <StatusBadge status={reportInfo?.status} />
            </div>
            <div className="flex flex-col">
              <label className="text-sm text-gray-600 italic">Bill No</label>
              <div className="text-md text-gray-900 font-semibold">
                {reportInfo?.orderInfo?.orderBillId}
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Select
                placeholder="Select the Sub-Status"
                className="w-max"
                value={subStatusValue}
                disabled={subStatusValue !== null}
                options={subStatusOptions}
                onChange={(e: any) => handleSubStatusChange(e)}
              ></Select>
              {statusValue && (
                <Select
                  onChange={(e: any) =>
                    e === RadiologyStatus.CANCELLED
                      ? setOpenModal(true)
                      : handleStatusChange(e)
                  }
                  className="w-48"
                  disabled={
                    !checkActionEnabled("isRadiologyUpdateStatusEnable")
                  }
                  value={null}
                  options={stateEvents}
                  placeholder="Select the Status"
                ></Select>
              )}
            </div>
          </div>
        </Card>
      </div>
      <div className="mx-2 mb-2">
        <div
          className={`grid gap-1 ${
            reportInfo?.employerInfo?.employerId ? "grid-cols-1" : "grid-cols-1"
          }`}
        >
          {/* Customer */}
          <Collapse defaultActiveKey={["0"]} className="mt-1 customCollapse">
            <Panel
              header={renderHeader(reportInfo)}
              key="1"
              className="bg-white"
            >
              <BillCustomerInfo customerDetails={reportInfo} />
            </Panel>
          </Collapse>

          {/* Sponsor (only if present) */}
          {reportInfo?.employerInfo?.employerId ? (
            <Collapse
              defaultActiveKey={["0"]}
              className="mb-1 customCollapse sponsorInfo"
            >
              <Panel header={renderSponsorInfo()} key="1" className="bg-white">
                <BillSponsorInfo sponsorInfo={reportInfo?.employerInfo} />
              </Panel>
            </Collapse>
          ) : null}
        </div>
        <Card
          bodyStyle={{ padding: "8px" }}
          loading={loading}
          className="rounded-md shadow-md mt-2"
        >
          <Descriptions
            title="Test Info"
            className="rounded-md"
            bordered
            layout="vertical"
          >
            <Descriptions.Item label="Test Name">
              <div className="text-md font-semibold italic">
                {reportInfo?.testName}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Department">
              <div className="text-md font-semibold italic">
                {reportInfo?.departmentInfo?.departmentName}
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Conducting Doctor">
              <div className="flex items-center gap-2 italic">
                <span className="text-md font-semibold">
                  {reportInfo?.conductingDoctorInfo?.conductedByName || "--"}
                </span>
                {reportInfo?.conductingDoctorInfo?.conductedByName && (
                  <Tooltip placement="right" title="Edit">
                    <Button
                      type="text"
                      disabled={
                        reportInfo?.status !==
                        RadiologyStatus.ASSIGNED_TO_DOCTOR
                      }
                      onClick={() =>
                        setDoctorSelection({ open: true, type: "edit" })
                      }
                      className="text-blue-500"
                      icon={<EditOutlined style={{ fontSize: 20 }} />}
                    ></Button>
                  </Tooltip>
                )}
              </div>
            </Descriptions.Item>
          </Descriptions>
          {isPacsRequired ? (
            <div className="flex justify-end items-center gap-2 py-2 mb-2 border-gray-200 border-b">
              <div className="flex flex-col gap-1">
                <label htmlFor="pacsPriority" className="text-md font-semibold">
                  Priority
                </label>
                <Select
                  value={selectPriority}
                  disabled={
                    selectPriority !== null &&
                    reportInfo?.status !== RadiologyStatus.PENDING
                  }
                  onChange={(val: any) => setSelectPriority(val)}
                  id="pacsPriority"
                  className="w-60"
                  options={PacsOptions}
                  placeholder="Select Priority"
                />
              </div>
            </div>
          ) : (
            <div className="flex justify-end items-center gap-2 py-2 mb-2 border-gray-200 border-b">
              <Button
                className="rounded-md bg-blue-500 text-white font-semibold border-none"
                onClick={() => setOpenChooseTemplate(true)}
                disabled={handleDisableSelection("choose")}
                style={{ height: "36px" }}
              >
                Choose Template
              </Button>
              <Dropdown.Button
                className="btnDropDownClass w-max"
                icon={<ChevronDownIcon width={20} height={20} />}
                disabled={
                  reportInfo?.reportNotes === undefined ||
                  !checkActionEnabled("isRadiologyPrintReportEnable")
                }
                onClick={() =>
                  window.open(
                    `/print/radiologyPdf?reportRefId=${
                      reportInfo?.fulfillmentDisplayId
                    }&authToken=${exchangeToken}&status=${true}&facilityId=${
                      reportInfo?.facilityInfo?.facilityId
                    }`
                  )
                }
                menu={{ items, onClick: handleMenuClick }}
              >
                Print Report
              </Dropdown.Button>
              <Button
                className="rounded-md text-gray-900 font-semibold border-gray-500 bg-gray-100"
                onClick={() => setShowRemarks(true)}
                disabled={!checkActionEnabled("isRadiologyViewRemarksEnable")}
                style={{ height: "36px" }}
              >
                View Remarks
              </Button>
            </div>
          )}
          {reportInfo?.requiredFilms > 0 && (
            <Card
              bodyStyle={{ padding: "8px" }}
              loading={loading}
              title="Films Required"
              className="rounded-md shadow-md my-2"
            >
              <div className="flex gap-4">
                <div>
                  <Statistic
                    title="Films Required"
                    value={reportInfo?.requiredFilms}
                    className="font-gray-700"
                    valueStyle={{ fontSize: "18px" }}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    className="font-normal text-md text-neutral-500"
                    htmlFor="filmType"
                  >
                    Film Type
                  </label>
                  <Select
                    id="filmType"
                    className="w-60"
                    value={selectedFilm}
                    allowClear
                    placeholder="Select Film Type"
                    onChange={(e: any) => handleFilmSelection(e)}
                  >
                    {reportInfo?.suggestedScmItems.map((item: any) => (
                      <Option key={item.id} value={item.id}>
                        <div className="flex flex-col gap-1">
                          <span className="font-semibold">{item.item_name}</span>
                          <span className="text-xs italic">{item.manufacture_name}</span>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>
                <div className="flex flex-col gap-1">
                  <label
                    className="font-normal text-md text-neutral-500"
                    htmlFor="quantity"
                  >
                    Quantity
                  </label>
                  <Input
                    id="quantity"
                    className="w-60 rounded-md"
                    placeholder="Enter Quantity"
                  />
                </div>
              </div>
            </Card>
          )}
          <DataTable
            columns={columns}
            dataSource={[...(reportInfo?.reportNotes || [])].reverse()}
            title={renderTitle}
            loading={false}
            rowKey={(item: any) => item.noteId}
            emptyText="No Logs Found"
            scrollY={300}
          />
        </Card>
      </div>
      <ChooseTemplate
        setLoading={setLoading}
        setOpenChooseTemplate={setOpenChooseTemplate}
        openChooseTemplate={openChooseTemplate}
        setReportInfo={setReportInfo}
        reportInfo={reportInfo}
        checkActionEnabled={checkActionEnabled}
        loggedInUserInfo={loggedInUserInfo}
        setStateEvents={setStateEvents}
      />
      <EditTemplateModal
        openModal={editTemplateModal}
        reportInfo={reportInfo}
        setLoading={setLoading}
        setReportInfo={setReportInfo}
        setOpenModal={setEditTemplateModal}
        checkActionEnabled={checkActionEnabled}
        loggedInUserInfo={loggedInUserInfo}
      />
      <Modal
        title="Remarks"
        key={"remakrsModals"}
        open={showRemarks}
        footer={null}
        onCancel={() => setShowRemarks(false)}
      >
        {reportInfo?.technicianNotes ? (
          <div className="border border-gray-200 p-2">
            <p className="m-0">
              Technician notes : {reportInfo?.technicianNotes}
            </p>
          </div>
        ) : (
          "No Remarks Found!"
        )}
      </Modal>
      <Modal
        title="Cancel Test"
        open={openModal}
        onCancel={() => setOpenModal(false)}
        okText="Yes"
        cancelText="No"
        okButtonProps={{ danger: true }}
        onOk={() => handleStatusChange(RadiologyStatus.CANCELLED)}
      >
        Are you sure you want to cancel the test - "
        <strong>{reportInfo?.testName}</strong>"?
      </Modal>
      <DoctorSelection
        setLoading={setLoading}
        open={doctorSelection}
        rateCards={rateCards}
        setOpen={setDoctorSelection}
        reportInfo={reportInfo}
        setReportInfo={setReportInfo}
        setStateEvents={setStateEvents}
      />
    </>
  );
};

export default Radiology;
