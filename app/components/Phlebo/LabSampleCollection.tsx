// //@ts-noCheck
// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import Loader from "../Billing/Loader";
// import PaginationAndFilter from "../Billing/PaginationAndFilter";
// import { useAppSelector } from "../../redux/hooks";
// import PatientDetails from "./PatientsDetails";
// import OrderDetails from "./OrderDetails";
// import phleboservice from "../../services/phlebo.service";
// import { nanoid, customAlphabet } from "nanoid";
// // import ConsentFormModel from "./ConsentFormModel";
// import Barcode from "react-barcode";
// import Handlebars from "handlebars";
// import blobService from "../../services/blob.service";
// import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
// import iamService from "../../services/iam.service";
// import ordersService from "../../services/orders.service";
// import { PREFERENCE_TYPES } from "../../constants";
// import moment from "moment";
// import axios from 'axios';
// import masterApprovalService from '../../services/master-approvals.service';
// import AlertMesseages from "../Billing/AlertMesseages";
// import { dobInEpochToAge } from "../../utilities/commons";
// import PatientConsentFormModal from "../Registration/PatientConsentFormModal";
// import Checkbox from "antd/lib/checkbox/Checkbox";
// import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";
// import { DateTime } from "luxon";
// import { ArrowCircleRightIcon, SearchIcon, XIcon, HomeIcon } from "@heroicons/react/outline";
// import { Tooltip } from "antd";

// function LabSampleCollection() {
//   const [consentForms, setConsentForms] = useState(false);
//   const [consentSample, setConsentSample] = useState([]);
//   const [selectedTests, setSelectedTests] = useState<any>([]);
//   const [selectAll, setSelectAll] = useState(false);
//   const [getOrders, setGetOrders] = useState<any>([]);
//   const [loading, setLoading] = useState(false);
//   const [currentPage, setCurrentPage] = useState(1);
//   const postPerPage = 150;
//   const [orderDataByFilter, setOrderDataByFilter] = useState([]);
//   const [patientConsentModal, setPatientConsentModal] = useState(false);
//   const [blobUrl, setBlobUrl] = useState({});
//   const [consentFormBloburl, setConsentFormBloburl] = useState("");
//   const [printAllBarcodesArray, setPrintAllBarcodesArray] = useState([]);
//   const [databyOrderId, setDataByOrderId] = useState({ orderData: null });
//   const [hidePrintAll, setHidePrintAll] = useState(false);
//   const [subStatusArray, setSubStatusArray] = useState([]);
//   const [dateTimeList, setDateTimeList] = useState(dateTimeList ? dateTimeList : '');
//   // const [allNotChecked,setAllNotChecked] = useState(false)
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   const [updateButtonDisabled, setUpdateButtonDisabled] = useState(false)
//   const [getSampleTypeNameList, setSampleTypeNameList] = useState<any>();
//   const [enableUpdatedButton, setEnableUpdatedButton] = useState(-1)
//   const [updatedSampleTestName, setUpdatedSampleTestName] = useState<any>()
//   const [alertMessage, setAlertMessage] = useState("");
//   const [open, setOpen] = useState(false);
//   const [logo, setLogo] = useState<any>();

//   const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
//   const [submitButtonHide, setSubmitButtonHide] = useState(false);
//   const [isConsentGiven, setIsConsentGiven] = useState(false);
//   const [selectedRowIndex, setSelectedRowIndex] = useState(-1);
//   const [samplecollectTag, setSamplecollectTag] = useState(false);
//   const [isGenerated, setIsGenerated] = useState(false);

//   useEffect(() => {
//     if (userPreferences) {
//       getAhllAppScopes();
//     }
//   }, [userPreferences]);

//   const getAhllAppScopes = async () => {
//     if (userPreferences?.length > 0) {
//       let preferneces = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
//       );
//       setOneHubUserPreferences(preferneces);
//     }
//     if (userPreferences?.length > 0) {
//       let Logo = userPreferences?.find(
//         (AllScopes: any) =>
//           AllScopes?.preferenceType === PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS
//       );
//       setLogo(Logo);
//     }
//   };

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );

//   const router = useRouter();
//   let orderDisplayId = router?.query?.orderDisplayId;

//   const printAll = async () => {

//     const url = process.env.NEXT_PUBLIC_BARCODE_PRINTER_URL || "http://localhost:5050/api/device/GetPrintXpml"
//     let data = []
//     // debugger;
//     await settingBarcodeId("Print", selectedTests, orderDisplayId);

//     printAllBarcodesArray?.map((print) => {
//       if (print?.sampleId) {
//         data.push({
//           "PatientName": print?.customerInfo?.fullName?.slice(0, 24),
//           "SampleNo": print?.sampleId,
//           "VisitNo": databyOrderId?.orderData?.visitDisplayId,
//           "BillNo": databyOrderId?.orderData?.orderBillId,
//           "SampleType": print?.sampleType,
//           "SampleDate": print?.dateTimeString ? print?.dateTimeString : "",
//           "MrnNo": print?.customerInfo?.appUserDisplayId,
//           "UHID": print?.customerInfo?.appUserDisplayId,
//           "age": calculateAgeByDOB(print?.customerInfo?.dobInEpoch),
//           "Gender": print?.customerInfo?.gender === "Male" ? "M" : (print?.customerInfo?.gender === "Female" ? "F" : "O")

//         })
//       }

//     })
//     // debugger;
//     const res = await axios.post(url, data);
//     setAlertMessage(res?.data);
//     setOpen(true);

//   };

//   const calculateAgeByDOB = (dobEpoch: number) => {
//     // debugger;
//     if (dobEpoch == null || isNaN(dobEpoch)) {
//       return; // Guard clause for invalid input
//     }

//     const dob = DateTime.fromSeconds(dobEpoch, { zone: "utc" }).startOf("day");
//     const today = DateTime.utc().startOf("day");

//     const diff = today.diff(dob, ["years", "months", "days"]).toObject();
//     return diff.years;
//   };

//   const printOne = async (sample) => {
//     let data = [{
//       "PatientName": sample?.customerInfo?.fullName?.slice(0, 24),
//       "SampleNo": sample?.sampleId,
//       "VisitNo": databyOrderId?.orderData?.visitDisplayId,
//       "BillNo": databyOrderId?.orderData?.orderBillId,
//       "SampleType": sample?.sampleType,
//       "SampleDate": moment(sample?.collectedAt * 1000).format('DD/MM/YYYY h:mm'),
//       "MrnNo": sample?.customerInfo?.appUserDisplayId,
//       "UHID": sample?.customerInfo?.appUserDisplayId,
//       "age": calculateAgeByDOB(sample?.customerInfo?.dobInEpoch),
//       "Gender": sample?.customerInfo?.gender === "Male" ? "M" : (sample?.customerInfo?.gender === "Female" ? "F" : "O")
//       // {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
//     }]
//     // console.log(`data===>`, data)
//     const url = "http://localhost:5050/api/device/GetPrintXpml"

//     const res = await axios.post(url, data)
//     // console.log(`========>`, data);
//     setAlertMessage(res?.data);
//     setOpen(true);
//     // const printContents = document.getElementById(sampleId).innerHTML;
//     // console.log(sampleId, "printContents")
//     // const originalContents = document.body.innerHTML;
//     // document.body.innerHTML = printContents;
//     // window.print();
//     // document.body.innerHTML = originalContents;
//     // location.reload();
//   };
//   const statusOrder = {
//     "pending": 1,
//     "sample generated": 2,
//     "sample collected": 3,
//     "sample transferred": 4,
//   };

//   const AllTestSamples = async () => {
//     let filter: any = {};
//     filter["orderDisplayId"] = orderDisplayId;
//     setLoading(true);

//     const labSampleCollection: any = await phleboservice.labSampleCollection(
//       filter
//     );

//     setGetOrders(() => labSampleCollection?.data?.sampleCollectionItems);
//     setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems?.sort((a: any, b: any) => {
//       return statusOrder[a.status] - statusOrder[b.status];
//     }));
//     ordersByOrderId(
//       labSampleCollection?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderId,
//       loggedInUser?.decodedTokenInfo?.facility?.facilityId
//     );

//     setLoading(false);
//   };

//   const indexOfLastPost = currentPage * postPerPage;
//   const indexOfFirstPost = indexOfLastPost - postPerPage;
//   const currentPostInPage = orderDataByFilter?.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );
//   const ordersByOrderId = async (orderId, facilityId) => {
//     const res = await ordersService.getOrderByOrderId(
//       orderId,
//       facilityId
//       // authToken
//     );
//     setDataByOrderId({ ...databyOrderId, orderData: res?.data?.order });
//   };

//   let checked: boolean;

//   const checkAll = (e: any, allSamples: any) => {
//     let testSamples: any;

//     if (e.target.checked == true) {
//       setUpdateButtonDisabled(true)
//       checked = true;
//       setSelectAll(true);

//       testSamples = allSamples?.filter(
//         (items: any) =>
//           items?.sampleId === null && (items?.sampleType !== null && items?.sampleType !== undefined && items?.sampleType !== "") &&
//           !items?.isCombinedTest &&
//           items?.status === SAMPLE_COLLECTION_STATUS?.PENDING || items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED
//       );
//       testSamples?.map((items: any) => (items.checked = true));
//       setSelectedTests(testSamples);
//     } else {
//       setUpdateButtonDisabled(false)
//       checked = false;

//       testSamples = allSamples?.filter((items: any) => items?.sampleId === null || items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED);
//       testSamples?.map((items: any) => (items.checked = false));
//       setSelectedTests(testSamples);
//       setSelectedTests([]);

//       setSelectAll(false);
//     }
//     if (testSamples?.some((objSel: any) => objSel?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)) {
//       setIsGenerated(() => true);
//     } else {
//       setIsGenerated(() => false);
//     }

//     setDisableBarCode(() => false);

//   };
//   const checkOne = (e: any, sample: any) => {
//     let tempSelectedTests = [...selectedTests];
//     if (e.target.checked == true) {
//       // setAllNotChecked(false);
//       setUpdateButtonDisabled(true)
//       checked = true;
//       setSelectAll(true);
//       getOrders?.map((items: any) => {
//         if (sample?.fulfillmentId === items?.fulfillmentId) items.checked = true;
//       });

//       selectedTests?.map((items: any) => {
//         if (items?.fulfillmentId === sample?.sample) {
//           items.checked = true;
//         }
//       });
//       tempSelectedTests.push(sample);
//       setSelectedTests(tempSelectedTests);
//     } else {
//       setUpdateButtonDisabled(false)
//       // setAllNotChecked(false);
//       checked = false;
//       selectedTests?.map((items: any) => {
//         if (items?.fulfillmentId === sample?.sample) {
//           items.checked = false;
//         }
//       });

//       getOrders?.map((items: any) => {
//         if (sample?.fulfillmentId === items?.fulfillmentId) items.checked = false;
//       });

//       tempSelectedTests.map((fulfillment: any) => {
//         if (fulfillment?.fulfillmentId == sample?.fulfillmentId) {
//           let index = tempSelectedTests.indexOf(fulfillment);
//           tempSelectedTests.splice(index, 1);
//           setSelectedTests(tempSelectedTests);
//         }
//       });
//     }

//     if (tempSelectedTests?.some((objSel: any) => objSel?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)) {
//       setIsGenerated(() => true);
//     } else {
//       setIsGenerated(() => false);
//     }
//     setDisableBarCode(() => false);
//   };

//   const hidingPrintBarcodeButton = () => {
//     let tests;

//     if (currentPostInPage) {
//       tests = currentPostInPage.filter(
//         (items: any) => items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED
//         // ||
//         // items?.status === "sample transferred"
//       );
//       // tests.push(items);
//       // tests.map((items: any) => (items.checked = true));
//       if (tests.length > 0) {
//         setHidePrintAll(true);
//       }
//     }

//     // setSelectedTests(testSamples);
//   };
//   const hidingPrintBarcodeButtons = () => {
//     let testsTransf;

//     if (currentPostInPage) {
//       testsTransf = currentPostInPage.filter(
//         (items: any) =>
//           // items?.status === "sample collected"
//           // ||
//           items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED
//       );
//       // tests.push(items);
//       // tests.map((items: any) => (items.checked = true));
//       if (testsTransf.length > 0) {
//         setHidePrintAll(true);
//       }
//     }

//     // setSelectedTests(testSamples);
//   };
//   const barcodeId = customAlphabet("0123456789", 12);
//   // console.log(databyOrderId?.orderData?.customerInfo?.appUserDisplayId,databyOrderId?.orderData?.customerInfo?.fullName,"databyOrderId?.customerInfo?.fullName")
//   const generateSampleId = async (tetsId: any) => {
//     let sequenceNo
//     try {
//       const response = await ordersService.getUHIDfromSequenceNumber(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         "SAMPLE_TYPE", databyOrderId?.orderData?.customerInfo?.appUserDisplayId,
//         databyOrderId?.orderData?.customerInfo?.fullName
//       );
//       sequenceNo = response?.data?.sequenceNo;
//       if (sequenceNo !== "null" && sequenceNo?.length > 0) {
//         return sequenceNo;
//       }

//     } catch (err) {
//       // console.log(err);
//     }
//     return sequenceNo;
//   };

//   const [disableBarCode, setDisableBarCode] = useState(false);
//   // console.log(selectedTests, "selectedTests");

//   const settingBarcodeId = async (sampleStatusType: string) => {
//     setDisableBarCode(() => true);
//     let samplestatus = false;
//     const currentDate = new Date();
//     const dateTimeString = moment(currentDate).format('DD/MM/YYYY h:mm A');
//     // debugger;
//     const labSampleCollection: any = await phleboservice.generateBarCodeBySample(selectedTests, orderDisplayId, sampleStatusType);
//     // debugger;
//     if (labSampleCollection?.data?.sampleId?.length === 0) {
//       setAlertMessage(labSampleCollection?.data?.message);
//       setOpen(true);
//       return;
//     } else {
//       if (sampleStatusType !== "Print") {
//         setAlertMessage(labSampleCollection?.data?.message);
//         setOpen(true);
//       }
//       setSelectedTests([...labSampleCollection?.data?.sampleId]);;
//     }

//     //#region  this code is moved to Above API

//     // const objSampleType = process.env.NEXT_PUBLIC_GENERATEBARCODEBYSAMPLETYPE || false;

//     // for (const selItems of selectedTests) {
//     //   const labSampleCollection: any = await phleboservice.getTestByTestId(selItems?.testId, orderDisplayId);

//     //   //  console.log(labSampleCollection?.data?.sampleCollectionItems?.[0]?.sampleId, "sampleCollectionItems");
//     //   if (!labSampleCollection?.data?.sampleCollectionItems?.[0]?.sampleId) {

//     //     if (objSampleType) {
//     //       const barcodeExist = selectedTests?.filter(
//     //         (orderSample: any) =>
//     //           orderSample?.sampleType === selItems?.sampleType &&
//     //           orderSample?.sampleId !== null
//     //       );
//     //       if (barcodeExist?.length > 0) {
//     //         if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
//     //           if (selItems?.department === "Clinical Pathology") {
//     //             const nanoId = barcodeId(6);
//     //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
//     //           } else {
//     //             const nanoId = barcodeId(7);
//     //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
//     //           }
//     //         } else {
//     //           selItems.sampleId = barcodeExist[0]?.sampleId;
//     //         }
//     //       } else {
//     //         if (selItems?.department === "Clinical Pathology") {
//     //           const nanoId = barcodeId(6);
//     //           selItems.sampleId = await generateSampleId(selItems?.testId);
//     //         } else {
//     //           const nanoId = barcodeId(7);
//     //           selItems.sampleId = await generateSampleId(selItems?.testId);
//     //         }
//     //       }

//     //     } else {
//     //       const barcodeExist = selectedTests?.filter(
//     //         (orderSample: any) =>
//     //           orderSample?.department === selItems?.department &&
//     //           orderSample?.sampleType === selItems?.sampleType &&
//     //           orderSample?.sampleId !== null
//     //       );

//     //       if (barcodeExist?.length > 0) {
//     //         if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
//     //           if (selItems?.department === "Clinical Pathology") {
//     //             const nanoId = barcodeId(6);
//     //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
//     //           } else {
//     //             const nanoId = barcodeId(7);
//     //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
//     //           }
//     //         } else {
//     //           selItems.sampleId = barcodeExist[0]?.sampleId;
//     //         }
//     //       } else {
//     //         if (selItems?.department === "Clinical Pathology") {
//     //           const nanoId = barcodeId(6);
//     //           selItems.sampleId = await generateSampleId(selItems?.testId);
//     //         } else {
//     //           const nanoId = barcodeId(7);
//     //           selItems.sampleId = await generateSampleId(selItems?.testId);
//     //         }
//     //       }
//     //     }
//     //   }
//     // }

//     //#endregion



//     const updatedPrintAllBarcodesArray = [...printAllBarcodesArray];
//     orderDataByFilter?.forEach((item: any) => {
//       const filter = updatedPrintAllBarcodesArray?.filter((e) => e?.sampleId === item?.sampleId);
//       if (filter.length === 0) {
//         updatedPrintAllBarcodesArray.push({ ...item, dateTimeString });
//       }
//     });
//     if (samplestatus === false) {
//       setPrintAllBarcodesArray(updatedPrintAllBarcodesArray);
//       setGetOrders([...selectedTests]);

//       collectSamples(sampleStatusType);
//       setHidePrintAll(true);
//     }
//   };

//   const collectSamples = async (sampleStatus) => {

//     // below code is already implemented in backend API while generating sample Number
//     // let body: any[] = [];
//     // for (const contest of selectedTests) {
//     //   if (contest?.sampleId === null || contest?.sampleId === undefined || contest?.sampleId === '' || contest?.sampleId === ' ') {

//     //   } else {
//     //     body.push({
//     //       sampleCollectionItemId: contest?.sampleCollectionItemId,
//     //       sampleId: contest?.sampleId,
//     //     });
//     //   }
//     // }
//     // if(body?.length>0){
//     //   try {
//     //     await phleboservice.collectSample(body, sampleStatus);
//     //     // Handle success if needed
//     //   } catch (err) {
//     //     const message = `Error Updating fulfillment status`;
//     //     // Handle error, e.g., toast.error(message);
//     //   }
//     // }

//     setSelectedTests([]);
//     AllTestSamples();
//   };

//   const updateSamples = async (url) => {
//     let body: any = [];
//     body = {
//       consentDocumentUrl: url,
//     };
//     await phleboservice
//       .update(body, consentSample?.sampleCollectionItemId)
//       .then((response: any) => { })
//       .catch((err) => {
//         const message = `Error Updating fulfillment status`;

//         // toast.error(message);
//       });
//     AllTestSamples();
//     // AllTestSamples();
//   };

//   const cancelSamples = async () => {
//     let body = {};
//     for (const contest of selectedTests) {
//       body = {
//         status: "cancelled",
//       };

//       try {
//         await phleboservice.cancelSample(body, contest?.sampleCollectionItemId);
//       } catch (err) {
//         const message = `Error Updating sample status`;
//       }
//     }

//     setSelectedTests([]);
//     AllTestSamples();
//   };

//   const changeToPending = async () => {
//     let body: any = {};
//     for (const contest of selectedTests) {
//       body = {
//         status: "pending",
//         sampleId: "",
//       };
//       try {
//         await phleboservice.cancelSample(body, contest?.sampleCollectionItemId);
//       } catch (err) {
//         const message = `Error Updating fulfillment status`;
//       }
//     }

//     setSelectedTests([]);
//     AllTestSamples();
//   };

//   const updatingSubStatus = (e: any, item: any) => {

//     const existingItemIndex = subStatusArray?.findIndex(
//       (option) =>
//         option.sampleCollectionItemId === item?.sampleCollectionItemId
//     );
//     if (e.target.value === "Select Substatus") {
//       subStatusArray.splice(existingItemIndex, 1);
//     }
//     else {
//       const selectedOption = {
//         sampleCollectionItemId: item?.sampleCollectionItemId,
//         status: item?.status,
//         subStatus: e.target.value,
//       };
//       if (existingItemIndex !== -1) {
//         // Update the status of the existing item
//         const updatedOptions = [...subStatusArray];
//         updatedOptions[existingItemIndex].status = selectedOption.status;
//         updatedOptions[existingItemIndex].subStatus = e.target.value;
//         setSubStatusArray(updatedOptions);
//       } else {
//         // Add a new item to the array
//         setSubStatusArray([...subStatusArray, selectedOption]);
//       }
//     }

//     setSelectedTests([]);
//   };

//   const saveSubstatus = () => {
//     subStatusArray?.map((items) => {
//       let body = {
//         status: items?.status,
//         subStatus: items?.subStatus,
//       };
//       phleboservice
//         .cancelSample(body, items?.sampleCollectionItemId)
//         .then((response: any) => {
//           AllTestSamples();
//         })
//         .catch((err) => {
//           const message = `Error Updating status`;
//           // toast.error(message);
//         });
//     });
//   };

//   const consentForm = (sampleInConsent: any, idx: any) => {
//     setSelectedRowIndex(idx);
//     setConsentForms(true);
//     setPatientConsentModal(true);

//     setConsentSample(sampleInConsent);
//     AllTestSamples();
//   };

//   // const Print = () =>{
//   //   let printContents = document.getElementById('printbarcode').innerHTML;
//   //   let originalContents = document.body.innerHTML;
//   //   document.body.innerHTML = printContents;
//   //   window.print();
//   //  document.body.innerHTML = originalContents;

//   // }

//   let signatureURL = "";

//   //Uncomment from here when consent form comes from IAM
//   //  let signatureURL=''
//   // let getScopes: any = [];

//   // getScopes = useAppSelector(
//   //   (state: any) => state?.preferences
//   // );

//   // const [consentTemplate, setConsentTemplate] = useState("");
//   // const templateFunc = async () => {

//   //   if (getScopes?.length > 0) {
//   //     const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.PHLEBO_CONCENT_FORM);
//   //     setConsentTemplate(scopesFromPreference?.[0]?.preferenceInfo?.template)
//   //         console.log(scopesFromPreference?.[0]?.preferenceInfo?.template, "sampledata in consent");

//   //   }
//   //   // const res = await iamService.getPreferenceByPreferenceType(
//   //   //   "PHLEBO_CONCENT_FORM"
//   //   // );
//   //   // setConsentTemplate(res?.preferenceInfo?.template);
//   // };

//   // let signurl=consentTemplate.document.getElementById('sig-dataUrl').innerHTML;

//   //   const consentTemplate = `
//   //   <!DOCTYPE html>
//   //   <html>
//   //     <style>
//   //       .body {
//   //         width: 100%
//   //       }

//   //       .sub-headings {
//   //         font-weight: bold;
//   //       }

//   //       .paragraph {
//   //         padding-left: 16px;
//   //       }

//   //       .grid-container {

//   //         grid-template-columns: auto auto auto;
//   //               max-width:100;
//   //       }


//   //       .grid-item1 {
//   //           padding: 1px;
//   //           text-align: justify;
//   //           width:30%;
//   //       position:absolute;

//   //         }


//   //       .grid-item2 { 
//   //         text-align: justify;

//   //         }

//   //       .parent {
//   //         display: grid;
//   //         grid-template-columns: 1fr 1fr;
//   //         text-align: center;
//   //         border-top: 2px solid gray;
//   //         border-bottom: 2px solid gray;
//   //       }

//   //       .child1 {
//   //         padding: 6px;
//   //         text-align: center;
//   //       }

//   //       .child2 {
//   //         padding: 6px;
//   //         text-align: center;
//   //       }

//   //       #sig-canvas {
//   //         border: 2px dotted #CCCCCC;
//   //         border-radius: 10px;
//   //         cursor: crosshair;
//   //       }

//   //       .display {
//   //         display: none;
//   //       }

//   //       .submit-buttons {
//   //         padding: 2%;
//   //       }

//   //       .sig-text {
//   //         text-align: center;
//   //         width: 100%;
//   //       }

//   //       .finalSignImg {
//   //         margin: 0;
//   //         height: 5px;
//   //         scale: 25%;
//   //       }

//   //       .overlay {
//   //         height: 0%;
//   //         width: 100%;
//   //         position: fixed;
//   //         z-index: 1;
//   //         top: 0;
//   //         background-color: white;
//   //         background-color: white;
//   //         overflow-y: hidden;
//   //       }

//   //       .overlay-content {
//   //         position: relative;
//   //         top: 4%;
//   //         width: 100%;
//   //         text-align: center;
//   //       }

//   //       .overlay a {
//   //         padding: 8px;
//   //         text-decoration: none;
//   //         font-size: 36px;
//   //         color: black;
//   //         display: block;
//   //         transition: 0.3s;
//   //       }

//   //       .overlay a:hover,
//   //       .overlay a:focus {
//   //         color: black;
//   //       }

//   //       .closebtn {
//   //         position: absolute;
//   //         top: 8px;
//   //         right: 8px;
//   //         font-size: 25px !important;
//   //       }

//   //       @media screen and (max-height: 450px) {
//   //         .overlay {
//   //           overflow-y: auto;
//   //         }

//   //         .overlay a {
//   //           font-size: 15px
//   //         }

//   //         .closebtn {
//   //           font-size: 40px !important;
//   //           top: 10px;
//   //           right: 10px;
//   //         }
//   //       }
//   //     </style>
//   //     <body>
//   //       <div id='myNav' class='overlay'>
//   //         <div class='overlay-content'>
//   //           <div class='grid-container'>
//   //             <div class='grid-item2 '>
//   //               <div class='container'>
//   //                 <div class='row sig-text' id='sig-text'>
//   //                   <div>
//   //                     <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
//   //                     <div class='row'>
//   //                       <div class='col-md-12'>
//   //                         <canvas id='sig-canvas' width='1325' height='525'> Error </canvas>
//   //                       </div>
//   //                     </div>
//   //                     <div class='row submit-buttons'>
//   //                       <div class='col-md-12'>
//   //                         <button class='btn btn-primary' style=' background-color: #90ee90	' id='sig-submitBtn' onclick='closeNav()'>Submit Signature</button>
//   //                         <button class='btn btn-default' style=' background-color: #90ee90	' id='sig-clearBtn'>Clear Signature</button>
//   //                       </div>
//   //                     </div>
//   //                     <br />
//   //                     <div class='row display'>
//   //                       <div class='col-md-12'>
//   //                         <textarea id='sig-dataUrl' class='form-control' rows='5'>Signature Url!</textarea>
//   //                       </div>
//   //                     </div>
//   //                     <br />
//   //                     <span>
//   //                       <div class='finalSignImg'>
//   //                         <img id='sig-image' />
//   //                       </div>
//   //                     </span>
//   //                   </div>
//   //                 </div>
//   //               </div>
//   //               </p>
//   //               <br>
//   //             </div>
//   //           </div>
//   //         </div>
//   //       </div>
//   //       <p style='font-size: 15px; text-align:center;  font-weight:bold;'>INFORMED CONSENT FOR {{testName}} TEST</p>
//   //       <p style='font-size: 18px; text-align:center;  font-weight:bold;'>Department - {{departmentName}}</p>
//   //       <div style='padding: 8px'></div>
//   //       <div class='parent'>
//   //         <div class='child1'> Patient Name :{{customerName}} </div>
//   //         <div class='child2'> UHID :{{UHID}} </div>
//   //         <div class='child1'> Gender :{{gender}} </div>
//   //         <div class='child2'> DoB :{{DOB}} </div>
//   //       </div>
//   //       <div style='padding:20px'>
//   //         <p style='font-size: 18px; text-align:center;  font-weight:bold;'>{{testName}} (Sample Type: {{sampleType}} )</p>
//   //         <span class='sub-headings'> {{testDescription}} </span>
//   //         <br>
//   //         <p class=''>
//   //           <span class='sub-headings'> If your test is positive you may be prescribed additional tests which may include tests to: </span>
//   //           </br>
//   //           <br> 1. confirm the result <br> 2. help your physician decide the best treatment for you <br>
//   //         </p>
//   //       </div>
//   //       <div style='padding: 20px'>
//   //         <span class='sub-headings'> “In case of clients sent by companies for Pre-employment/ Annual/ Pre-Insurance/Other - I agree that the results of my tests will be sent to the company directly” </span>
//   //         <br>
//   //         <p class=''> I have read this form and I agree to being tested for the diagnosis of above mentioned infections. <br>
//   //           <br>
//   //         </p>
//   //       </div>
//   //       <div style='padding: 0px 0px 0px 0px'>
//   //         <div class='grid-container'>
//   //           <div class='grid-item1'>
//   //             <h4 for='Name'>Customer Name: <span> {{customerName}} </span>
//   //             </h4>
//   //             <br>
//   //             <h4 for='date'>Date: <span> {{date}} </span>
//   //             </h4>
//   //             <br>
//   //           </div>
//   //           <div class='grid-item2 '>
//   //             <div class='container'>
//   //               <div class='row sig-text' id='sig-text'>
//   //                 <div class=''>
//   //                   <h4>Customer Signature: <span></span>
//   //                     <span>
//   //                       <div class='finalSignImg'>
//   //                         <img id='main-sig-image' />
//   //                       </div>
//   //                     </span>
//   //                   </h4>
//   //                   <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
//   //                   <div class='row submit-buttons'>
//   //                     <div class='col-md-12'>
//   //                       <div class='btn btn-default' id='click-signBtn' style='font-size:20px; cursor:pointer;  color:#fff;' onclick='openNav()'><span style="background-color:SlateBlue; padding: 10px; "> Click here to capture signature</span></div>
//   //                     </div>
//   //                   </div>
//   //                   <br />
//   //                   <br />
//   //                 </div>
//   //               </div>
//   //             </div>
//   //             </p>
//   //             <br>
//   //           </div>
//   //         </div>
//   //         <br>
//   //         </p>
//   //       </div>
//   //       <script>
//   //         (function() {
//   //           window.requestAnimFrame = (function(callback) {
//   //             return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || window.oRequestAnimationFrame || window.msRequestAnimaitonFrame || function(callback) {
//   //               window.setTimeout(callback, 1000 / 60);
//   //             };
//   //           })();
//   //           var canvas = document.getElementById('sig-canvas');
//   //           var ctx = canvas.getContext('2d');
//   //           ctx.strokeStyle = '#222222';
//   //           ctx.lineWidth = 4;
//   //           var drawing = false;
//   //           var mousePos = {
//   //             x: 0,
//   //             y: 0
//   //           };
//   //           var lastPos = mousePos;
//   //           canvas.addEventListener('mousedown', function(e) {
//   //             drawing = true;
//   //             lastPos = getMousePos(canvas, e);
//   //           }, false);
//   //           canvas.addEventListener('mouseup', function(e) {
//   //             drawing = false;
//   //           }, false);
//   //           canvas.addEventListener('mousemove', function(e) {
//   //             mousePos = getMousePos(canvas, e);
//   //           }, false);
//   //           canvas.addEventListener('touchstart', function(e) {}, false);
//   //           canvas.addEventListener('touchmove', function(e) {
//   //             var touch = e.touches[0];
//   //             var me = new MouseEvent('mousemove', {
//   //               clientX: touch.clientX,
//   //               clientY: touch.clientY
//   //             });
//   //             canvas.dispatchEvent(me);
//   //           }, false);
//   //           canvas.addEventListener('touchstart', function(e) {
//   //             mousePos = getTouchPos(canvas, e);
//   //             var touch = e.touches[0];
//   //             var me = new MouseEvent('mousedown', {
//   //               clientX: touch.clientX,
//   //               clientY: touch.clientY
//   //             });
//   //             canvas.dispatchEvent(me);
//   //           }, false);
//   //           canvas.addEventListener('touchend', function(e) {
//   //             var me = new MouseEvent('mouseup', {});
//   //             canvas.dispatchEvent(me);
//   //           }, false);

//   //           function getMousePos(canvasDom, mouseEvent) {
//   //             var rect = canvasDom.getBoundingClientRect();
//   //             return {
//   //               x: mouseEvent.clientX - rect.left,
//   //               y: mouseEvent.clientY - rect.top
//   //             }
//   //           }

//   //           function getTouchPos(canvasDom, touchEvent) {
//   //             var rect = canvasDom.getBoundingClientRect();
//   //             return {
//   //               x: touchEvent.touches[0].clientX - rect.left,
//   //               y: touchEvent.touches[0].clientY - rect.top
//   //             }
//   //           }

//   //           function renderCanvas() {
//   //             if (drawing) {
//   //               ctx.moveTo(lastPos.x, lastPos.y);
//   //               ctx.lineTo(mousePos.x, mousePos.y);
//   //               ctx.stroke();
//   //               lastPos = mousePos;
//   //             }
//   //           }
//   //           document.body.addEventListener('touchstart', function(e) {
//   //             if (e.target == canvas) {
//   //               e.preventDefault();
//   //             }
//   //           }, false);
//   //           document.body.addEventListener('touchend', function(e) {
//   //             if (e.target == canvas) {
//   //               e.preventDefault();
//   //             }
//   //           }, false);
//   //           document.body.addEventListener('touchmove', function(e) {
//   //             if (e.target == canvas) {
//   //               e.preventDefault();
//   //             }
//   //           }, false);
//   //           (function drawLoop() {
//   //             requestAnimFrame(drawLoop);
//   //             renderCanvas();
//   //           })();

//   //           function clearCanvas() {
//   //             canvas.width = canvas.width;
//   //           }
//   //           var sigText = document.getElementById('sig-dataUrl');
//   //           var sigImage = document.getElementById('sig-image');
//   //           var mainSigImg = document.getElementById('main-sig-image');
//   //           var clearBtn = document.getElementById('sig-clearBtn');
//   //           var submitBtn = document.getElementById('sig-submitBtn');
//   //           var clickBtn = document.getElementById('click-signBtn');
//   //           const finalSignUrl = document.getElementById('sig-image');
//   //           clearBtn.addEventListener('click', function(e) {
//   //             clearCanvas();
//   //             sigText.innerHTML = 'Data URL for your signature will go here!';
//   //             sigImage.setAttribute('src', '');
//   //             mainSigImg.setAttribute('src', '');
//   //           }, false);
//   //           submitBtn.addEventListener('click', function(e) {
//   //             var dataUrl = canvas.toDataURL();
//   //             sigText.innerHTML = dataUrl;
//   //             finalSignUrl.setAttribute('src', dataUrl);
//   //             sigImage.setAttribute('src', dataUrl);
//   //             mainSigImg.setAttribute('src', dataUrl);
//   //             document.getElementById('sig-canvas').style.display = 'none';
//   //             submitBtn.style.display = 'none';
//   //             clickBtn.style.display = 'none';
//   //             clearBtn.style.display = 'none';
//   //             bs64 = dataUrl;
//   //             console.log(dataUrl, 'url of sign')
//   //           }, false);
//   //         })();

//   //         function openNav() {
//   //           document.getElementById('myNav').style.height = '100%';
//   //         }

//   //         function closeNav() {
//   //           document.getElementById('myNav').style.height = '0%';
//   //         }
//   //       </script>
//   //     </body>
//   //   </html>
//   // `;

//   const ConsentFormContent = `<!DOCTYPE html>
//   <html>
//   <style>
//   .body {
//     width: 100%
//     overflow: auto;
//     padding-bottom: 120px;   
//     margin: 0;
//     padding: 0;
//     font-family: Arial, sans-serif;
//   }

//   .sub-headings {
//     font-weight: 700
//   }

//   .paragraph {
//     padding-left: 16px
//   }

//   .grid-container {

//     grid-template-columns: auto auto auto;
//     max-width:100;
//   }

//   .grid-item1 {
//     padding: 1px;
//     text-align: justify;
//     width:30%;
// position:absolute;

//   }

//   .grid-item2 {
//     padding: 1px;
//     padding-left:3px;
//   text-align: end;

//   }
//   .grid-item2-overlay { 
//   text-align: justify;

//   }

//   #sig-canvas {
//     border: 2px dotted #ccc;
//     border-radius: 10px;
//     cursor: crosshair
//   }

//   .display {
//     display: none
//   }

//   .submit-buttons {
//     padding: 2%
//   }

//   .sig-text {
//     text-align: center;
//     width: 100%
//   }

//   .finalSignImg {
//     margin: 0;
//     height: 3px;
//     scale: 25%
//   }

//   .overlay {
//     height: 0%;
//     width: 100%;
//     position: fixed;
//     z-index: 1;
//     top: 0;
//     background-color: #fff;
//     background-color: #fff;
//     overflow-y: scroll;
//   }

//   .overlay-content {
//     position: relative;
//     top: 4%;
//     width: 100%;
//     text-align: center
//   }

//   .overlay a {
//     padding: 8px;
//     text-decoration: none;
//     font-size: 36px;
//     color: #000;
//     display: block;
//     transition: .3s
//   }

//   .overlay a:focus,
//   .overlay a:hover {
//     color: #000
//   }
//   .hr1111 {
//     border: none;
//     height: 2px;
//     background-color: #333; /* Dark color for the line */
// }


//   .closebtn {
//     position: absolute;
//     top: 8px;
//     right: 8px;
//     font-size: 25px !important
//   }
//   .page-header{
//     width:100% !important;
//     height:100% !important;
//   }
//   .page-footer{
//     width:100% !important;
//     height:100px !important;
//     position:fixed !important;
//     bottom:0 !important;
//   }


//   @media screen and (max-height:450px) {
//     .overlay {
//       overflow-y: scroll !important;
//     }

//     @page {
//       size: A4;
//       margin: 0;
//   }

//     .overlay a {
//       font-size: 40px
//     }

//     .closebtn {
//       font-size: 15px !important;
//       top: 10px;
//       right: 10px
//     }
//   }
// </style>
//       <body class="content">
//       <div style="overflow-y: scroll; height: 700px;">
//           <div id="myNav" class="overlay">
//               <div class="overlay-content">
//                   <div class="grid-container">
//                       <div class="grid-item2-overlay">
//                           <div class="container">
//                               <div class="row sig-text" id="sig-text">
//                                   <div>
//                                       <div class="row">
//                                           <div class="col-md-12">
//                                               <canvas id="sig-canvas" width="1350" height="650">Error</canvas>
//                                           </div>
//                                       </div>
//                                       <div class="row submit-buttons">
//                                           <div class="col-md-12">
//                                               <button class="btn btn-primary" style="background-color: #90ee90;" id="sig-submitBtn" onclick="closeNav()">Submit Signature</button>
//                                               <button class="btn btn-default" style="background-color: #90ee90;" id="sig-clearBtn">Clear Signature</button>
//                                           </div>
//                                       </div>
//                                       <br />
//                                       <div class="row display">
//                                           <div class="col-md-12">
//                                               <textarea id="sig-dataUrl" class="form-control" rows="5">Signature Url!</textarea>
//                                           </div>
//                                       </div>
//                                       <br />
//                                       <span>
//                                           <div class="finalSignImg">
//                                               <img id="sig-image" />
//                                           </div>
//                                       </span>
//                                   </div>
//                               </div>
//                           </div>
//                           <br />
//                       </div>
//                   </div>
//               </div>
//           </div>
//           <div class="empty-header"></div>
//           <table style="width: 100%;">
//     <thead>
//         <tr>
//             <td colspan="2" style="text-align: center;">
//                 <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}" />
//                 <h1 style="font-size: 20px;">Apollo Clinic</h1>
//                 <h3 style="font-size: 15px; margin-top: 0; margin-bottom: 0px;">CONSENT FORM</h3>
//                 <span class="hr1111"><hr /></span>
//             </td>
//         </tr>
//     </thead>
//     <tbody>
//         <tr>
//             <td style="padding: 10px; width: 50%; font-size: px; text-align: left;">
//                 <span style="font-weight: bold;">Patient Name</span>
//                 <span style="padding-right: 20px;">:</span>
//                 <span>${consentSample?.customerInfo?.fullName}</span>
//             </td>
//             <td style="padding: 10px; width: 50%; font-size: 15px; text-align: left;">
//                 <span style="font-weight: bold; padding-right: 20px;">Age</span>
//                 <span style="padding-right: 20px;">:</span>
//                 <span>${dobInEpochToAge(dateNew(consentSample?.customerInfo?.dobInEpoch))}</span>
//             </td>
//         </tr>
//         <tr>
//             <td style="padding: 10px; font-size: 15px; text-align: left;">
//                 <span style="font-weight: bold; padding-right: 20px;">UHID</span>
//                 <span>:</span>
//                 <span style="padding-left: 10px;">${consentSample?.customerInfo?.appUserDisplayId}</span>
//             </td>
//             <td style="padding: 10px; font-size: 15px; text-align: left;">
//                 <span style="font-weight: bold; padding-right: 20px;">Company Name</span>
//                 <span>:</span>
//                 <span>${consentSample?.employerInfo?.employerName || "--"}</span>
//             </td>
//         </tr>
//         <tr>
//             <td colspan="2">
//                 <div style="">
//                     <p style="padding: 8px; line-height: 2; font-size: 15px;">
//                         I, <b>${consentSample?.customerInfo?.fullName}</b>, an employee of <b>${consentSample?.employerInfo?.employerName ? consentSample?.employerInfo?.employerName : "--"}</b> (Company), want to inform you that I am not interested
//                         in getting <b>${consentSample?.testName}</b> tests done, which is a part of my routine health check package. I claim the above statement in my full consciousness.
//                     </p>
//                 </div>
//             </td>
//         </tr>
//         <tr >
//             <td style="font-size: 15px; white-space: nowrap;">
//                 <span style="display: inline-bock; font-weight: bold; height: 100px; padding-right: 20px; line-height: 100px;">Patient Signature :</span>
//                 <span style="display: inline-block;">
//                     <b><img id="main-sig-image" style="height: 100px; width: 200px; padding-left: 5px;" /></b>
//                 </span>
//                 <span class="btn btn-default" id="click-signBtn" style="font-size: 15px; cursor: pointer; color: #fff; background-color: SlateBlue; padding: 10px; line-height: 100px;  padding-top: 20px; " onclick="openNav()">
//                     Click here to capture signature
//                 </span>
//             </td>
//             <td style="padding: 10px; font-size: 15px; text-align: left;">
//                 <span style="font-weight: bold; padding-right: 20px;">Date:</span>
//                 <span id="todaysDate"></span>
//             </td>
//         </tr>
//     </tbody>
//     <tfoot>
//         <tr>
//             <td class="footer" colspan="2">
//                 <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" />
//             </td>
//         </tr>
//     </tfoot>
// </table>
// <script>
//               var today = new Date().toLocaleString("en-US");
//               document.getElementById("todaysDate").textContent = today;

//               (function () {
//                   window.requestAnimFrame = (function (callback) {
//                       return (
//                           window.requestAnimationFrame ||
//                           window.webkitRequestAnimationFrame ||
//                           window.mozRequestAnimationFrame ||
//                           window.oRequestAnimationFrame ||
//                           window.msRequestAnimaitonFrame ||
//                           function (callback) {
//                               window.setTimeout(callback, 1000 / 60);
//                           }
//                       );
//                   })();
//                   var canvas = document.getElementById("sig-canvas");
//                   var ctx = canvas.getContext("2d");
//                   ctx.strokeStyle = "#222222";
//                   ctx.lineWidth = 4;
//                   var drawing = false;
//                   var mousePos = {
//                       x: 0,
//                       y: 0,
//                   };
//                   var lastPos = mousePos;
//                   canvas.addEventListener(
//                       "mousedown",
//                       function (e) {
//                           drawing = true;
//                           lastPos = getMousePos(canvas, e);
//                       },
//                       false
//                   );
//                   canvas.addEventListener(
//                       "mouseup",
//                       function (e) {
//                           drawing = false;
//                       },
//                       false
//                   );
//                   canvas.addEventListener(
//                       "mousemove",
//                       function (e) {
//                           mousePos = getMousePos(canvas, e);
//                       },
//                       false
//                   );
//                   canvas.addEventListener("touchstart", function (e) {}, false);
//                   canvas.addEventListener(
//                       "touchmove",
//                       function (e) {
//                           var touch = e.touches[0];
//                           var me = new MouseEvent("mousemove", {
//                               clientX: touch.clientX,
//                               clientY: touch.clientY,
//                           });
//                           canvas.dispatchEvent(me);
//                       },
//                       false
//                   );
//                   canvas.addEventListener(
//                       "touchstart",
//                       function (e) {
//                           mousePos = getTouchPos(canvas, e);
//                           var touch = e.touches[0];
//                           var me = new MouseEvent("mousedown", {
//                               clientX: touch.clientX,
//                               clientY: touch.clientY,
//                           });
//                           canvas.dispatchEvent(me);
//                       },
//                       false
//                   );
//                   canvas.addEventListener(
//                       "touchend",
//                       function (e) {
//                           var me = new MouseEvent("mouseup", {});
//                           canvas.dispatchEvent(me);
//                       },
//                       false
//                   );

//                   function getMousePos(canvasDom, mouseEvent) {
//                       var rect = canvasDom.getBoundingClientRect();
//                       return {
//                           x: mouseEvent.clientX - rect.left,
//                           y: mouseEvent.clientY - rect.top,
//                       };
//                   }

//                   function getTouchPos(canvasDom, touchEvent) {
//                       var rect = canvasDom.getBoundingClientRect();
//                       return {
//                           x: touchEvent.touches[0].clientX - rect.left,
//                           y: touchEvent.touches[0].clientY - rect.top,
//                       };
//                   }

//                   function renderCanvas() {
//                       if (drawing) {
//                           ctx.moveTo(lastPos.x, lastPos.y);
//                           ctx.lineTo(mousePos.x, mousePos.y);
//                           ctx.stroke();
//                           lastPos = mousePos;
//                       }
//                   }
//                   document.body.addEventListener(
//                       "touchstart",
//                       function (e) {
//                           if (e.target == canvas) {
//                               e.preventDefault();
//                           }
//                       },
//                       false
//                   );
//                   document.body.addEventListener(
//                       "touchend",
//                       function (e) {
//                           if (e.target == canvas) {
//                               e.preventDefault();
//                           }
//                       },
//                       false
//                   );
//                   document.body.addEventListener(
//                       "touchmove",
//                       function (e) {
//                           if (e.target == canvas) {
//                               e.preventDefault();
//                           }
//                       },
//                       false
//                   );
//                   (function drawLoop() {
//                       requestAnimFrame(drawLoop);
//                       renderCanvas();
//                   })();

//                   function clearCanvas() {
//                       canvas.width = canvas.width;
//                   }
//                   var sigText = document.getElementById("sig-dataUrl");
//                   var sigImage = document.getElementById("sig-image");
//                   var mainSigImg = document.getElementById("main-sig-image");
//                   var clearBtn = document.getElementById("sig-clearBtn");
//                   var submitBtn = document.getElementById("sig-submitBtn");
//                   var clickBtn = document.getElementById("click-signBtn");
//                   const finalSignUrl = document.getElementById("sig-image");
//                   clearBtn.addEventListener(
//                       "click",
//                       function (e) {
//                           clearCanvas();
//                           sigText.innerHTML = "Data URL for your signature will go here!";
//                           sigImage.setAttribute("src", "");
//                           mainSigImg.setAttribute("src", "");
//                       },
//                       false
//                   );
//                   submitBtn.addEventListener(
//                       "click",
//                       function (e) {
//                           var dataUrl = canvas.toDataURL();
//                           sigText.innerHTML = dataUrl;
//                           finalSignUrl.setAttribute("src", dataUrl);
//                           sigImage.setAttribute("src", dataUrl);
//                           mainSigImg.setAttribute("src", dataUrl);
//                           document.getElementById("sig-canvas").style.display = "none";
//                           submitBtn.style.display = "none";
//                           clickBtn.style.display = "none";
//                           clearBtn.style.display = "none";
//                           bs64 = dataUrl;
//                       },
//                       false
//                   );
//               })();

//               function openNav() {
//                   document.getElementById("myNav").style.height = "100%";
//               }

//               function closeNav() {
//                   document.getElementById("myNav").style.height = "0%";
//               }
//           </script>
//           </div>
//       </body>
//   </html>`;

//   const data: any = {
//     customerName: consentSample?.customerInfo?.fullName,
//     UHID: consentSample?.customerInfo?.appUserDisplayId,
//     gender: consentSample?.customerInfo?.gender,
//     DOB: dateNew(consentSample?.customerInfo?.dobInEpoch),
//     testName: consentSample?.testName,
//     departmentName: consentSample?.department,
//     sampleType: consentSample?.sampleType,
//     testDescription: consentSample?.testDescription,
//     // customerEmail: schemaData?.appUserInfo?.communication?.emailId
//     customerSignature: "",
//     // date: new Date().toLocaleString(),
//     date: moment(new Date()).unix(),
//     consentBloburl: consentFormBloburl

//   };

//   const template: any = Handlebars.compile(ConsentFormContent);
//   let finalConsentTemplate: any = template(data);

//   const acceptConsent = async () => {
//     let consentFormFrame = document.getElementById("consentFormFrame");
//     let frameContent =
//       "<!DOCTYPE html>" +
//       consentFormFrame.contentWindow.document.documentElement.innerHTML +
//       "</html>";

//     const data = {
//       photoid: "123",
//       thumbnailWidth: 65,
//       thumbnailHeight: 65,
//       file: frameContent,
//     };
//     const uploadResult = await blobService.uploadDocStringToBlob(frameContent);
//     const result = JSON.parse(JSON.stringify(uploadResult));
//     // setBlobUrl(result.data.data.blobUrl);

//     setConsentFormBloburl(result.data.data.blobUrl);
//     updateSamples(result.data.data.blobUrl);
//     AllTestSamples();
//   };

//   const onClosed = (e: any) => {
//     SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
//     acceptConsent();
//   };

//   const closing = (e: any) => {
//     SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
//   };


//   orderDataByFilter?.map((items) => {
//     if (
//       printAllBarcodesArray?.filter(
//         (print) => print?.sampleId === items?.sampleId
//       )?.length === 0
//     ) {
//       const currentDate = new Date();
//       const dateTimeString = moment(currentDate).format('DD-MM-YYYY h:mm A');
//       const sampleObj = orderDataByFilter?.filter(
//         (print) => print.sampleId === items?.sampleId
//       );
//       sampleObj?.map((samples) => {
//         if (
//           printAllBarcodesArray?.filter(
//             (print) => print?.sampleId === samples?.sampleId
//           )?.length === 0
//         ) {
//           printAllBarcodesArray.push({ ...samples, dateTimeString: dateTimeString });
//         }
//       });
//     }
//   });
//   const narrowBarWidth = 0.165; // Adjust to your specific requirement, e.g., 0.165, 0.50, etc.

//   // Function to determine PCS value requirements based on the narrow bar width
//   const getPcsValueRequirement = (nbWidth) => {
//     if (nbWidth >= 0.165 && nbWidth <= 0.50) {
//       return 0.60;
//     } else if (nbWidth >= 0.130 && nbWidth <= 0.156) {
//       return 0.85;
//     } else {
//       return 'Out of specified range'; // Indicates that the width is out of the specified range
//     }
//   };

//   // Calculate PCS value requirement
//   const pcsValueRequirement = getPcsValueRequirement(narrowBarWidth);

//   // Convert narrow bar width to the unit expected by the Barcode component (if needed)
//   const narrowBarWidthInUnits = narrowBarWidth * 10; // Assuming the Barcode component expects units in a different scale

//   // Log PCS value requirement for debugging
//   // console.log(`PCS Value Requirement: ${pcsValueRequirement}`);

//   useEffect(() => {
//     // templateFunc();    Uncomment when consent form comes from IAM
//     AllTestSamples();
//     setPrintAllBarcodesArray(printAllBarcodesArray);
//     getSampleTypes();
//   }, [
//     orderDisplayId,
//     loggedInUser,
//     printAllBarcodesArray,

//     // getScopes?.length   Uncomment when consent form comes from IAM
//   ]);
//   const getSampleTypes = async () => {
//     try {
//       const response = await masterApprovalService.getAllSampleTypes(); //await axios.get('https://masters-ahll-play.azurewebsites.net/sample/types?clientId=hgfdh');
//       const responseData = response.data;
//       setSampleTypeNameList(responseData?.sampleTypes?.sort((a: any, b: any) => a?.sampleTypeName.localeCompare(b?.sampleTypeName)));
//     } catch (error) {
//       console.error('Error fetching data:', error.message);
//     }
//   }
//   useEffect(() => {
//     hidingPrintBarcodeButton();
//     hidingPrintBarcodeButtons();
//   }, [currentPostInPage]);


//   // const getAgeFromEpoch = (dob: any) => {
//   //   var currentDate = new Date(dob);
//   //   if (dob == null || dob == "") {
//   //     return false;
//   //   } else {
//   //     var diffYears = currentDate.getFullYear();
//   //     var diffMonths = currentDate.getMonth();
//   //     var diffDays = currentDate.getDate();

//   //     var now = new Date();
//   //     var currentYear = now.getFullYear();
//   //     var currentMonth = now.getMonth();
//   //     var currentDay = now.getDate();

//   //     let yearAge = currentYear - diffYears;

//   //     if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
//   //     else {
//   //       yearAge--;
//   //       var monthAge = 12 + currentMonth - diffMonths;
//   //     }

//   //     if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
//   //     else {
//   //       monthAge--;
//   //       var dateAge = 31 + currentDay - diffDays;

//   //       if (monthAge < 0) {
//   //         yearAge--;
//   //       }
//   //     }
//   //     let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
//   //       monthAge == -1 ? 11 : monthAge 
//   //     }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
//   //     return age;
//   //   }
//   // };

//   function getAgeFromEpoch(epochSeconds) {
//     let currentTimestamp = Math.floor(Date.now() / 1000);
//     let ageInSeconds = currentTimestamp - epochSeconds;
//     let ageInYears = ageInSeconds / (60 * 60 * 24 * 365.25);  // Average year length, accounting for leap years
//     ageInYears = Math.floor(ageInYears);
//     return ageInYears;
//   }

//   const updatingSampleTypeName = (e: any, index: any, idx: any) => {

//     orderDataByFilter?.map((item: any) => {
//       if (item?.testId === index) {
//         setUpdatedSampleTestName(() => e.target.value);
//         setEnableUpdatedButton(() => idx);
//         setUpdateButtonDisabled(() => false);
//       }
//     })
//   }
//   const updateSampleType = async (sampleData: any) => {
//     let body = {
//       sampleType: updatedSampleTestName,
//     };
//     await phleboservice
//       .updateSampleType(body, sampleData?.sampleCollectionItemId)
//       .then((response: any) => {
//         AllTestSamples();
//         setAlertMessage("Sample Type Updated Successfully")
//         setOpen(true);
//         setUpdatedSampleTestName("")
//         setEnableUpdatedButton(-1);
//       })
//       .catch((err) => {
//         const message = `Error Updating status`;
//         // toast.error(message);
//       });
//     // subStatusArray?.map(async (items) => {


//     // });

//     // orderDataByFilter = [...orderDataByFilter,sampleType===updatedSampleTestName]
//   }

//   const validatesignature = async () => {
//     let validSign = false;
//     let consentFormFrame: any = document.getElementById("consentFormFrame");
//     let parser = new DOMParser();
//     const doc = parser.parseFromString(
//       consentFormFrame?.contentWindow?.document?.documentElement?.innerHTML,
//       "text/html"
//     );
//     let signatureData: any = doc.getElementById("sig-dataUrl");
//     if (
//       signatureData?.innerHTML?.length > 0 &&
//       signatureData?.innerHTML !== "Signature Url!"
//     ) {
//       validSign = true;
//     }
//     return validSign;
//   };





//   const printBlobUrl = (blobUrl: any) => {
//     const xhr = new XMLHttpRequest();
//     xhr.open('GET', blobUrl, true);
//     xhr.responseType = 'blob';
//     xhr.onload = function () {
//       if (this.status === 200) {
//         const blob = this.response;
//         const fileReader = new FileReader();
//         fileReader.onload = function () {
//           const printWindow: any = window.open();
//           printWindow.document.write('<iframe src="' + fileReader.result + '" frameborder="0" width="100%" height="100%"></iframe>');
//           printWindow.document.close();
//           printWindow.onload = function () {
//             printWindow.print();
//           };
//         };
//         fileReader.readAsDataURL(blob);
//       }
//     };
//     xhr.send();
//   }

//   const handleConsentFormDownload = (url) => {
//     const pdfUrl = url;
//     printBlobUrl(pdfUrl)
//   };

//   return (
//     <>
//       <style>
//         {`
//                 .hidden {
//                   display: none;
//               }

//               .barcode-container {
//                   display: flex;
//                   align-items: center;
//                   margin-bottom: 20px; /* Adjust as per your requirement */
//               }

//               .barcode-wrapper {
//                   flex: 1;
//                   display: flex;
//                   justify-content: center;
//               }

//               .info-wrapper {
//                   flex: 2;
//                   display: flex;
//                   flex-direction: column;
//                   justify-content: center;
//               }

//               .info-row {
//                   font-size: 13px;
//                   font-weight: 600;
//               }

//                 `}
//       </style>
//       <div className="w-full px-4 sm:px-8 lg:px-8">
//         <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
//         <OrderDetails getOrders={getOrders} />
//         <PatientDetails getOrders={getOrders} />

//         {/* <ConsentFormModel
//           title="ConsentForms"
//           onClose={onClosed}
//           CloseModel={CloseModel}
//           // show={consentForms}
//           show={patientConsentModal}
//           // consentItem={consentForms}
//           consentSample={consentSample}
//         >
//           <div className="bg-background shadow sm:rounded-lg">
//             <iframe
//               id="consentFormFrame"
//               frameBorder="0"
//               className="h-screen w-full"
//               allowFullScreen
//               srcDoc={finalConsentTemplate}
//               src=""
//             ></iframe>
//           </div>
//         </ConsentFormModel> */}
//         <PatientConsentFormModal
//           title="patientConsentForm"
//           onClose={onClosed}
//           closing={closing}
//           show={patientConsentModal}
//           setIsConsentGiven={setIsConsentGiven}
//           setSubmitButtonHide={setSubmitButtonHide}
//           validatesignature={validatesignature}
//         >
//           <div className="bg-background shadow sm:rounded-lg">
//             <iframe
//               id="consentFormFrame"
//               frameBorder="0"
//               className="h-screen w-full"
//               allowFullScreen
//               srcDoc={finalConsentTemplate}
//               src=""
//             ></iframe>
//           </div>
//         </PatientConsentFormModal>
//         <div className="bg-surface">
//           <div className="border-b border-gray-200 px-4 py-4  ">
//             <div className="grid grid-cols-1 gap-x-8 gap-y-8 place-items-center sm:grid-cols-4">
//               <div className="sm:col-span-1">
//                 <h1 className="text-lg  p-2  font-semibold text-gray-900">
//                   Lab Sample Collection
//                 </h1>
//               </div>

//               <div className="sm:col-span-2 flex items-center justify-between space-x-4">


//                 {selectedTests.length > 0 && isGenerated === false && (
//                   <div>
//                     {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
//                       ?.isGenerateBarcodesEnable && (
//                         disableBarCode === false ?
//                           <button
//                             onClick={() => {
//                               settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED);
//                             }}
//                             type="button"
//                             className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-orange-700 bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                           >
//                             Generate Barcode
//                           </button> : null
//                       )}
//                   </div>
//                 )}
//                 {selectedTests.length > 0 && (
//                   <div>
//                     {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
//                       ?.isCollectBarcodesEnable && (
//                         disableBarCode === false ?
//                           <button
//                             onClick={() => {
//                               settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED);

//                             }}
//                             type="button"
//                             className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-blue-700 bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                           >
//                             Generate And Collect Sample
//                           </button> : null
//                       )}
//                   </div>
//                 )}

//                 {!selectedTests?.some((objSample: any) => (objSample?.sampleId === null || objSample?.sampleId === '')) && hidePrintAll && (
//                   <div>
//                     {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
//                       ?.isPrintBarcodesEnable && (
//                         <button
//                           type="button"
//                           onClick={printAll}
//                           className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                         >
//                           Print Barcodes
//                         </button>
//                       )}
//                   </div>
//                 )}

//                 {selectedTests.length > 0 && (
//                   <div>
//                     {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
//                       ?.isCancelTestsEnable && (
//                         <button
//                           onClick={cancelSamples}
//                           type="button"
//                           className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-red-700 bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
//                         >
//                           Cancel Tests
//                         </button>
//                       )}
//                   </div>
//                 )}
//               </div>



//               {subStatusArray?.length > 0 ? (
//                 <div className="sm:col-span-1">
//                   {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage
//                     ?.config?.isSaveSubStatusEnable ? (
//                     <button
//                       onClick={() => saveSubstatus()}
//                       type="button"
//                       // onClick={createOrder}
//                       className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                     >
//                       Save Substatus
//                     </button>
//                   ) : null}
//                 </div>
//               ) : null}
//             </div>
//           </div>
//           {/* <PaginationAndFilter
//             getOrders={getOrders}
//             orderDataByFilter={orderDataByFilter}
//             setOrderDataByFilter={setOrderDataByFilter}
//             currentPage={currentPage}
//             setCurrentPage={setCurrentPage}
//             postPerPage={postPerPage}
//           /> */}
//         </div>
//         {loading && <Loader />}
//         {/* <div className="flex flex-col  max-h-[51.3rem]  overflow-y-auto"> */}
//         <div className="flex flex-col  overflow-y-scroll lg:h-[32rem]">
//           <div>
//             <div
//               className="-my-2 overflow-x-auto"
//               style={{ maxHeight: "60vh" }}
//             >
//               <div className=" min-w-full py-2 align-middle md:px-1">
//                 <div className=" shadow ring-1 ring-black ring-opacity-5 md:rounded-lg ">
//                   <table className="min-w-full divide-y divide-gray-200">
//                     <thead className="bg-gray-100">
//                       <tr>
//                         <th
//                           scope="col"
//                           className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           <input
//                             id=""
//                             type="checkbox"
//                             value=""
//                             className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                             onChange={(e: any) => checkAll(e, getOrders)}
//                           // checkedcheckAll={allNotChecked}
//                           />
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Sno
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Test Name
//                         </th>

//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
//                         >
//                           Sample Type
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Update Sample Type
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Department
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Status
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Sub-status
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Sample Id
//                         </th>
//                         {/* <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Barcode Img
//                         </th> */}
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Print
//                         </th>
//                         <th
//                           scope="col"
//                           className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
//                         >
//                           Consent Form
//                         </th>
//                       </tr>
//                     </thead>
//                     <tbody className="divide-y divide-gray-200 bg-white  ">
//                       {currentPostInPage?.length
//                         ? currentPostInPage.map((contest: any, idx: any) => (
//                           <tr key={idx}>
//                             <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED ||
//                                 contest?.status == SAMPLE_COLLECTION_STATUS?.CANCELLED ||
//                                 contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED ||
//                                 !contest?.canRestartLabItem ? (
//                                 <input
//                                   id="default-checkbox"
//                                   type="checkbox"
//                                   value=""
//                                   className="w-4 h-4 text-gray-300  border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                                   onChange={(e: any) => checkOne(e, contest)}
//                                   disabled={true}
//                                   // defaultChecked={true}
//                                   checked={true}
//                                 // defaultChecked={selectAll}
//                                 />
//                               ) : (
//                                 <input
//                                   id="default-checkbox"
//                                   type="checkbox"
//                                   value=""
//                                   disabled={contest?.sampleType === null || contest?.sampleType === undefined || contest?.sampleType === "" ? true : false}
//                                   className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                                   onChange={(e: any) => checkOne(e, contest)}
//                                   // disabled={selectedTests?.sampleId}
//                                   // defaultChecked={selectedTests?.sampleId}
//                                   checked={contest?.checked}
//                                   defaultChecked={contest?.checked}
//                                 />
//                               )}
//                             </td>
//                             <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (idx + 1)}
//                             </td>

//                             <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.testName}
//                               <Tooltip placement="right" title="Home Collection" >
//                                 {
//                                   contest?.collectSampleFromHome === true ? <HomeIcon className={`h-5 w-5 rounded-full ${contest.collectSampleFromHome ? "bg-orange-200" : "bg-green-500"
//                                     }`} /> : null
//                                 }
//                               </Tooltip>
//                             </td>
//                             <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.testId && (
//                                 <select
//                                   className="w-62 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                   name="substatus"
//                                   id="substatus"
//                                   // value={updatedSampleTestName}
//                                   disabled={contest.status === "cancelled" || contest.status === "sample transferred"}
//                                   onChange={(e) => updatingSampleTypeName(e, contest?.testId, idx)}
//                                 >
//                                   <option key={contest?.testId} value={contest?.sampleType} selected>{contest?.sampleType}</option>
//                                   {getSampleTypeNameList?.map((item, index) => (
//                                     <option key={index} value={item?.sampleTypeName}>{item?.sampleTypeName}</option>
//                                   ))}
//                                 </select>
//                               )}
//                             </td>
//                             <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//                               {updateButtonDisabled === true ? null :
//                                 enableUpdatedButton === idx ?
//                                   <div
//                                     className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                     data-tip="Update Sample Type"
//                                   >
//                                     <button
//                                       onClick={() => updateSampleType(contest)}
//                                       type="button"
//                                       className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                                     >
//                                       <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
//                                         <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
//                                       </svg>
//                                     </button>
//                                   </div> : null
//                               }

//                             </td>
//                             <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.department}
//                             </td>
//                             <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
//                               <span
//                                 className={
//                                   contest?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED
//                                     ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
//                                     : contest?.status === SAMPLE_COLLECTION_STATUS?.PENDING
//                                       ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
//                                       : contest?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED
//                                         ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                                         : contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED
//                                           ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                           : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                                 }
//                               >
//                                 {contest?.status}
//                               </span>
//                             </td>
//                             {contest?.statusLog[contest?.statusLog.length - 1]
//                               .subStatus ? (
//                               <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
//                                 {
//                                   contest?.statusLog[
//                                     contest?.statusLog?.length - 1
//                                   ].subStatus
//                                 }
//                               </td>
//                             ) : (
//                               <div>
//                                 {contest?.status == SAMPLE_COLLECTION_STATUS?.PENDING ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
//                                     <div className="ml-1 mt-1">
//                                       <select
//                                         className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                         name="substatus"
//                                         id="substatus"
//                                         onChange={(e) =>
//                                           updatingSubStatus(e, contest)
//                                         }
//                                       >
//                                         <option selected>
//                                           Select Substatus
//                                         </option>
//                                         <option value="Customer didnot turn up">
//                                           Customer Did not Turn-Up
//                                         </option>
//                                         <option value="Customer Biologically not ready">
//                                           Customer Biologically Not ready
//                                         </option>
//                                         <option value="Machine Issue">
//                                           Machine Issue
//                                         </option>
//                                       </select>
//                                     </div>
//                                   </td>
//                                 ) : null}
//                                 {contest?.status == SAMPLE_COLLECTION_STATUS?.CANCELLED ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
//                                     <div className="ml-1 mt-1">
//                                       <select
//                                         className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                         name="substatus"
//                                         id="substatus"
//                                         // label="Type Product"
//                                         onChange={(e) =>
//                                           updatingSubStatus(e, contest)
//                                         }
//                                       >
//                                         <option selected>
//                                           Select Substatus
//                                         </option>
//                                         <option value="Customer Consented">
//                                           Customer Consented
//                                         </option>
//                                         <option value="Machine/Equipment Down">
//                                           Machine / Equipment Down
//                                         </option>
//                                       </select>
//                                     </div>
//                                   </td>
//                                 ) : null}
//                                 {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                     Generated
//                                   </td>
//                                 ) : null}
//                                 {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                     Completed
//                                   </td>
//                                 ) : null}
//                                 {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                     Transferred
//                                   </td>
//                                 ) : null}
//                               </div>
//                             )}
//                             {contest?.sampleId ? (
//                               <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                 {contest?.sampleId}
//                               </td>
//                             ) : (
//                               <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//                                 --
//                               </td>
//                             )}
//                             {contest?.sampleId !== null ? (
//                               <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                 {oneHubUserPreferences?.preferenceInfo.phlebo
//                                   .phleboPage.config.isSinglePrintEnable ? (
//                                   <button
//                                     type="button"
//                                     className="bg-gray-200 text-gray-900 text-sm font-small px-2.5 py-0.5 rounded-full dark:bg-gray-200 dark:text-gray-800 capitalize"
//                                     onClick={() =>
//                                       printOne(contest)
//                                     }
//                                     disabled={contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED}
//                                   >
//                                     {" "}
//                                     Print
//                                   </button>
//                                 ) : null}
//                               </td>
//                             ) : (
//                               <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//                                 --
//                               </td>
//                             )}

//                             {/* {contest?.isConsentRequired ? ( */}
//                             <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">

//                               {
//                                 contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED ?
//                                   <div>
//                                     {
//                                       contest?.consentDocumentUrl ?
//                                         <button onClick={() => handleConsentFormDownload(contest?.consentDocumentUrl)}>
//                                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
//                                             <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
//                                           </svg>
//                                         </button>
//                                         : null}

//                                     {
//                                       contest?.consentDocumentUrl ? null :
//                                         <button
//                                           onClick={() => consentForm(contest, idx)}
//                                           id="consentForm"
//                                         >
//                                           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
//                                             <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
//                                           </svg>
//                                         </button>
//                                     }
//                                   </div> : null
//                               }
//                             </td>
//                             {/* ) : (
//                               <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//                                 N/A
//                               </td>
//                             ) 
//                             }*/}
//                           </tr>
//                         ))
//                         : ""}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>

//       <div id="printAllBarcodes" className="hidden">
//         {databyOrderId?.orderData &&
//           printAllBarcodesArray?.map((contest: any) =>
//             contest?.sampleId !== null ? (
//               <div id={contest?.sampleId} className="barcode-container">

//                 <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                   {contest?.customerInfo?.fullName?.slice(0, 24)}
//                   &nbsp;&nbsp;
//                   {contest?.customerInfo?.gender === "Male" ? "M" : (contest?.customerInfo?.gender === "Female" ? "F" : "O")}/{getAgeFromEpoch(contest?.customerInfo?.dobInEpoch)}
//                 </div>
//                 <div className="barcode-wrapper">
//                   <Barcode
//                     height="60"
//                     width={narrowBarWidthInUnits}
//                     format="CODE128"
//                     fontSize="16"
//                     marginLeft="4"
//                     marginTop="4"
//                     textAlign="center"
//                     font="Bahnschrift"
//                     background="#fff"
//                     lineColor="#000"
//                     id={contest?.sampleId}
//                     value={contest?.sampleId}
//                     text={databyOrderId?.orderData?.visitDisplayId
//                       ?.concat("|")
//                       ?.concat(contest?.sampleId)}
//                   />
//                 </div>
//                 <div className="info-wrapper " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>


//                   <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
//                   </div>
//                   <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     {contest?.customerInfo?.appUserDisplayId} &nbsp;&nbsp;{contest?.dateTimeString}
//                   </div>
//                 </div>
//               </div>
//             ) : null
//           )}
//       </div>



//     </>
//   );
// }
// export default LabSampleCollection;


//@ts-noCheck
import { HomeIcon } from "@heroicons/react/outline";
import { Tooltip } from "antd";
import axios from 'axios';
import Handlebars from "handlebars";
import moment from "moment";
import { customAlphabet } from "nanoid";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import Barcode from "react-barcode";
import { PREFERENCE_TYPES } from "../../constants";
import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import masterApprovalService from '../../services/master-approvals.service';
import ordersService from "../../services/orders.service";
import phleboservice from "../../services/phlebo.service";
import { dobInEpochToAge } from "../../utilities/commons";
import AlertMesseages from "../Billing/AlertMesseages";
import Loader from "../Billing/Loader";
import { dateNew } from "../Billing/ReUsableFunctions";
import OrderDetails from "./OrderDetails";
import PatientDetails from "./PatientsDetails";
// import ConsentFormModel from "./ConsentFormModel";

// Lazy-load optional modal section to reduce initial render work.
const PatientConsentFormModal = dynamic(
  () => import("../Registration/PatientConsentFormModal")
);

function LabSampleCollection() {
  // Request ids protect async state from stale responses.
  const allTestsRequestIdRef = useRef(0);
  const sampleTypesRequestIdRef = useRef(0);
  const [consentForms, setConsentForms] = useState(false);
  const [consentSample, setConsentSample] = useState([]);
  const [selectedTests, setSelectedTests] = useState<any>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [getOrders, setGetOrders] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 150;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [originalData, setOriginalData] = useState([]); // for maintaing state difference original data and manipulated  data in orderDataByFilter
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [blobUrl, setBlobUrl] = useState({});
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const [printAllBarcodesArray, setPrintAllBarcodesArray] = useState([]);
  const [databyOrderId, setDataByOrderId] = useState({ orderData: null });
  const [hidePrintAll, setHidePrintAll] = useState(false);
  const [subStatusArray, setSubStatusArray] = useState([]);
  const [dateTimeList, setDateTimeList] = useState('');
  // const [allNotChecked,setAllNotChecked] = useState(false)
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [outSourceTestPreferences, setOutSourceTestPreferences] = useState<any>();
  const [chkOutSource, setChkOutSource] = useState(false);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [updateButtonDisabled, setUpdateButtonDisabled] = useState(false)
  const [getSampleTypeNameList, setSampleTypeNameList] = useState<any>();
  const [enableUpdatedButton, setEnableUpdatedButton] = useState(-1)
  const [updatedSampleTestName, setUpdatedSampleTestName] = useState<any>()
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [logo, setLogo] = useState<any>();

  const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
  const [submitButtonHide, setSubmitButtonHide] = useState(false);
  const [isConsentGiven, setIsConsentGiven] = useState(false);
  const [selectedRowIndex, setSelectedRowIndex] = useState(-1);
  const [samplecollectTag, setSamplecollectTag] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  // Sync ONEHUB + cardiology logo preferences when Redux preferences change (no memoized callback).
  useEffect(() => {
    if (!userPreferences?.length) return;
    const preferneces = userPreferences.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    setOneHubUserPreferences(preferneces);
    const outSourcePreferneces = userPreferences.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.DIAGNOSTICS
    );
    setOutSourceTestPreferences(outSourcePreferneces);
    const Logo = userPreferences.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.CARDIOLOGY_PRINT_LOGOS
    );
    setLogo(Logo);
  }, [userPreferences]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  let orderDisplayId = router?.query?.orderDisplayId;

  const printAll = async () => {

    const url = process.env.NEXT_PUBLIC_BARCODE_PRINTER_URL || "http://localhost:5050/api/device/GetPrintXpml"
    let data = []
    // debugger;
    await settingBarcodeId("Print", selectedTests, orderDisplayId);

    printAllBarcodesArray?.map((print) => {
      if (print?.sampleId) {
        data.push({
          "PatientName": print?.customerInfo?.fullName?.slice(0, 24),
          "SampleNo": print?.sampleId,
          "VisitNo": databyOrderId?.orderData?.visitDisplayId,
          "BillNo": databyOrderId?.orderData?.orderBillId,
          "SampleType": print?.sampleType,
          "SampleDate": print?.dateTimeString ? print?.dateTimeString : "",
          "MrnNo": print?.customerInfo?.appUserDisplayId,
          "UHID": print?.customerInfo?.appUserDisplayId,
          "age": calculateAgeByDOB(print?.customerInfo?.dobInEpoch),
          "Gender": print?.customerInfo?.gender === "Male" ? "M" : (print?.customerInfo?.gender === "Female" ? "F" : "O")

        })
      }

    })
    // debugger;
    const res = await axios.post(url, data);
    setAlertMessage(res?.data);
    setOpen(true);

  };

  // Reuse epoch-based utility to avoid duplicate date-library math paths.
  const calculateAgeByDOB = (dobEpoch: number) => {
    if (dobEpoch == null || isNaN(dobEpoch)) return;
    return getAgeFromEpoch(dobEpoch);
  };

  const printOne = async (sample) => {
    let data = [{
      "PatientName": sample?.customerInfo?.fullName?.slice(0, 24),
      "SampleNo": sample?.sampleId,
      "VisitNo": databyOrderId?.orderData?.visitDisplayId,
      "BillNo": databyOrderId?.orderData?.orderBillId,
      "SampleType": sample?.sampleType,
      "SampleDate": moment(sample?.collectedAt * 1000).format('DD/MM/YYYY h:mm'),
      "MrnNo": sample?.customerInfo?.appUserDisplayId,
      "UHID": sample?.customerInfo?.appUserDisplayId,
      "age": calculateAgeByDOB(sample?.customerInfo?.dobInEpoch),
      "Gender": sample?.customerInfo?.gender === "Male" ? "M" : (sample?.customerInfo?.gender === "Female" ? "F" : "O")
      // {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
    }]
    const url = "http://localhost:5050/api/device/GetPrintXpml"

    const res = await axios.post(url, data)
    setAlertMessage(res?.data);
    setOpen(true);
    // const printContents = document.getElementById(sampleId).innerHTML;
    // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = printContents;
    // window.print();
    // document.body.innerHTML = originalContents;
    // location.reload();
  };
  const statusOrder = {
    "pending": 1,
    "sample generated": 2,
    "sample collected": 3,
    "sample transferred": 4,
  };

  // Latest-only response guard; plain async function keeps call sites unchanged without useCallback.
  const AllTestSamples = async () => {
    const requestId = ++allTestsRequestIdRef.current;
    const filter: any = {};
    filter["orderDisplayId"] = orderDisplayId;
    setLoading(true);

    const labSampleCollection: any = await phleboservice.labSampleCollection(
      filter
    );
    if (requestId !== allTestsRequestIdRef.current) return;

    setGetOrders(() => labSampleCollection?.data?.sampleCollectionItems);
    setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems?.sort((a: any, b: any) => {
      return statusOrder[a.status] - statusOrder[b.status];
    }));
    setOriginalData(labSampleCollection?.data?.sampleCollectionItems?.sort((a: any, b: any) => {
      return statusOrder[a.status] - statusOrder[b.status];
    }))
    ordersByOrderId(
      labSampleCollection?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );

    setLoading(false);
  };

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  // Page slice each render; list size is bounded by pagination so useMemo is unnecessary.
  let currentPostInPage = orderDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  const ordersByOrderId = async (orderId, facilityId) => {
    const res = await ordersService.getOrderByOrderId(
      orderId,
      facilityId
      // authToken
    );
    setDataByOrderId({ ...databyOrderId, orderData: res?.data?.order });
  };

  let checked: boolean;

  const checkAll = (e: any, allSamples: any) => {
    let testSamples: any;

    if (e.target.checked == true) {
      setUpdateButtonDisabled(true)
      checked = true;
      setSelectAll(true);

      testSamples = allSamples?.filter(
        (items: any) =>
          items?.sampleId === null && (items?.sampleType !== null && items?.sampleType !== undefined && items?.sampleType !== "") &&
          !items?.isCombinedTest &&
          items?.status === SAMPLE_COLLECTION_STATUS?.PENDING || items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED
      );
      testSamples?.map((items: any) => (items.checked = true));
      setSelectedTests(testSamples);
    } else {
      setUpdateButtonDisabled(false)
      checked = false;

      testSamples = allSamples?.filter((items: any) => items?.sampleId === null || items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED);
      testSamples?.map((items: any) => (items.checked = false));
      setSelectedTests(testSamples);
      setSelectedTests([]);

      setSelectAll(false);
    }
    if (testSamples?.some((objSel: any) => objSel?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)) {
      setIsGenerated(() => true);
    } else {
      setIsGenerated(() => false);
    }

    setDisableBarCode(() => false);

  };
  const checkOne = (e: any, sample: any) => {
    let tempSelectedTests = [...selectedTests];
    if (e.target.checked == true) {
      // setAllNotChecked(false);
      setUpdateButtonDisabled(true)
      checked = true;
      setSelectAll(true);
      getOrders?.map((items: any) => {
        if (sample?.fulfillmentId === items?.fulfillmentId) items.checked = true;
      });

      selectedTests?.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = true;
        }
      });
      tempSelectedTests.push(sample);
      setSelectedTests(tempSelectedTests);
    } else {
      setUpdateButtonDisabled(false)
      // setAllNotChecked(false);
      checked = false;
      selectedTests?.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = false;
        }
      });

      getOrders?.map((items: any) => {
        if (sample?.fulfillmentId === items?.fulfillmentId) items.checked = false;
      });

      tempSelectedTests.map((fulfillment: any) => {
        if (fulfillment?.fulfillmentId == sample?.fulfillmentId) {
          let index = tempSelectedTests.indexOf(fulfillment);
          tempSelectedTests.splice(index, 1);
          setSelectedTests(tempSelectedTests);
        }
      });
    }

    if (tempSelectedTests?.some((objSel: any) => objSel?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)) {
      setIsGenerated(() => true);
    } else {
      setIsGenerated(() => false);
    }
    setDisableBarCode(() => false);
  };

  const hidingPrintBarcodeButton = () => {
    let tests;

    if (currentPostInPage) {
      tests = currentPostInPage.filter(
        (items: any) => items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED
        // ||
        // items?.status === "sample transferred"
      );
      // tests.push(items);
      // tests.map((items: any) => (items.checked = true));
      if (tests.length > 0) {
        setHidePrintAll(true);
      }
    }

    // setSelectedTests(testSamples);
  };
  const hidingPrintBarcodeButtons = () => {
    let testsTransf;

    if (currentPostInPage) {
      testsTransf = currentPostInPage.filter(
        (items: any) =>
          // items?.status === "sample collected"
          // ||
          items?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED
      );
      // tests.push(items);
      // tests.map((items: any) => (items.checked = true));
      if (testsTransf.length > 0) {
        setHidePrintAll(true);
      }
    }

    // setSelectedTests(testSamples);
  };
  const barcodeId = customAlphabet("0123456789", 12);
  const generateSampleId = async (tetsId: any) => {
    let sequenceNo
    try {
      const response = await ordersService.getUHIDfromSequenceNumber(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        "SAMPLE_TYPE", databyOrderId?.orderData?.customerInfo?.appUserDisplayId,
        databyOrderId?.orderData?.customerInfo?.fullName
      );
      sequenceNo = response?.data?.sequenceNo;
      if (sequenceNo !== "null" && sequenceNo?.length > 0) {
        return sequenceNo;
      }

    } catch (err) { }
    return sequenceNo;
  };

  const [disableBarCode, setDisableBarCode] = useState(false);

  const outSourceHandler = async () => {
    // debugger;
    try {
      let outSources: any = [];
      for (let i = 0; i < currentPostInPage?.length; i++) {
        if (currentPostInPage[i]?.isOutSource !== null && currentPostInPage[i]?.isOutSource !== undefined) {
          outSources.push({ fulfillmentId: currentPostInPage[i]?.fulfillmentId, isOutSource: currentPostInPage[i]?.isOutSource })
        }
      }
      if (outSources?.length) {
        const objSourceMark: any = await phleboservice.markOutSource(outSources);
        setAlertMessage(objSourceMark?.data?.message);
        setOpen(true);
        setChkOutSource(false);
        return;
      } else {
        setAlertMessage('No valid data found');
        setOpen(true);
        return;
      }
    } catch (error) {
      setAlertMessage(error?.message);
      setOpen(true);
      return;
    }
  }

  const settingBarcodeId = async (sampleStatusType: string) => {
    setDisableBarCode(() => true);
    let samplestatus = false;
    const currentDate = new Date();
    const dateTimeString = moment(currentDate).format('DD/MM/YYYY h:mm A');
    // debugger;
    const labSampleCollection: any = await phleboservice.generateBarCodeBySample(selectedTests, orderDisplayId, sampleStatusType);
    // debugger;
    if (labSampleCollection?.data?.sampleId?.length === 0) {
      setAlertMessage(labSampleCollection?.data?.message);
      setOpen(true);
      return;
    } else {
      if (sampleStatusType !== "Print") {
        setAlertMessage(labSampleCollection?.data?.message);
        setOpen(true);
      }
      setSelectedTests([...labSampleCollection?.data?.sampleId]);;
    }

    //#region  this code is moved to Above API

    // const objSampleType = process.env.NEXT_PUBLIC_GENERATEBARCODEBYSAMPLETYPE || false;

    // for (const selItems of selectedTests) {
    //   const labSampleCollection: any = await phleboservice.getTestByTestId(selItems?.testId, orderDisplayId);

    //   if (!labSampleCollection?.data?.sampleCollectionItems?.[0]?.sampleId) {

    //     if (objSampleType) {
    //       const barcodeExist = selectedTests?.filter(
    //         (orderSample: any) =>
    //           orderSample?.sampleType === selItems?.sampleType &&
    //           orderSample?.sampleId !== null
    //       );
    //       if (barcodeExist?.length > 0) {
    //         if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
    //           if (selItems?.department === "Clinical Pathology") {
    //             const nanoId = barcodeId(6);
    //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
    //           } else {
    //             const nanoId = barcodeId(7);
    //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
    //           }
    //         } else {
    //           selItems.sampleId = barcodeExist[0]?.sampleId;
    //         }
    //       } else {
    //         if (selItems?.department === "Clinical Pathology") {
    //           const nanoId = barcodeId(6);
    //           selItems.sampleId = await generateSampleId(selItems?.testId);
    //         } else {
    //           const nanoId = barcodeId(7);
    //           selItems.sampleId = await generateSampleId(selItems?.testId);
    //         }
    //       }

    //     } else {
    //       const barcodeExist = selectedTests?.filter(
    //         (orderSample: any) =>
    //           orderSample?.department === selItems?.department &&
    //           orderSample?.sampleType === selItems?.sampleType &&
    //           orderSample?.sampleId !== null
    //       );

    //       if (barcodeExist?.length > 0) {
    //         if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
    //           if (selItems?.department === "Clinical Pathology") {
    //             const nanoId = barcodeId(6);
    //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
    //           } else {
    //             const nanoId = barcodeId(7);
    //             selItems.sampleId = await generateSampleId(barcodeExist?.[0]?.testId);
    //           }
    //         } else {
    //           selItems.sampleId = barcodeExist[0]?.sampleId;
    //         }
    //       } else {
    //         if (selItems?.department === "Clinical Pathology") {
    //           const nanoId = barcodeId(6);
    //           selItems.sampleId = await generateSampleId(selItems?.testId);
    //         } else {
    //           const nanoId = barcodeId(7);
    //           selItems.sampleId = await generateSampleId(selItems?.testId);
    //         }
    //       }
    //     }
    //   }
    // }

    //#endregion



    const updatedPrintAllBarcodesArray = [...printAllBarcodesArray];
    orderDataByFilter?.forEach((item: any) => {
      const filter = updatedPrintAllBarcodesArray?.filter((e) => e?.sampleId === item?.sampleId);
      if (filter.length === 0) {
        updatedPrintAllBarcodesArray.push({ ...item, dateTimeString });
      }
    });
    if (samplestatus === false) {
      setPrintAllBarcodesArray(updatedPrintAllBarcodesArray);
      setGetOrders([...selectedTests]);

      collectSamples(sampleStatusType);
      setHidePrintAll(true);
    }
  };

  const collectSamples = async (sampleStatus) => {

    // below code is already implemented in backend API while generating sample Number
    // let body: any[] = [];
    // for (const contest of selectedTests) {
    //   if (contest?.sampleId === null || contest?.sampleId === undefined || contest?.sampleId === '' || contest?.sampleId === ' ') {

    //   } else {
    //     body.push({
    //       sampleCollectionItemId: contest?.sampleCollectionItemId,
    //       sampleId: contest?.sampleId,
    //     });
    //   }
    // }
    // if(body?.length>0){
    //   try {
    //     await phleboservice.collectSample(body, sampleStatus);
    //     // Handle success if needed
    //   } catch (err) {
    //     const message = `Error Updating fulfillment status`;
    //     // Handle error, e.g., toast.error(message);
    //   }
    // }

    setSelectedTests([]);
    AllTestSamples();
  };

  const updateSamples = async (url) => {
    let body: any = [];
    body = {
      consentDocumentUrl: url,
    };
    await phleboservice
      .update(body, consentSample?.sampleCollectionItemId)
      .then((response: any) => { })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;

        // toast.error(message);
      });
    AllTestSamples();
    // AllTestSamples();
  };

  const cancelSamples = async () => {
    let body = {};
    for (const contest of selectedTests) {
      body = {
        status: "cancelled",
      };

      try {
        await phleboservice.cancelSample(body, contest?.sampleCollectionItemId);
      } catch (err) {
        const message = `Error Updating sample status`;
      }
    }

    setSelectedTests([]);
    AllTestSamples();
  };

  const changeToPending = async () => {
    let body: any = {};
    for (const contest of selectedTests) {
      body = {
        status: "pending",
        sampleId: "",
      };
      try {
        await phleboservice.cancelSample(body, contest?.sampleCollectionItemId);
      } catch (err) {
        const message = `Error Updating fulfillment status`;
      }
    }

    setSelectedTests([]);
    AllTestSamples();
  };

  const updatingSubStatus = (e: any, item: any) => {

    const existingItemIndex = subStatusArray?.findIndex(
      (option) =>
        option.sampleCollectionItemId === item?.sampleCollectionItemId
    );
    if (e.target.value === "Select Substatus") {
      subStatusArray.splice(existingItemIndex, 1);
    }
    else {
      const selectedOption = {
        sampleCollectionItemId: item?.sampleCollectionItemId,
        status: item?.status,
        subStatus: e.target.value,
      };
      if (existingItemIndex !== -1) {
        // Update the status of the existing item
        const updatedOptions = [...subStatusArray];
        updatedOptions[existingItemIndex].status = selectedOption.status;
        updatedOptions[existingItemIndex].subStatus = e.target.value;
        setSubStatusArray(updatedOptions);
      } else {
        // Add a new item to the array
        setSubStatusArray([...subStatusArray, selectedOption]);
      }
    }

    setSelectedTests([]);
  };

  const saveSubstatus = () => {
    subStatusArray?.map((items) => {
      let body = {
        status: items?.status,
        subStatus: items?.subStatus,
      };
      phleboservice
        .cancelSample(body, items?.sampleCollectionItemId)
        .then((response: any) => {
          AllTestSamples();
        })
        .catch((err) => {
          const message = `Error Updating status`;
          // toast.error(message);
        });
    });
  };

  const consentForm = (sampleInConsent: any, idx: any) => {
    setSelectedRowIndex(idx);
    setConsentForms(true);
    setPatientConsentModal(true);

    setConsentSample(sampleInConsent);
    AllTestSamples();
  };

  // const Print = () =>{
  //   let printContents = document.getElementById('printbarcode').innerHTML;
  //   let originalContents = document.body.innerHTML;
  //   document.body.innerHTML = printContents;
  //   window.print();
  //  document.body.innerHTML = originalContents;

  // }

  let signatureURL = "";

  //Uncomment from here when consent form comes from IAM
  //  let signatureURL=''
  // let getScopes: any = [];

  // getScopes = useAppSelector(
  //   (state: any) => state?.preferences
  // );

  // const [consentTemplate, setConsentTemplate] = useState("");
  // const templateFunc = async () => {

  //   if (getScopes?.length > 0) {
  //     const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.PHLEBO_CONCENT_FORM);
  //     setConsentTemplate(scopesFromPreference?.[0]?.preferenceInfo?.template)

  //   }
  //   // const res = await iamService.getPreferenceByPreferenceType(
  //   //   "PHLEBO_CONCENT_FORM"
  //   // );
  //   // setConsentTemplate(res?.preferenceInfo?.template);
  // };

  // let signurl=consentTemplate.document.getElementById('sig-dataUrl').innerHTML;

  //   const consentTemplate = `
  //   <!DOCTYPE html>
  //   <html>
  //     <style>
  //       .body {
  //         width: 100%
  //       }

  //       .sub-headings {
  //         font-weight: bold;
  //       }

  //       .paragraph {
  //         padding-left: 16px;
  //       }

  //       .grid-container {

  //         grid-template-columns: auto auto auto;
  //               max-width:100;
  //       }


  //       .grid-item1 {
  //           padding: 1px;
  //           text-align: justify;
  //           width:30%;
  //       position:absolute;

  //         }


  //       .grid-item2 { 
  //         text-align: justify;

  //         }

  //       .parent {
  //         display: grid;
  //         grid-template-columns: 1fr 1fr;
  //         text-align: center;
  //         border-top: 2px solid gray;
  //         border-bottom: 2px solid gray;
  //       }

  //       .child1 {
  //         padding: 6px;
  //         text-align: center;
  //       }

  //       .child2 {
  //         padding: 6px;
  //         text-align: center;
  //       }

  //       #sig-canvas {
  //         border: 2px dotted #CCCCCC;
  //         border-radius: 10px;
  //         cursor: crosshair;
  //       }

  //       .display {
  //         display: none;
  //       }

  //       .submit-buttons {
  //         padding: 2%;
  //       }

  //       .sig-text {
  //         text-align: center;
  //         width: 100%;
  //       }

  //       .finalSignImg {
  //         margin: 0;
  //         height: 5px;
  //         scale: 25%;
  //       }

  //       .overlay {
  //         height: 0%;
  //         width: 100%;
  //         position: fixed;
  //         z-index: 1;
  //         top: 0;
  //         background-color: white;
  //         background-color: white;
  //         overflow-y: hidden;
  //       }

  //       .overlay-content {
  //         position: relative;
  //         top: 4%;
  //         width: 100%;
  //         text-align: center;
  //       }

  //       .overlay a {
  //         padding: 8px;
  //         text-decoration: none;
  //         font-size: 36px;
  //         color: black;
  //         display: block;
  //         transition: 0.3s;
  //       }

  //       .overlay a:hover,
  //       .overlay a:focus {
  //         color: black;
  //       }

  //       .closebtn {
  //         position: absolute;
  //         top: 8px;
  //         right: 8px;
  //         font-size: 25px !important;
  //       }

  //       @media screen and (max-height: 450px) {
  //         .overlay {
  //           overflow-y: auto;
  //         }

  //         .overlay a {
  //           font-size: 15px
  //         }

  //         .closebtn {
  //           font-size: 40px !important;
  //           top: 10px;
  //           right: 10px;
  //         }
  //       }
  //     </style>
  //     <body>
  //       <div id='myNav' class='overlay'>
  //         <div class='overlay-content'>
  //           <div class='grid-container'>
  //             <div class='grid-item2 '>
  //               <div class='container'>
  //                 <div class='row sig-text' id='sig-text'>
  //                   <div>
  //                     <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
  //                     <div class='row'>
  //                       <div class='col-md-12'>
  //                         <canvas id='sig-canvas' width='1325' height='525'> Error </canvas>
  //                       </div>
  //                     </div>
  //                     <div class='row submit-buttons'>
  //                       <div class='col-md-12'>
  //                         <button class='btn btn-primary' style=' background-color: #90ee90	' id='sig-submitBtn' onclick='closeNav()'>Submit Signature</button>
  //                         <button class='btn btn-default' style=' background-color: #90ee90	' id='sig-clearBtn'>Clear Signature</button>
  //                       </div>
  //                     </div>
  //                     <br />
  //                     <div class='row display'>
  //                       <div class='col-md-12'>
  //                         <textarea id='sig-dataUrl' class='form-control' rows='5'>Signature Url!</textarea>
  //                       </div>
  //                     </div>
  //                     <br />
  //                     <span>
  //                       <div class='finalSignImg'>
  //                         <img id='sig-image' />
  //                       </div>
  //                     </span>
  //                   </div>
  //                 </div>
  //               </div>
  //               </p>
  //               <br>
  //             </div>
  //           </div>
  //         </div>
  //       </div>
  //       <p style='font-size: 15px; text-align:center;  font-weight:bold;'>INFORMED CONSENT FOR {{testName}} TEST</p>
  //       <p style='font-size: 18px; text-align:center;  font-weight:bold;'>Department - {{departmentName}}</p>
  //       <div style='padding: 8px'></div>
  //       <div class='parent'>
  //         <div class='child1'> Patient Name :{{customerName}} </div>
  //         <div class='child2'> UHID :{{UHID}} </div>
  //         <div class='child1'> Gender :{{gender}} </div>
  //         <div class='child2'> DoB :{{DOB}} </div>
  //       </div>
  //       <div style='padding:20px'>
  //         <p style='font-size: 18px; text-align:center;  font-weight:bold;'>{{testName}} (Sample Type: {{sampleType}} )</p>
  //         <span class='sub-headings'> {{testDescription}} </span>
  //         <br>
  //         <p class=''>
  //           <span class='sub-headings'> If your test is positive you may be prescribed additional tests which may include tests to: </span>
  //           </br>
  //           <br> 1. confirm the result <br> 2. help your physician decide the best treatment for you <br>
  //         </p>
  //       </div>
  //       <div style='padding: 20px'>
  //         <span class='sub-headings'> “In case of clients sent by companies for Pre-employment/ Annual/ Pre-Insurance/Other - I agree that the results of my tests will be sent to the company directly” </span>
  //         <br>
  //         <p class=''> I have read this form and I agree to being tested for the diagnosis of above mentioned infections. <br>
  //           <br>
  //         </p>
  //       </div>
  //       <div style='padding: 0px 0px 0px 0px'>
  //         <div class='grid-container'>
  //           <div class='grid-item1'>
  //             <h4 for='Name'>Customer Name: <span> {{customerName}} </span>
  //             </h4>
  //             <br>
  //             <h4 for='date'>Date: <span> {{date}} </span>
  //             </h4>
  //             <br>
  //           </div>
  //           <div class='grid-item2 '>
  //             <div class='container'>
  //               <div class='row sig-text' id='sig-text'>
  //                 <div class=''>
  //                   <h4>Customer Signature: <span></span>
  //                     <span>
  //                       <div class='finalSignImg'>
  //                         <img id='main-sig-image' />
  //                       </div>
  //                     </span>
  //                   </h4>
  //                   <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
  //                   <div class='row submit-buttons'>
  //                     <div class='col-md-12'>
  //                       <div class='btn btn-default' id='click-signBtn' style='font-size:20px; cursor:pointer;  color:#fff;' onclick='openNav()'><span style="background-color:SlateBlue; padding: 10px; "> Click here to capture signature</span></div>
  //                     </div>
  //                   </div>
  //                   <br />
  //                   <br />
  //                 </div>
  //               </div>
  //             </div>
  //             </p>
  //             <br>
  //           </div>
  //         </div>
  //         <br>
  //         </p>
  //       </div>
  //       <script>
  //         (function() {
  //           window.requestAnimFrame = (function(callback) {
  //             return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || window.oRequestAnimationFrame || window.msRequestAnimaitonFrame || function(callback) {
  //               window.setTimeout(callback, 1000 / 60);
  //             };
  //           })();
  //           var canvas = document.getElementById('sig-canvas');
  //           var ctx = canvas.getContext('2d');
  //           ctx.strokeStyle = '#222222';
  //           ctx.lineWidth = 4;
  //           var drawing = false;
  //           var mousePos = {
  //             x: 0,
  //             y: 0
  //           };
  //           var lastPos = mousePos;
  //           canvas.addEventListener('mousedown', function(e) {
  //             drawing = true;
  //             lastPos = getMousePos(canvas, e);
  //           }, false);
  //           canvas.addEventListener('mouseup', function(e) {
  //             drawing = false;
  //           }, false);
  //           canvas.addEventListener('mousemove', function(e) {
  //             mousePos = getMousePos(canvas, e);
  //           }, false);
  //           canvas.addEventListener('touchstart', function(e) {}, false);
  //           canvas.addEventListener('touchmove', function(e) {
  //             var touch = e.touches[0];
  //             var me = new MouseEvent('mousemove', {
  //               clientX: touch.clientX,
  //               clientY: touch.clientY
  //             });
  //             canvas.dispatchEvent(me);
  //           }, false);
  //           canvas.addEventListener('touchstart', function(e) {
  //             mousePos = getTouchPos(canvas, e);
  //             var touch = e.touches[0];
  //             var me = new MouseEvent('mousedown', {
  //               clientX: touch.clientX,
  //               clientY: touch.clientY
  //             });
  //             canvas.dispatchEvent(me);
  //           }, false);
  //           canvas.addEventListener('touchend', function(e) {
  //             var me = new MouseEvent('mouseup', {});
  //             canvas.dispatchEvent(me);
  //           }, false);

  //           function getMousePos(canvasDom, mouseEvent) {
  //             var rect = canvasDom.getBoundingClientRect();
  //             return {
  //               x: mouseEvent.clientX - rect.left,
  //               y: mouseEvent.clientY - rect.top
  //             }
  //           }

  //           function getTouchPos(canvasDom, touchEvent) {
  //             var rect = canvasDom.getBoundingClientRect();
  //             return {
  //               x: touchEvent.touches[0].clientX - rect.left,
  //               y: touchEvent.touches[0].clientY - rect.top
  //             }
  //           }

  //           function renderCanvas() {
  //             if (drawing) {
  //               ctx.moveTo(lastPos.x, lastPos.y);
  //               ctx.lineTo(mousePos.x, mousePos.y);
  //               ctx.stroke();
  //               lastPos = mousePos;
  //             }
  //           }
  //           document.body.addEventListener('touchstart', function(e) {
  //             if (e.target == canvas) {
  //               e.preventDefault();
  //             }
  //           }, false);
  //           document.body.addEventListener('touchend', function(e) {
  //             if (e.target == canvas) {
  //               e.preventDefault();
  //             }
  //           }, false);
  //           document.body.addEventListener('touchmove', function(e) {
  //             if (e.target == canvas) {
  //               e.preventDefault();
  //             }
  //           }, false);
  //           (function drawLoop() {
  //             requestAnimFrame(drawLoop);
  //             renderCanvas();
  //           })();

  //           function clearCanvas() {
  //             canvas.width = canvas.width;
  //           }
  //           var sigText = document.getElementById('sig-dataUrl');
  //           var sigImage = document.getElementById('sig-image');
  //           var mainSigImg = document.getElementById('main-sig-image');
  //           var clearBtn = document.getElementById('sig-clearBtn');
  //           var submitBtn = document.getElementById('sig-submitBtn');
  //           var clickBtn = document.getElementById('click-signBtn');
  //           const finalSignUrl = document.getElementById('sig-image');
  //           clearBtn.addEventListener('click', function(e) {
  //             clearCanvas();
  //             sigText.innerHTML = 'Data URL for your signature will go here!';
  //             sigImage.setAttribute('src', '');
  //             mainSigImg.setAttribute('src', '');
  //           }, false);
  //           submitBtn.addEventListener('click', function(e) {
  //             var dataUrl = canvas.toDataURL();
  //             sigText.innerHTML = dataUrl;
  //             finalSignUrl.setAttribute('src', dataUrl);
  //             sigImage.setAttribute('src', dataUrl);
  //             mainSigImg.setAttribute('src', dataUrl);
  //             document.getElementById('sig-canvas').style.display = 'none';
  //             submitBtn.style.display = 'none';
  //             clickBtn.style.display = 'none';
  //             clearBtn.style.display = 'none';
  //             bs64 = dataUrl;
  //           }, false);
  //         })();

  //         function openNav() {
  //           document.getElementById('myNav').style.height = '100%';
  //         }

  //         function closeNav() {
  //           document.getElementById('myNav').style.height = '0%';
  //         }
  //       </script>
  //     </body>
  //   </html>
  // `;

  const ConsentFormContent = `<!DOCTYPE html>
  <html>
  <style>
  .body {
    width: 100%
    overflow: auto;
    padding-bottom: 120px;   
    margin: 0;
    padding: 0;
    font-family: Arial, sans-serif;
  }

  .sub-headings {
    font-weight: 700
  }

  .paragraph {
    padding-left: 16px
  }

  .grid-container {
    
    grid-template-columns: auto auto auto;
    max-width:100;
  }

  .grid-item1 {
    padding: 1px;
    text-align: justify;
    width:30%;
position:absolute;
  
  }

  .grid-item2 {
    padding: 1px;
    padding-left:3px;
  text-align: end;
  
  }
  .grid-item2-overlay { 
  text-align: justify;
  
  }

  #sig-canvas {
    border: 2px dotted #ccc;
    border-radius: 10px;
    cursor: crosshair
  }

  .display {
    display: none
  }

  .submit-buttons {
    padding: 2%
  }

  .sig-text {
    text-align: center;
    width: 100%
  }

  .finalSignImg {
    margin: 0;
    height: 3px;
    scale: 25%
  }

  .overlay {
    height: 0%;
    width: 100%;
    position: fixed;
    z-index: 1;
    top: 0;
    background-color: #fff;
    background-color: #fff;
    overflow-y: scroll;
  }

  .overlay-content {
    position: relative;
    top: 4%;
    width: 100%;
    text-align: center
  }

  .overlay a {
    padding: 8px;
    text-decoration: none;
    font-size: 36px;
    color: #000;
    display: block;
    transition: .3s
  }

  .overlay a:focus,
  .overlay a:hover {
    color: #000
  }
  .hr1111 {
    border: none;
    height: 2px;
    background-color: #333; /* Dark color for the line */
}


  .closebtn {
    position: absolute;
    top: 8px;
    right: 8px;
    font-size: 25px !important
  }
  .page-header{
    width:100% !important;
    height:100% !important;
  }
  .page-footer{
    width:100% !important;
    height:100px !important;
    position:fixed !important;
    bottom:0 !important;
  }

  
  @media screen and (max-height:450px) {
    .overlay {
      overflow-y: scroll !important;
    }

    @page {
      size: A4;
      margin: 0;
  }

    .overlay a {
      font-size: 40px
    }

    .closebtn {
      font-size: 15px !important;
      top: 10px;
      right: 10px
    }
  }
</style>
      <body class="content">
      <div style="overflow-y: scroll; height: 700px;">
          <div id="myNav" class="overlay">
              <div class="overlay-content">
                  <div class="grid-container">
                      <div class="grid-item2-overlay">
                          <div class="container">
                              <div class="row sig-text" id="sig-text">
                                  <div>
                                      <div class="row">
                                          <div class="col-md-12">
                                              <canvas id="sig-canvas" width="1350" height="650">Error</canvas>
                                          </div>
                                      </div>
                                      <div class="row submit-buttons">
                                          <div class="col-md-12">
                                              <button class="btn btn-primary" style="background-color: #90ee90;" id="sig-submitBtn" onclick="closeNav()">Submit Signature</button>
                                              <button class="btn btn-default" style="background-color: #90ee90;" id="sig-clearBtn">Clear Signature</button>
                                          </div>
                                      </div>
                                      <br />
                                      <div class="row display">
                                          <div class="col-md-12">
                                              <textarea id="sig-dataUrl" class="form-control" rows="5">Signature Url!</textarea>
                                          </div>
                                      </div>
                                      <br />
                                      <span>
                                          <div class="finalSignImg">
                                              <img id="sig-image" />
                                          </div>
                                      </span>
                                  </div>
                              </div>
                          </div>
                          <br />
                      </div>
                  </div>
              </div>
          </div>
          <div class="empty-header"></div>
          <table style="width: 100%;">
    <thead>
        <tr>
            <td colspan="2" style="text-align: center;">
                <img class="page-header" src="${logo?.preferenceInfo?.headerLogo}" />
                <h1 style="font-size: 20px;">Apollo Clinic</h1>
                <h3 style="font-size: 15px; margin-top: 0; margin-bottom: 0px;">CONSENT FORM</h3>
                <span class="hr1111"><hr /></span>
            </td>
        </tr>
    </thead>
    <tbody>
        <tr>
            <td style="padding: 10px; width: 50%; font-size: px; text-align: left;">
                <span style="font-weight: bold;">Patient Name</span>
                <span style="padding-right: 20px;">:</span>
                <span>${consentSample?.customerInfo?.fullName}</span>
            </td>
            <td style="padding: 10px; width: 50%; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">Age</span>
                <span style="padding-right: 20px;">:</span>
                <span>${dobInEpochToAge(dateNew(consentSample?.customerInfo?.dobInEpoch))}</span>
            </td>
        </tr>
        <tr>
            <td style="padding: 10px; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">UHID</span>
                <span>:</span>
                <span style="padding-left: 10px;">${consentSample?.customerInfo?.appUserDisplayId}</span>
            </td>
            <td style="padding: 10px; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">Company Name</span>
                <span>:</span>
                <span>${consentSample?.employerInfo?.employerName || "--"}</span>
            </td>
        </tr>
        <tr>
            <td colspan="2">
                <div style="">
                    <p style="padding: 8px; line-height: 2; font-size: 15px;">
                        I, <b>${consentSample?.customerInfo?.fullName}</b>, an employee of <b>${consentSample?.employerInfo?.employerName ? consentSample?.employerInfo?.employerName : "--"}</b> (Company), want to inform you that I am not interested
                        in getting <b>${consentSample?.testName}</b> tests done, which is a part of my routine health check package. I claim the above statement in my full consciousness.
                    </p>
                </div>
            </td>
        </tr>
        <tr >
            <td style="font-size: 15px; white-space: nowrap;">
                <span style="display: inline-bock; font-weight: bold; height: 100px; padding-right: 20px; line-height: 100px;">Patient Signature :</span>
                <span style="display: inline-block;">
                    <b><img id="main-sig-image" style="height: 100px; width: 200px; padding-left: 5px;" /></b>
                </span>
                <span class="btn btn-default" id="click-signBtn" style="font-size: 15px; cursor: pointer; color: #fff; background-color: SlateBlue; padding: 10px; line-height: 100px;  padding-top: 20px; " onclick="openNav()">
                    Click here to capture signature
                </span>
            </td>
            <td style="padding: 10px; font-size: 15px; text-align: left;">
                <span style="font-weight: bold; padding-right: 20px;">Date:</span>
                <span id="todaysDate"></span>
            </td>
        </tr>
    </tbody>
    <tfoot>
        <tr>
            <td class="footer" colspan="2">
                <img class="page-footer" src="${logo?.preferenceInfo?.footerLogo}" />
            </td>
        </tr>
    </tfoot>
</table>
<script>
              var today = new Date().toLocaleString("en-US");
              document.getElementById("todaysDate").textContent = today;
  
              (function () {
                  window.requestAnimFrame = (function (callback) {
                      return (
                          window.requestAnimationFrame ||
                          window.webkitRequestAnimationFrame ||
                          window.mozRequestAnimationFrame ||
                          window.oRequestAnimationFrame ||
                          window.msRequestAnimaitonFrame ||
                          function (callback) {
                              window.setTimeout(callback, 1000 / 60);
                          }
                      );
                  })();
                  var canvas = document.getElementById("sig-canvas");
                  var ctx = canvas.getContext("2d");
                  ctx.strokeStyle = "#222222";
                  ctx.lineWidth = 4;
                  var drawing = false;
                  var mousePos = {
                      x: 0,
                      y: 0,
                  };
                  var lastPos = mousePos;
                  canvas.addEventListener(
                      "mousedown",
                      function (e) {
                          drawing = true;
                          lastPos = getMousePos(canvas, e);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "mouseup",
                      function (e) {
                          drawing = false;
                      },
                      false
                  );
                  canvas.addEventListener(
                      "mousemove",
                      function (e) {
                          mousePos = getMousePos(canvas, e);
                      },
                      false
                  );
                  canvas.addEventListener("touchstart", function (e) {}, false);
                  canvas.addEventListener(
                      "touchmove",
                      function (e) {
                          var touch = e.touches[0];
                          var me = new MouseEvent("mousemove", {
                              clientX: touch.clientX,
                              clientY: touch.clientY,
                          });
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "touchstart",
                      function (e) {
                          mousePos = getTouchPos(canvas, e);
                          var touch = e.touches[0];
                          var me = new MouseEvent("mousedown", {
                              clientX: touch.clientX,
                              clientY: touch.clientY,
                          });
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
                  canvas.addEventListener(
                      "touchend",
                      function (e) {
                          var me = new MouseEvent("mouseup", {});
                          canvas.dispatchEvent(me);
                      },
                      false
                  );
  
                  function getMousePos(canvasDom, mouseEvent) {
                      var rect = canvasDom.getBoundingClientRect();
                      return {
                          x: mouseEvent.clientX - rect.left,
                          y: mouseEvent.clientY - rect.top,
                      };
                  }
  
                  function getTouchPos(canvasDom, touchEvent) {
                      var rect = canvasDom.getBoundingClientRect();
                      return {
                          x: touchEvent.touches[0].clientX - rect.left,
                          y: touchEvent.touches[0].clientY - rect.top,
                      };
                  }
  
                  function renderCanvas() {
                      if (drawing) {
                          ctx.moveTo(lastPos.x, lastPos.y);
                          ctx.lineTo(mousePos.x, mousePos.y);
                          ctx.stroke();
                          lastPos = mousePos;
                      }
                  }
                  document.body.addEventListener(
                      "touchstart",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  document.body.addEventListener(
                      "touchend",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  document.body.addEventListener(
                      "touchmove",
                      function (e) {
                          if (e.target == canvas) {
                              e.preventDefault();
                          }
                      },
                      false
                  );
                  (function drawLoop() {
                      requestAnimFrame(drawLoop);
                      renderCanvas();
                  })();
  
                  function clearCanvas() {
                      canvas.width = canvas.width;
                  }
                  var sigText = document.getElementById("sig-dataUrl");
                  var sigImage = document.getElementById("sig-image");
                  var mainSigImg = document.getElementById("main-sig-image");
                  var clearBtn = document.getElementById("sig-clearBtn");
                  var submitBtn = document.getElementById("sig-submitBtn");
                  var clickBtn = document.getElementById("click-signBtn");
                  const finalSignUrl = document.getElementById("sig-image");
                  clearBtn.addEventListener(
                      "click",
                      function (e) {
                          clearCanvas();
                          sigText.innerHTML = "Data URL for your signature will go here!";
                          sigImage.setAttribute("src", "");
                          mainSigImg.setAttribute("src", "");
                      },
                      false
                  );
                  submitBtn.addEventListener(
                      "click",
                      function (e) {
                          var dataUrl = canvas.toDataURL();
                          sigText.innerHTML = dataUrl;
                          finalSignUrl.setAttribute("src", dataUrl);
                          sigImage.setAttribute("src", dataUrl);
                          mainSigImg.setAttribute("src", dataUrl);
                          document.getElementById("sig-canvas").style.display = "none";
                          submitBtn.style.display = "none";
                          clickBtn.style.display = "none";
                          clearBtn.style.display = "none";
                          bs64 = dataUrl;
                      },
                      false
                  );
              })();
  
              function openNav() {
                  document.getElementById("myNav").style.height = "100%";
              }
  
              function closeNav() {
                  document.getElementById("myNav").style.height = "0%";
              }
          </script>
          </div>
      </body>
  </html>`;

  const data: any = {
    customerName: consentSample?.customerInfo?.fullName,
    UHID: consentSample?.customerInfo?.appUserDisplayId,
    gender: consentSample?.customerInfo?.gender,
    DOB: dateNew(consentSample?.customerInfo?.dobInEpoch),
    testName: consentSample?.testName,
    departmentName: consentSample?.department,
    sampleType: consentSample?.sampleType,
    testDescription: consentSample?.testDescription,
    // customerEmail: schemaData?.appUserInfo?.communication?.emailId
    customerSignature: "",
    // date: new Date().toLocaleString(),
    date: moment(new Date()).unix(),
    consentBloburl: consentFormBloburl

  };

  const template: any = Handlebars.compile(ConsentFormContent);
  let finalConsentTemplate: any = template(data);

  const acceptConsent = async () => {
    let consentFormFrame = document.getElementById("consentFormFrame");
    let frameContent =
      "<!DOCTYPE html>" +
      consentFormFrame.contentWindow.document.documentElement.innerHTML +
      "</html>";

    const data = {
      photoid: "123",
      thumbnailWidth: 65,
      thumbnailHeight: 65,
      file: frameContent,
    };
    const uploadResult = await blobService.uploadDocStringToBlob(frameContent);
    const result = JSON.parse(JSON.stringify(uploadResult));
    // setBlobUrl(result.data.data.blobUrl);

    setConsentFormBloburl(result.data.data.blobUrl);
    updateSamples(result.data.data.blobUrl);
    AllTestSamples();
  };

  const onClosed = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    acceptConsent();
  };

  const closing = (e: any) => {
    SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
  };

  // Move render-time mutation into effect to keep render pure and reduce rework.
  useEffect(() => {
    if (!orderDataByFilter?.length) return;
    setPrintAllBarcodesArray((prev: any[]) => {
      const existingSampleIds = new Set(prev?.map((item: any) => item?.sampleId));
      const additions: any[] = [];
      const dateTimeString = moment(new Date()).format('DD-MM-YYYY h:mm A');
      orderDataByFilter.forEach((item: any) => {
        if (!existingSampleIds.has(item?.sampleId)) {
          additions.push({ ...item, dateTimeString });
          existingSampleIds.add(item?.sampleId);
        }
      });
      return additions.length ? [...prev, ...additions] : prev;
    });
  }, [orderDataByFilter]);
  const narrowBarWidth = 0.165; // Adjust to your specific requirement, e.g., 0.165, 0.50, etc.

  // Function to determine PCS value requirements based on the narrow bar width
  const getPcsValueRequirement = (nbWidth) => {
    if (nbWidth >= 0.165 && nbWidth <= 0.50) {
      return 0.60;
    } else if (nbWidth >= 0.130 && nbWidth <= 0.156) {
      return 0.85;
    } else {
      return 'Out of specified range'; // Indicates that the width is out of the specified range
    }
  };

  // Calculate PCS value requirement
  const pcsValueRequirement = getPcsValueRequirement(narrowBarWidth);

  // Convert narrow bar width to the unit expected by the Barcode component (if needed)
  const narrowBarWidthInUnits = narrowBarWidth * 10; // Assuming the Barcode component expects units in a different scale

  // Log PCS value requirement for debugging

  // Latest-only guard prevents older sample-type calls overriding newer state.
  const getSampleTypes = async () => {
    const requestId = ++sampleTypesRequestIdRef.current;
    try {
      const response = await masterApprovalService.getAllSampleTypes(); //await axios.get('https://masters-ahll-play.azurewebsites.net/sample/types?clientId=hgfdh');
      if (requestId !== sampleTypesRequestIdRef.current) return;
      const responseData = response.data;
      setSampleTypeNameList(responseData?.sampleTypes?.sort((a: any, b: any) => a?.sampleTypeName.localeCompare(b?.sampleTypeName)));
    } catch (error) {
      console.error('Error fetching data:', error.message);
    }
  };

  // Refetch order list + master sample types when route order or facility changes (avoid depending on AllTestSamples identity after removing useCallback).
  useEffect(() => {
    // templateFunc();    Uncomment when consent form comes from IAM
    AllTestSamples();
    getSampleTypes();

    // getScopes?.length   Uncomment when consent form comes from IAM
  }, [orderDisplayId, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  // Depend on data + page instead of sliced array identity (slice() returns a new array every render).
  useEffect(() => {
    hidingPrintBarcodeButton();
    hidingPrintBarcodeButtons();
  }, [orderDataByFilter, currentPage]);


  // const getAgeFromEpoch = (dob: any) => {
  //   var currentDate = new Date(dob);
  //   if (dob == null || dob == "") {
  //     return false;
  //   } else {
  //     var diffYears = currentDate.getFullYear();
  //     var diffMonths = currentDate.getMonth();
  //     var diffDays = currentDate.getDate();

  //     var now = new Date();
  //     var currentYear = now.getFullYear();
  //     var currentMonth = now.getMonth();
  //     var currentDay = now.getDate();

  //     let yearAge = currentYear - diffYears;

  //     if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
  //     else {
  //       yearAge--;
  //       var monthAge = 12 + currentMonth - diffMonths;
  //     }

  //     if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
  //     else {
  //       monthAge--;
  //       var dateAge = 31 + currentDay - diffDays;

  //       if (monthAge < 0) {
  //         yearAge--;
  //       }
  //     }
  //     let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
  //       monthAge == -1 ? 11 : monthAge 
  //     }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
  //     return age;
  //   }
  // };

  function getAgeFromEpoch(epochSeconds) {

    const now = new Date();
    const dob = new Date(epochSeconds * 1000);

    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    let days = now.getDate() - dob.getDate();

    // Adjust days
    if (days < 0) {
      months--;
      const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      days += prevMonth.getDate();
    }

    // Adjust months
    if (months < 0) {
      years--;
      months += 12;
    }
    return `${years}Y ${months}M ${days}D`;
    // let currentTimestamp = Math.floor(Date.now() / 1000);
    // let ageInSeconds = currentTimestamp - epochSeconds;
    // let ageInYears = ageInSeconds / (60 * 60 * 24 * 365.25);  // Average year length, accounting for leap years
    // ageInYears = Math.floor(ageInYears);
    // return ageInYears;
  }

  const updatingSampleTypeName = (e: any, index: any, idx: any) => {

    orderDataByFilter?.map((item: any) => {
      if (item?.testId === index) {
        setUpdatedSampleTestName(() => e.target.value);
        setEnableUpdatedButton(() => idx);
        setUpdateButtonDisabled(() => false);
      }
    })
  }
  const updateSampleType = async (sampleData: any) => {
    let body = {
      sampleType: updatedSampleTestName,
    };
    await phleboservice
      .updateSampleType(body, sampleData?.sampleCollectionItemId)
      .then((response: any) => {
        AllTestSamples();
        setAlertMessage("Sample Type Updated Successfully")
        setOpen(true);
        setUpdatedSampleTestName("")
        setEnableUpdatedButton(-1);
      })
      .catch((err) => {
        const message = `Error Updating status`;
        // toast.error(message);
      });
    // subStatusArray?.map(async (items) => {


    // });

    // orderDataByFilter = [...orderDataByFilter,sampleType===updatedSampleTestName]
  }

  const validatesignature = async () => {
    let validSign = false;
    let consentFormFrame: any = document.getElementById("consentFormFrame");
    let parser = new DOMParser();
    const doc = parser.parseFromString(
      consentFormFrame?.contentWindow?.document?.documentElement?.innerHTML,
      "text/html"
    );
    let signatureData: any = doc.getElementById("sig-dataUrl");
    if (
      signatureData?.innerHTML?.length > 0 &&
      signatureData?.innerHTML !== "Signature Url!"
    ) {
      validSign = true;
    }
    return validSign;
  };


  console.log(currentPostInPage, "currentPostInPagecurrentPostInPage")


  // Guard browser API usage so print flow fails safely when popup is blocked.
  const printBlobUrl = (blobUrl: any) => {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', blobUrl, true);
    xhr.responseType = 'blob';
    xhr.onload = function () {
      if (this.status === 200) {
        const blob = this.response;
        const fileReader = new FileReader();
        fileReader.onload = function () {
          const printWindow: any = window.open();
          if (!printWindow) return;
          printWindow.document.write('<iframe src="' + fileReader.result + '" frameborder="0" width="100%" height="100%"></iframe>');
          printWindow.document.close();
          printWindow.onload = function () {
            printWindow.print();
          };
        };
        fileReader.readAsDataURL(blob);
      }
    };
    xhr.send();
  }

  const handleConsentFormDownload = (url) => {
    const pdfUrl = url;
    printBlobUrl(pdfUrl)
  };

  return (
    <>
      <style>
        {`
                .hidden {
                  display: none;
              }
              
              .barcode-container {
                  display: flex;
                  align-items: center;
                  margin-bottom: 20px; /* Adjust as per your requirement */
              }
              
              .barcode-wrapper {
                  flex: 1;
                  display: flex;
                  justify-content: center;
              }
              
              .info-wrapper {
                  flex: 2;
                  display: flex;
                  flex-direction: column;
                  justify-content: center;
              }
              
              .info-row {
                  font-size: 13px;
                  font-weight: 600;
              }
              
                `}
      </style>
      <div className="w-full px-4 sm:px-8 lg:px-8">
        <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
        <OrderDetails getOrders={getOrders} />
        <PatientDetails getOrders={getOrders} />

        {/* <ConsentFormModel
          title="ConsentForms"
          onClose={onClosed}
          CloseModel={CloseModel}
          // show={consentForms}
          show={patientConsentModal}
          // consentItem={consentForms}
          consentSample={consentSample}
        >
          <div className="bg-background shadow sm:rounded-lg">
            <iframe
              id="consentFormFrame"
              frameBorder="0"
              className="h-screen w-full"
              allowFullScreen
              srcDoc={finalConsentTemplate}
              src=""
            ></iframe>
          </div>
        </ConsentFormModel> */}
        <PatientConsentFormModal
          title="patientConsentForm"
          onClose={onClosed}
          closing={closing}
          show={patientConsentModal}
          setIsConsentGiven={setIsConsentGiven}
          setSubmitButtonHide={setSubmitButtonHide}
          validatesignature={validatesignature}
        >
          <div className="bg-background shadow sm:rounded-lg">
            <iframe
              id="consentFormFrame"
              frameBorder="0"
              className="h-screen w-full"
              allowFullScreen
              srcDoc={finalConsentTemplate}
              src=""
            ></iframe>
          </div>
        </PatientConsentFormModal>
        <div className="bg-surface">
          <div className="border-b border-gray-200 px-4 py-4  ">
            <div className="grid grid-cols-1 gap-x-8 gap-y-8 place-items-center sm:grid-cols-4">
              <div className="sm:col-span-1">
                <h1 className="text-lg  p-2  font-semibold text-gray-900">
                  Lab Sample Collection
                </h1>
              </div>

              <div className="sm:col-span-2 flex items-center justify-between space-x-4">

                <div>
                  {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                    ?.isOutSourceTest && outSourceTestPreferences?.preferenceInfo?.isOutSourceForTestsRequired && chkOutSource && (
                      <button
                        onClick={outSourceHandler}
                        type="button"
                        className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-orange-700 bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                      >
                        OutSource
                      </button>
                    )}
                </div>
                {selectedTests.length > 0 && isGenerated === false && (
                  <div>
                    {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                      ?.isGenerateBarcodesEnable && (
                        disableBarCode === false ?
                          <button
                            onClick={() => {
                              settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED);
                            }}
                            type="button"
                            className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-orange-700 bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Generate Barcode
                          </button> : null
                      )}
                  </div>
                )}
                {selectedTests.length > 0 && (
                  <div>
                    {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                      ?.isCollectBarcodesEnable && (
                        disableBarCode === false ?
                          <button
                            onClick={() => {
                              settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED);

                            }}
                            type="button"
                            className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-blue-700 bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Generate And Collect Sample
                          </button> : null
                      )}
                  </div>
                )}

                {!selectedTests?.some((objSample: any) => (objSample?.sampleId === null || objSample?.sampleId === '')) && hidePrintAll && (
                  <div>
                    {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                      ?.isPrintBarcodesEnable && (
                        <button
                          type="button"
                          onClick={printAll}
                          className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Print Barcodes
                        </button>
                      )}
                  </div>
                )}

                {selectedTests.length > 0 && (
                  <div>
                    {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                      ?.isCancelTestsEnable && (
                        <button
                          onClick={cancelSamples}
                          type="button"
                          className="inline-flex items-center p-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-red-700 bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Cancel Tests
                        </button>
                      )}
                  </div>
                )}
              </div>



              {subStatusArray?.length > 0 ? (
                <div className="sm:col-span-1">
                  {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage
                    ?.config?.isSaveSubStatusEnable ? (
                    <button
                      onClick={() => saveSubstatus()}
                      type="button"
                      // onClick={createOrder}
                      className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Save Substatus
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
          {/* <PaginationAndFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage}
          /> */}
        </div>
        {loading && <Loader />}
        {/* <div className="flex flex-col  max-h-[51.3rem]  overflow-y-auto"> */}
        <div className="flex flex-col  overflow-y-scroll lg:h-[32rem]">
          <div>
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "60vh" }}
            >
              <div className=" min-w-full py-2 align-middle md:px-1">
                <div className=" shadow ring-1 ring-black ring-opacity-5 md:rounded-lg ">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          <input
                            id=""
                            type="checkbox"
                            value=""
                            className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            onChange={(e: any) => checkAll(e, getOrders)}
                          // checkedcheckAll={allNotChecked}
                          />
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Test Name
                        </th>

                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                        >
                          Sample Type
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Update Sample Type
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Department
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sub-status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sample Id
                        </th>
                        {/* <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Img
                        </th> */}
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Print
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Consent Form
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white  ">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                          <tr key={idx}>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED ||
                                contest?.status == SAMPLE_COLLECTION_STATUS?.CANCELLED ||
                                contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED ||
                                !contest?.canRestartLabItem ? (
                                <input
                                  id="default-checkbox"
                                  type="checkbox"
                                  value=""
                                  className="w-4 h-4 text-gray-300  border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                  onChange={(e: any) => checkOne(e, contest)}
                                  disabled={true}
                                  // defaultChecked={true}
                                  checked={true}
                                // defaultChecked={selectAll}
                                />
                              ) : (
                                <input
                                  id="default-checkbox"
                                  type="checkbox"
                                  value=""
                                  disabled={contest?.sampleType === null || contest?.sampleType === undefined || contest?.sampleType === "" ? true : false}
                                  className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                  onChange={(e: any) => checkOne(e, contest)}
                                  // disabled={selectedTests?.sampleId}
                                  // defaultChecked={selectedTests?.sampleId}
                                  checked={contest?.checked}
                                  defaultChecked={contest?.checked}
                                />
                              )}
                            </td>
                            <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                            </td>

                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              <div className="flex flex-col gap-1">

                                {/* Test Name */}
                                <span>{contest?.testName}</span>

                                {/* Checkbox */}
                                {oneHubUserPreferences?.preferenceInfo?.phlebo?.phleboPage?.config
                                  ?.isOutSourceTest && outSourceTestPreferences?.preferenceInfo?.isOutSourceForTestsRequired &&
                                  <label className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      checked={contest?.isOutSource}
                                      onChange={(e) => {
                                        const checked = e.target.checked;

                                        const updated = orderDataByFilter.map((item) =>
                                          item.testId === contest.testId
                                            ? { ...item, isOutSource: checked }
                                            : item
                                        );

                                        setOrderDataByFilter(updated);

                                        // Compare with original
                                        const hasChanges = updated.some((item) => {
                                          const originalItem = originalData.find(
                                            (o) => o.testId === item.testId
                                          );
                                          return originalItem?.isOutSource !== item.isOutSource;
                                        });

                                        setChkOutSource(hasChanges);
                                      }}
                                    />
                                    Is Out Source
                                  </label>}

                                {/* Icon */}
                                {contest?.collectSampleFromHome && (
                                  <Tooltip placement="right" title="Home Collection">
                                    <HomeIcon className="h-5 w-5 rounded-full bg-orange-200" />
                                  </Tooltip>
                                )}

                              </div>
                            </td>
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.testId && (
                                <select
                                  className="w-62 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                  name="substatus"
                                  id="substatus"
                                  // Keep dropdown controlled per edited row; avoids "selected" attribute reset issues.
                                  value={enableUpdatedButton === idx ? updatedSampleTestName : contest?.sampleType}
                                  disabled={contest.status === "cancelled" || contest.status === "sample transferred"}
                                  onChange={(e) => updatingSampleTypeName(e, contest?.testId, idx)}
                                >
                                  {/* Base option retained to preserve existing displayed sample type behavior. */}
                                  <option key={contest?.testId} value={contest?.sampleType}>{contest?.sampleType}</option>
                                  {getSampleTypeNameList?.map((item, index) => (
                                    <option key={index} value={item?.sampleTypeName}>{item?.sampleTypeName}</option>
                                  ))}
                                </select>
                              )}
                            </td>
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {updateButtonDisabled === true ? null :
                                enableUpdatedButton === idx ?
                                  <div
                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                    data-tip="Update Sample Type"
                                  >
                                    <button
                                      onClick={() => updateSampleType(contest)}
                                      type="button"
                                      className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                                        <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                      </svg>
                                    </button>
                                  </div> : null
                              }

                            </td>
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.department}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                              <span
                                className={
                                  contest?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED
                                    ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
                                    : contest?.status === SAMPLE_COLLECTION_STATUS?.PENDING
                                      ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                      : contest?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED
                                        ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                        : contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED
                                          ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                          : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                }
                              >
                                {contest?.status}
                              </span>
                            </td>
                            {contest?.statusLog[contest?.statusLog.length - 1]
                              .subStatus ? (
                              <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
                                {
                                  contest?.statusLog[
                                    contest?.statusLog?.length - 1
                                  ].subStatus
                                }
                              </td>
                            ) : (
                              <div>
                                {contest?.status == SAMPLE_COLLECTION_STATUS?.PENDING ? (
                                  <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
                                    <div className="ml-1 mt-1">
                                      <select
                                        className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                        name="substatus"
                                        id="substatus"
                                        onChange={(e) =>
                                          updatingSubStatus(e, contest)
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
                                      </select>
                                    </div>
                                  </td>
                                ) : null}
                                {contest?.status == SAMPLE_COLLECTION_STATUS?.CANCELLED ? (
                                  <td className="whitespace-nowrap text-left px-3 py-6 text-sm text-gray-500">
                                    <div className="ml-1 mt-1">
                                      <select
                                        className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                        name="substatus"
                                        id="substatus"
                                        // label="Type Product"
                                        onChange={(e) =>
                                          updatingSubStatus(e, contest)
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
                                ) : null}
                                {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    Generated
                                  </td>
                                ) : null}
                                {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    Completed
                                  </td>
                                ) : null}
                                {contest?.status == SAMPLE_COLLECTION_STATUS?.SAMPLE_TRANSFERRED ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    Transferred
                                  </td>
                                ) : null}
                              </div>
                            )}
                            {contest?.sampleId ? (
                              <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId}
                              </td>
                            ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                --
                              </td>
                            )}
                            {contest?.sampleId !== null ? (
                              <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                {oneHubUserPreferences?.preferenceInfo.phlebo
                                  .phleboPage.config.isSinglePrintEnable ? (
                                  <button
                                    type="button"
                                    className="bg-gray-200 text-gray-900 text-sm font-small px-2.5 py-0.5 rounded-full dark:bg-gray-200 dark:text-gray-800 capitalize"
                                    onClick={() =>
                                      printOne(contest)
                                    }
                                    disabled={contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED}
                                  >
                                    {" "}
                                    Print
                                  </button>
                                ) : null}
                              </td>
                            ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                --
                              </td>
                            )}

                            {/* {contest?.isConsentRequired ? ( */}
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">

                              {
                                contest?.status === SAMPLE_COLLECTION_STATUS?.CANCELLED ?
                                  <div>
                                    {
                                      contest?.consentDocumentUrl ?
                                        <button onClick={() => handleConsentFormDownload(contest?.consentDocumentUrl)}>
                                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
                                          </svg>
                                        </button>
                                        : null}

                                    {
                                      contest?.consentDocumentUrl ? null :
                                        <button
                                          onClick={() => consentForm(contest, idx)}
                                          id="consentForm"
                                        >
                                          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
                                            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                          </svg>
                                        </button>
                                    }
                                  </div> : null
                              }
                            </td>
                            {/* ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                N/A
                              </td>
                            ) 
                            }*/}
                          </tr>
                        ))
                        : ""}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="printAllBarcodes" className="hidden">
        {databyOrderId?.orderData &&
          printAllBarcodesArray?.map((contest: any) =>
            contest?.sampleId !== null ? (
              <div id={contest?.sampleId} className="barcode-container">

                <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                  {contest?.customerInfo?.fullName?.slice(0, 24)}
                  &nbsp;&nbsp;
                  {contest?.customerInfo?.gender === "Male" ? "M" : (contest?.customerInfo?.gender === "Female" ? "F" : "O")}/{getAgeFromEpoch(contest?.customerInfo?.dobInEpoch)}
                </div>
                <div className="barcode-wrapper">
                  <Barcode
                    height="60"
                    width={narrowBarWidthInUnits}
                    format="CODE128"
                    fontSize="16"
                    marginLeft="4"
                    marginTop="4"
                    textAlign="center"
                    font="Bahnschrift"
                    background="#fff"
                    lineColor="#000"
                    id={contest?.sampleId}
                    value={contest?.sampleId}
                    text={databyOrderId?.orderData?.visitDisplayId
                      ?.concat("|")
                      ?.concat(contest?.sampleId)}
                  />
                </div>
                <div className="info-wrapper " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>


                  <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                    {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
                  </div>
                  <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                    {contest?.customerInfo?.appUserDisplayId} &nbsp;&nbsp;{contest?.dateTimeString}
                  </div>
                </div>
              </div>
            ) : null
          )}
      </div>
    </>
  );
}
export default LabSampleCollection;
