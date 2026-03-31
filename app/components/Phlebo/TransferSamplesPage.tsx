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
// import ConsentFormModel from "./ConsentFormModel";
// import Barcode from "react-barcode";
// import Handlebars from "handlebars";
// import blobService from "../../services/blob.service";
// import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
// import iamService from "../../services/iam.service";
// import ordersService from "../../services/orders.service";
// import { PREFERENCE_TYPES } from "../../constants";
// import moment from "moment";
// import axios from "axios";
// import AlertMesseages from "../Billing/AlertMesseages";
// import { DateTime } from "luxon";
// // import { dateNew } from "../Billing/ReUsableFunctions";
// // import {ReactToPrint} from 'react-to-print';

// function TransferSamplesPage() {
//   const [consentForms, setConsentForms] = useState(false);
//   const [resendCheckbox, setResendCheckbox] = useState(false);
//   const [consentSample, setConsentSample] = useState([]);
//   const [selectedTests, setSelectedTests] = useState<any>([]);
//   const [selectAll, setSelectAll] = useState(false);
//   const [getOrders, setGetOrders] = useState<any>([]);
//   const [collectedIds, setCollectedIds] = useState([]);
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
//   const [alertMessage, setAlertMessage] = useState("")
//   const [open, setOpen] = useState(false)
//   // const [allNotChecked,setAllNotChecked] = useState(false)
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );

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
//   };

//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );

//   const router = useRouter();
//   let orderDisplayId = router?.query?.orderDisplayId;

//   const printAll = async () => {
//     const url = "http://localhost:5050/api/device/GetPrintXpml"
//     let data = []


//     printAllBarcodesArray?.map((print) => {
//       if (print?.sampleId) {
//         data.push({
//           "PatientName": print?.customerInfo?.fullName?.slice(0, 24),
//           "SampleNo": print?.sampleId,
//           "VisitNo": databyOrderId?.orderData?.visitDisplayId,
//           "BillNo": databyOrderId?.orderData?.orderBillId,
//           "SampleType": print?.sampleType,
//           "MrnNo": print?.customerInfo?.appUserDisplayId,
//           "UHID": print?.customerInfo?.appUserDisplayId,
//           "age": calculateAgeByDOB(print?.customerInfo?.dobInEpoch),
//           "Gender": print?.customerInfo?.gender === "Male" ? "M" : (print?.customerInfo?.gender === "Female" ? "F" : "O")


//           // {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
//         })
//       }



//     })
//     // console.log(`data====>`, data)
//     const res = await axios.post(url, data);
//     setAlertMessage(res?.data);
//     setOpen(true);
//     // printArray();

//     // const printContents = document.getElementById("printAllBarcodes").innerHTML;
//     // // alert(JSON.stringify(printContents));
//     // // const originalContents = document.body.innerHTML;
//     // document.body.innerHTML = printContents;
//     // window.print();
//     // // document.body.innerHTML = originalContents;
//     // location.reload();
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

//     const url = "http://localhost:5050/api/device/GetPrintXpml"

//     const res = await axios.post(url, data)
//     // console.log(`========>`, data)
//     setAlertMessage(res?.data);
//     setOpen(true);
//     // const printContents = document.getElementById(sampleId).innerHTML;
//     // const originalContents = document.body.innerHTML;
//     // document.body.innerHTML = printContents;
//     // window.print();
//     // document.body.innerHTML = originalContents;
//     // location.reload();
//   };
//   const AllTestSamples = async () => {
//     let filter: any = {};
//     filter["orderDisplayId"] = orderDisplayId;
//     setLoading(true);

//     const labSampleCollection: any = await phleboservice.labSampleCollection(
//       filter
//     );

//     setGetOrders(labSampleCollection?.data?.sampleCollectionItems);
//     setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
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
//   // console.log(databyOrderId, "databyOrderIddatabyOrderId");

//   // console.log(databyOrderId, "databyOrderId-123");
//   // const filteredArr = currentPostInPage.reduce((acc, current) => {
//   //   return acc.find(item => item.sampleId === current.sampleId);
//   // })

//   let checked: boolean;

//   const checkAll = (e: any, allSamples: any) => {
//     // allSamples.map((items: any) => {
//     if (e.target.checked == true) {
//       checked = true;

//       setSelectAll(true);

//       let testSamples;
//       testSamples = allSamples.filter(
//         (items: any) =>
//           items?.sampleId !== null &&
//           !items?.isCombinedTest &&
//           items?.status == "transferred"
//       );
//       testSamples.map((items: any) => (items.checked = true));
//       setSelectedTests(testSamples);
//     } else {
//       checked = false;
//       // const check = allSamples.map((items: any) => items.checked = false)
//       let testSamples;
//       testSamples = allSamples.filter((items: any) => items?.sampleId !== null);
//       testSamples.map((items: any) => (items.checked = false));
//       setSelectedTests(testSamples);
//       setSelectedTests([]);

//       setSelectAll(false);
//       // setSelectedTests([]);
//     }

//     // });
//   };
//   const checkOne = (e: any, sample: any) => {
//     if (e.target.checked == true) {
//       // setAllNotChecked(false);
//       checked = true;
//       setSelectAll(true);
//       getOrders.map((items: any) => {
//         if (sample.fulfillmentId === items.fulfillmentId) items.checked = true;
//       });
//       let tempSelectedTests = [...selectedTests];
//       selectedTests.map((items: any) => {
//         if (items?.fulfillmentId === sample?.sample) {
//           items.checked = true;
//         }
//       });
//       tempSelectedTests.push(sample);
//       setSelectedTests(tempSelectedTests);
//     } else {
//       // setAllNotChecked(false);
//       checked = false;
//       selectedTests.map((items: any) => {
//         if (items?.fulfillmentId === sample?.sample) {
//           items.checked = false;
//         }
//       });

//       let tempSelectedTests = [...selectedTests];
//       getOrders.map((items: any) => {
//         if (sample.fulfillmentId === items.fulfillmentId) items.checked = false;
//       });

//       tempSelectedTests.map((fulfillment: any) => {
//         if (fulfillment.fulfillmentId == sample.fulfillmentId) {
//           let index = tempSelectedTests.indexOf(fulfillment);
//           tempSelectedTests.splice(index, 1);
//           setSelectedTests(tempSelectedTests);
//         }
//       });
//     }
//   };
//   const hidingPrintBarcodeButton = () => {
//     let tests;

//     if (currentPostInPage) {
//       tests = currentPostInPage.filter(
//         (items: any) => items?.status === "sample collected"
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
//           items?.status === "sample transferred"
//       );
//       // tests.push(items);
//       // tests.map((items: any) => (items.checked = true));
//       if (testsTransf.length > 0) {
//         setHidePrintAll(true);
//       }
//     }

//     // setSelectedTests(testSamples);
//   };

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
//   const barcodeId = customAlphabet("0123456789", 12);
//   const generateSampleId = async () => {
//     try {
//       const response = await ordersService.getUHIDfromSequenceNumber(
//         loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//         "SAMPLE_TYPE", databyOrderId?.orderData?.customerInfo?.appUserDisplayId,
//         databyOrderId?.orderData?.customerInfo?.fullName
//       );

//       const sequenceNo = response?.data?.sequenceNo;
//       if (sequenceNo !== "null" && sequenceNo?.length > 0) {
//         return sequenceNo;
//       }
//     } catch (err) {
//       // console.log(err);
//     }
//     return null;
//   };

//   const settingBarcodeId = async (sampleStatusType: string) => {
//     const currentDate = new Date();
//     const dateTimeString = moment(currentDate).format('DD/MM/YYYY h:mm');
//     const objSampleType = process.env.NEXT_PUBLIC_GENERATEBARCODEBYSAMPLETYPE || false;

//     // Helper function to generate sampleId if needed
//     const generateSampleIdIfNeeded = async (selItems: any, barcodeExist: any[]) => {
//       if (barcodeExist?.length > 0) {
//         const existingSampleId = barcodeExist[0]?.sampleId;
//         if (existingSampleId === null || existingSampleId === undefined) {
//           selItems.sampleId = await generateSampleId();
//         } else {
//           selItems.sampleId = existingSampleId;
//         }
//       } else {
//         selItems.sampleId = await generateSampleId();
//       }
//     };

//     for (const selItems of selectedTests) {
//       if (objSampleType) {
//         const barcodeExist = selectedTests?.filter(
//           (orderSample: any) =>
//             orderSample?.sampleType === selItems?.sampleType &&
//             orderSample?.sampleId !== null
//         );

//         if (barcodeExist?.length > 0) {
//           if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
//             if (selItems?.department === "Clinical Pathology") {
//               const nanoId = barcodeId(6);
//               selItems.sampleId = await generateSampleId();
//             } else {
//               const nanoId = barcodeId(7);
//               selItems.sampleId = await generateSampleId();
//             }
//           } else {
//             selItems.sampleId = barcodeExist[0]?.sampleId;
//           }
//         } else {
//           if (selItems?.department === "Clinical Pathology") {
//             const nanoId = barcodeId(6);
//             selItems.sampleId = await generateSampleId();
//           } else {
//             const nanoId = barcodeId(7);
//             selItems.sampleId = await generateSampleId();
//           }
//         }

//       } else {
//         const barcodeExist = selectedTests?.filter(
//           (orderSample: any) =>
//             orderSample?.department === selItems?.department &&
//             orderSample?.sampleType === selItems?.sampleType &&
//             orderSample?.sampleId !== null
//         );

//         if (barcodeExist?.length > 0) {
//           if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
//             if (selItems?.department === "Clinical Pathology") {
//               const nanoId = barcodeId(6);
//               selItems.sampleId = await generateSampleId();
//             } else {
//               const nanoId = barcodeId(7);
//               selItems.sampleId = await generateSampleId();
//             }
//           } else {
//             selItems.sampleId = barcodeExist[0]?.sampleId;
//           }
//         } else {
//           if (selItems?.department === "Clinical Pathology") {
//             const nanoId = barcodeId(6);
//             selItems.sampleId = await generateSampleId();
//           } else {
//             const nanoId = barcodeId(7);
//             selItems.sampleId = await generateSampleId();
//           }
//         }
//       }
//     }

//     setSelectedTests([...selectedTests]);

//     const updatedPrintAllBarcodesArray = [...printAllBarcodesArray];
//     orderDataByFilter?.forEach((item: any) => {
//       const filter = updatedPrintAllBarcodesArray?.filter((e) => e.sampleId === item.sampleId);
//       if (filter.length === 0) {
//         updatedPrintAllBarcodesArray.push({ ...item, dateTimeString });
//       }
//     });

//     setPrintAllBarcodesArray(updatedPrintAllBarcodesArray);
//     setGetOrders([...selectedTests]);
//     collectSamples(sampleStatusType);
//     setHidePrintAll(true);
//   };

//   // const settingBarcodeId = () => {
//   //   selectedTests?.map((selItems: any, idx: any) => {
//   //     const barcodeExist = selectedTests?.filter(
//   //       (orderSample: any) =>
//   //         orderSample?.department === selItems?.department &&
//   //         orderSample?.sampleType === selItems?.sampleType &&
//   //         orderSample?.sampleId !== null
//   //     );
//   //     if (barcodeExist?.length > 0) {
//   //       if (
//   //         barcodeExist[0]?.sampleId === null ||
//   //         barcodeExist[0]?.sampleId === undefined
//   //       ) {
//   //         if (selItems?.department === "Clinical Pathology") {
//   //           const nanoId = barcodeId(6);
//   //           selItems.sampleId = selItems?.facilityInfo?.facilityName
//   //             ?.slice(0, 3)
//   //             ?.concat(nanoId);
//   //         } else {
//   //           const nanoId = barcodeId(7);
//   //           selItems.sampleId = selItems?.facilityInfo?.facilityName
//   //             ?.slice(0, 3)
//   //             ?.concat(nanoId);
//   //         }
//   //       } else {
//   //         selItems.sampleId = barcodeExist[0]?.sampleId;
//   //       }
//   //       // selItems.sampleId=barcodeExist[0]?.sampleId;
//   //       // for(let j=0;j<barcodeExist?.length;j++){

//   //       // }
//   //     } else {
//   //       if (selItems?.department === "Clinical Pathology") {
//   //         const nanoId = barcodeId(6);
//   //         selItems.sampleId = selItems?.facilityInfo?.facilityName
//   //           ?.slice(0, 3)
//   //           ?.concat(nanoId);
//   //       } else {
//   //         const nanoId = barcodeId(7);
//   //         selItems.sampleId = selItems?.facilityInfo?.facilityName
//   //           ?.slice(0, 3)
//   //           ?.concat(nanoId);
//   //       }
//   //     }
//   //     setSelectedTests([...selectedTests]);

//   //     orderDataByFilter?.map((item: any) => {
//   //       const filter = printAllBarcodesArray?.filter(
//   //         (e) => e.sampleId === item.sampleId
//   //       );
//   //       if (filter.length == 0) {
//   //         printAllBarcodesArray.push(item);
//   //       }
//   //       // return printSamplesArray;
//   //     });
//   //     setPrintAllBarcodesArray(printAllBarcodesArray);
//   //   });

//   //   setGetOrders([...selectedTests]);

//   //   collectSamples();
//   //   setHidePrintAll(true);
//   // };

//   const collectSamples = async (sampleStatus) => {
//     let body: any = [];
//     selectedTests.map((contest: any) => {
//       body.push({
//         sampleCollectionItemId: contest?.sampleCollectionItemId,
//         sampleId: contest?.sampleId,
//       });
//     });

//     await phleboservice
//       .collectSample(body, sampleStatus)
//       .then((response: any) => { })
//       .catch((err) => {
//         const message = `Error Updating fulfillment status`;

//         // toast.error(message);
//       });
//     setSelectedTests([]);
//     AllTestSamples();
//   };

//   const updateSamples = async (url) => {
//     let body: any = [];

//     // consentSample.map((contest: any) => {
//     body = {
//       consentDocumentUrl: url,
//     };

//     // });

//     await phleboservice
//       .update(body, consentSample?.sampleCollectionItemId)
//       .then((response: any) => { })
//       .catch((err) => {
//         const message = `Error Updating fulfillment status`;

//         // toast.error(message);
//       });
//     AllTestSamples();
//     AllTestSamples();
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
//     const selectedOption = {
//       sampleCollectionItemId: item?.sampleCollectionItemId,
//       status: item?.status,
//       subStatus: e.target.value,
//     };

//     const existingItemIndex = subStatusArray.findIndex(
//       (option) =>
//         option.sampleCollectionItemId === selectedOption.sampleCollectionItemId
//     );

//     if (existingItemIndex !== -1) {
//       // Update the status of the existing item
//       const updatedOptions = [...subStatusArray];
//       updatedOptions[existingItemIndex].status = selectedOption.status;
//       updatedOptions[existingItemIndex].subStatus = e.target.value;
//       setSubStatusArray(updatedOptions);
//     } else {
//       // Add a new item to the array
//       setSubStatusArray([...subStatusArray, selectedOption]);
//     }

//     // body = {
//     //   sampleCollectionItemId: item?.sampleCollectionItemId,
//     //   status: item?.status,
//     //   subStatus: e.target.value,
//     // };

//     // console.log(body, "body of cancelsamples api");
//     // phleboservice
//     //   .cancelSample(body, item?.sampleCollectionItemId)
//     //   .then((response: any) => {})
//     //   .catch((err) => {
//     //     const message = `Error Updating status`;
//     //     // toast.error(message);
//     //   });

//     setSelectedTests([]);
//     // AllTestSamples();
//     // AllTestSamples();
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

//   const getAgeFromEpoch = (dob: any) => {
//     // var currentDate = new Date(dob);
//     var currentDate = new Date(dob * 1000);
//     if (dob == null || dob == "") {
//       return false;
//     } else {
//       var diffYears = currentDate.getFullYear();
//       var diffMonths = currentDate.getMonth();
//       var diffDays = currentDate.getDate();

//       var now = new Date();
//       var currentYear = now.getFullYear();
//       var currentMonth = now.getMonth();
//       var currentDay = now.getDate();

//       let yearAge = currentYear - diffYears;

//       if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
//       else {
//         yearAge--;
//         var monthAge = 12 + currentMonth - diffMonths;
//       }

//       if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
//       else {
//         monthAge--;
//         var dateAge = 31 + currentDay - diffDays;

//         if (monthAge < 0) {
//           yearAge--;
//         }
//       }
//       let age = `${yearAge > 0 ? yearAge : ""}`;
//       return age;
//     }
//   };


//  const calculateAgeByDOB = (dobEpoch: number) => {
//   // debugger;
//   if (dobEpoch == null || isNaN(dobEpoch)) {
//     return; // Guard clause for invalid input
//   }
  
//   const dob = DateTime.fromSeconds(dobEpoch, { zone: "utc" }).startOf("day");
//   const today = DateTime.utc().startOf("day");

//   const diff = today.diff(dob, ["years", "months", "days"]).toObject();
//   return diff.years;
// };

//   const consentForm = (sampleInConsent: any) => {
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
//           font-size: 20px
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
//       <p style='font-size: 20px; text-align:center;  font-weight:bold;'>INFORMED CONSENT FOR {{testName}} TEST</p>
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
//             console.log(dataUrl, 'url of sign')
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
//     date: moment().format("Do MMM, YYYY"),
//   };

//   const template: any = Handlebars.compile(consentTemplate);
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
//     // SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
//     setConsentForms(false);

//     acceptConsent();
//   };
//   const CloseModel = (e: any) => {
//     // SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
//     setConsentForms(false);
//   };

//   // // const printArray =()=>{
//   // let printSamplesArray = [];

//   // currentPostInPage.map((item: any) => {
//   //   const filter = printSamplesArray.filter(
//   //     (e) => e.sampleId === item.sampleId
//   //   );
//   //   if (filter.length == 0) printSamplesArray.push(item);
//   //   // setPrintAllBarcodesArray(printSamplesArray);
//   //   console.log(printSamplesArray, "printSamplesArray");
//   //   // return printSamplesArray;
//   // });
//   // // };

//   // const sampleObj = orderDataByFilter?.filter(
//   //   (items) =>
//   //     !printAllBarcodesArray?.some((bar) => bar?.sampleId === items?.sampleId)
//   // );
//   // sampleObj?.map((samples) => {
//   //   printAllBarcodesArray.push(samples);
//   //   console.log(samples,"samples11111")
//   // });

//   orderDataByFilter?.map((items) => {
//     if (
//       printAllBarcodesArray?.filter(
//         (print) => print?.sampleId === items?.sampleId
//       )?.length === 0
//     ) {
//       // console.log(items?.sampleId,"samples11111")
//       const sampleObj = orderDataByFilter?.filter(
//         (print) => print.sampleId === items?.sampleId
//       );
//       sampleObj?.map((samples) => {
//         if (
//           printAllBarcodesArray?.filter(
//             (print) => print?.sampleId === samples?.sampleId
//           )?.length === 0
//         ) {
//           printAllBarcodesArray.push(samples);
//         }
//       });
//     }
//   });

//   useEffect(() => {
//     // templateFunc();    Uncomment when consent form comes from IAM
//     AllTestSamples();

//     setPrintAllBarcodesArray(printAllBarcodesArray);
//     // hidingPrintBarcodeButton();
//     // hidingPrintBarcodeButtons();
//     // ordersByOrderId();
//   }, [
//     orderDisplayId,
//     loggedInUser,
//     printAllBarcodesArray,

//     // getScopes?.length   Uncomment when consent form comes from IAM
//   ]);
//   useEffect(() => {
//     hidingPrintBarcodeButton();
//     hidingPrintBarcodeButtons();
//   }, [currentPostInPage]);


//   const ResendSamples = () => {
//     setResendCheckbox(true);
//   }

//   const ResendLabSamples = (event, sampleId) => {
//     if (event?.target?.checked) {
//       setCollectedIds(prevIds => [...prevIds, sampleId]);
//     } else {
//       setCollectedIds(prevIds => prevIds.filter(id => id !== sampleId));
//     }
//   }

//   const ReSendLabSamplesToITDOSE = async () => {
//     setLoading(true)
//     if (collectedIds?.length === 0) {
//       setAlertMessage("Please select Test(s).");
//       setOpen(true);
//       setLoading(false);
//       return;
//     }
//     for (let objcol of collectedIds) {
//       if (getOrders?.filter((contest) => ((contest?.sampleId === null || contest?.sampleId === "") && contest?.sampleCollectionItemId === objcol))?.length > 0) {
//         setAlertMessage("Kindly unselect the tests that are missing a sample Id");
//         setOpen(true);
//         setLoading(false);
//         return;
//       }
//     }


//     let updatedSamples: any = await phleboservice.resendSamplesByBillNo(collectedIds)
//     // console.log(updatedSamples, "updatedSamples")
//     const message = updatedSamples?.data?.message;
//     if (message) {
//       if (typeof message === 'string') {
//         setAlertMessage(message);
//       } else {
//         setAlertMessage(JSON.stringify(message));
//       }
//       setOpen(true);
//       setLoading(false);
//     } else {
//       setAlertMessage("No message returned from server.");
//       setOpen(true);
//     }
//   }

//   const selectAllLabSample = (e, getOrders) => {
//     console.log(getOrders, "getOrders")
//     if (e?.target?.checked) {
//       const allIds = getOrders?.map(contest => contest.sampleCollectionItemId);
//       setCollectedIds(allIds);
//     } else {
//       setCollectedIds([]);
//     }
//   }


//   // console.log(collectedIds, "setCollectedIds")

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

//         <ConsentFormModel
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
//         </ConsentFormModel>

//         <div className="bg-surface">
//           <div className="border-b border-gray-200 px-4 py-4  ">
//             <div className="grid grid-cols-1 gap-x-8 gap-y-8 place-items-center sm:grid-cols-3">
//               <div className="sm:col-span-1">
//                 <h1 className="text-lg  p-2  font-semibold text-gray-900">
//                   Transferred Samples
//                 </h1>
//               </div>
//               {oneHubUserPreferences?.preferenceInfo?.resendLabSample?.isEnabled ?
//                 <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//                   <button
//                     className="bg-transparent text-sm hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-1 px-2 border border-primary-500 hover:border-transparent rounded mt-3"
//                     onClick={ResendSamples}
//                   >
//                     Select Samples
//                   </button>
//                 </div> : null
//               }

//               {resendCheckbox ?
//                 <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//                   <button
//                     className="bg-transparent text-sm hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-1 px-2 border border-primary-500 hover:border-transparent rounded mt-3"
//                     onClick={ReSendLabSamplesToITDOSE}
//                   >
//                     Resend Sample
//                   </button>
//                 </div> : null
//               }

//               <div class="flex items-center justify-right">
//                 <div
//                   className="inline-flex  transition duration-150 ease-in-out hover:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] focus:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] active:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)]"
//                   role="toolbar"
//                 >
//                   {selectedTests?.length > 0 ? (
//                     <div className="position:fixed; sm:col-span-1">
//                       {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
//                         .config.isGenerateBarcodesEnable ? (
//                         <button
//                           onClick={() => settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)}
//                           type="button"
//                           // onClick={createOrder}
//                           className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                         >
//                           Generate Barcode
//                         </button>
//                       ) : null}
//                     </div>
//                   ) : null}
//                   {/* {selectedTests.sampleId !== "null" ? (
//                     <div className=" sm:col-span-1">
                  
//                       {hidePrintAll ? (
//                         oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.config.isPrintBarcodesEnable ?
//                           <button
//                             type="button"
//                             // onClick={createOrder}
//                             onClick={printAll}
//                             className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                           >
//                             Print Barcodes
//                           </button>
//                           : null
//                       ) : null}

                 
//                     </div>
//                   ) : null} */}
//                   {selectedTests.length > 0 ? (
//                     <div className="sm:col-span-1">
//                       {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
//                         .config.isCancelTestsEnable ? (
//                         <button
//                           onClick={() => cancelSamples()}
//                           type="button"
//                           // onClick={createOrder}
//                           className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-red-700 bg-red-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
//                         >
//                           Cancel Tests
//                         </button>
//                       ) : null}
//                     </div>
//                   ) : null}
//                   {selectedTests.length > 0 ? (
//                     <div className="sm:col-span-1">
//                       {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
//                         .config.isChangeToPendingEnable ? (
//                         <button
//                           onClick={() => changeToPending()}
//                           type="button"
//                           // onClick={createOrder}
//                           className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-yellow-700 bg-yellow-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
//                         >
//                           Change to Pending
//                         </button>
//                       ) : null}
//                     </div>
//                   ) : null}
//                 </div>
//               </div>

//               {subStatusArray?.length > 0 ? (
//                 <div className="sm:col-span-1">
//                   {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
//                     .config.isSaveSubStatusEnable ? (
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
//                         {resendCheckbox ?
//                           <th
//                             scope="col"
//                             className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
//                           >
//                             <input
//                               id=""
//                               type="checkbox"
//                               onClick={(e) => selectAllLabSample(e, getOrders)}
//                               value=""
//                               className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                             />
//                           </th> : null
//                         }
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
//                               {contest?.status == "sample transferred" ||
//                                 contest?.status == "sample collected" ||
//                                 contest?.status == "pending" ||
//                                 contest?.status == "cancelled" ||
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
//                                   className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                                   onChange={(e: any) => checkOne(e, contest)}
//                                   // disabled={selectedTests?.sampleId}
//                                   // defaultChecked={selectedTests?.sampleId}
//                                   checked={contest?.checked}
//                                   defaultChecked={contest?.checked}
//                                 />
//                               )}
//                             </td>
//                             {resendCheckbox ?
//                               <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                                 <input
//                                   id="default-checkbox"
//                                   type="checkbox"
//                                   checked={collectedIds.includes(contest.sampleCollectionItemId)}
//                                   onClick={(event) => ResendLabSamples(event, contest?.sampleCollectionItemId)}
//                                   value=""
//                                   className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
//                                 />
//                               </td> : null
//                             }

//                             <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (idx + 1)}
//                             </td>

//                             <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.testName}
//                             </td>
//                             <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.sampleType}
//                             </td>

//                             <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                               {contest?.department}
//                             </td>
//                             <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
//                               <span
//                                 className={
//                                   contest?.status === "sample collected"
//                                     ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
//                                     : contest?.status === "pending"
//                                       ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
//                                       : contest?.status === "sample transferred"
//                                         ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                                         : contest?.status === "cancelled"
//                                           ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
//                                           : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                                 }
//                               >
//                                 {contest?.status}
//                               </span>
//                             </td>
//                             {contest?.statusLog[contest?.statusLog.length - 1]
//                               .subStatus ? (
//                               <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                 {
//                                   contest?.statusLog[
//                                     contest?.statusLog?.length - 1
//                                   ].subStatus
//                                 }
//                               </td>
//                             ) : (
//                               <div>
//                                 {contest?.status == "pending" ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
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
//                                 {contest?.status == "cancelled" ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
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
//                                 {contest?.status == "sample collected" ? (
//                                   <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
//                                     Completed
//                                   </td>
//                                 ) : null}
//                                 {contest?.status == "sample transferred" ? (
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

//                             {/* <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
//                                 {contest?.sampleId !== null ? (
//                                   <div id='printbarcode' className="  h-16  scale-50 hover:scale-100 ">
//                                     <Barcode
//                                       options={"height:50px , width:10 "}
//                                       value={contest?.sampleId}
//                                     />
//                                   </div>
//                                 ) : (
//                                   "--"
//                                 )}
//                               </td> */}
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
//                                     disabled={contest?.status === "cancelled"}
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

//                             {contest?.isConsentRequired ? (
//                               contest?.consentDocumentUrl ? (
//                                 <td className="whitespace-nowrap text-left px-3 pl-16 py-4 text-sm text-gray-500">
//                                   <button>
//                                     <a
//                                       className="underline pt-2"
//                                       href={contest?.consentDocumentUrl}
//                                       target="_blank"
//                                     >
//                                       View consent form
//                                     </a>
//                                   </button>
//                                 </td>
//                               ) : (
//                                 <td
//                                   className="whitespace-nowrap text-left px-3 pl-16 py-4 text-sm text-gray-500"
//                                   onClick={() => consentForm(contest)}
//                                 >
//                                   <a
//                                     href="#"
//                                     className="text-left text-primary-600 hover:text-primary-900"
//                                   >
//                                     <svg
//                                       className="h-6 w-6"
//                                       xmlns="http://www.w3.org/2000/svg"
//                                       fill="currentColor"
//                                       viewBox="0 0 24 24"
//                                     >
//                                       <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
//                                     </svg>
//                                   </a>
//                                 </td>
//                               )
//                             ) : (
//                               <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//                                 N/A
//                               </td>
//                             )}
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
//               <div class="mb-32 ">
//                 {/* {console.log(contest, "contest")} */}
//                 <div id={contest?.sampleId} className="barcode-container">

//                   <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     {contest?.customerInfo?.fullName?.slice(0, 24)}
//                     &nbsp;&nbsp;
//                     {contest?.customerInfo?.gender === "Male" ? "M" : (contest?.customerInfo?.gender === "Female" ? "F" : "O")}/{calculateAgeByDOB(contest?.customerInfo?.dobInEpoch)}
//                   </div>
//                   <div className="barcode-wrapper">
//                     <Barcode
//                       height="60"
//                       width={narrowBarWidthInUnits}
//                       format="CODE128"
//                       fontSize="16"
//                       marginLeft="4"
//                       marginTop="4"
//                       textAlign="center"
//                       font="Bahnschrift"
//                       background="#fff"
//                       lineColor="#000"
//                       id={contest?.sampleId}
//                       value={contest?.sampleId}
//                       text={databyOrderId?.orderData?.visitDisplayId
//                         ?.concat("|")
//                         ?.concat(contest?.sampleId)}
//                     />
//                   </div>
//                   <div className="info-wrapper " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                       <strong>{`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}</strong>
//                     </div>
//                     <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                       {contest?.customerInfo?.appUserDisplayId} &nbsp;&nbsp;{contest?.dateTimeString}
//                     </div>
//                   </div>
//                 </div>
//               </div>
//             ) : null
//           )}
//       </div>
//     </>
//   );
// }
// export default TransferSamplesPage;


//@ts-noCheck
import axios from "axios";
import Handlebars from "handlebars";
import moment from "moment";
import { customAlphabet } from "nanoid";
import dynamic from "next/dynamic";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import Barcode from "react-barcode";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import blobService from "../../services/blob.service";
import ordersService from "../../services/orders.service";
import phleboservice from "../../services/phlebo.service";
import AlertMesseages from "../Billing/AlertMesseages";
import Loader from "../Billing/Loader";
import { dateNew } from "../Billing/ReUsableFunctions";
import OrderDetails from "./OrderDetails";
import PatientDetails from "./PatientsDetails";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import {ReactToPrint} from 'react-to-print';

// Lazy-load optional heavy modal block to reduce initial render cost.
const ConsentFormModel = dynamic(() => import("./ConsentFormModel"));

function TransferSamplesPage() {
  // Request ids protect async state from stale responses.
  const allTestsRequestIdRef = useRef(0);
  const orderByIdRequestIdRef = useRef(0);
  const [consentForms, setConsentForms] = useState(false);
  const [resendCheckbox, setResendCheckbox] = useState(false);
  const [consentSample, setConsentSample] = useState([]);
  const [selectedTests, setSelectedTests] = useState<any>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [getOrders, setGetOrders] = useState<any>([]);
  const [collectedIds, setCollectedIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 150;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const [patientConsentModal, setPatientConsentModal] = useState(false);
  const [blobUrl, setBlobUrl] = useState({});
  const [consentFormBloburl, setConsentFormBloburl] = useState("");
  const [printAllBarcodesArray, setPrintAllBarcodesArray] = useState([]);
  const [databyOrderId, setDataByOrderId] = useState({ orderData: null });
  const [hidePrintAll, setHidePrintAll] = useState(false);
  const [subStatusArray, setSubStatusArray] = useState([]);
  const [alertMessage, setAlertMessage] = useState("")
  const [open, setOpen] = useState(false)
  // const [allNotChecked,setAllNotChecked] = useState(false)
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  // Sync ONEHUB preference when Redux preferences change (no memoized callback).
  useEffect(() => {
    if (!userPreferences?.length) return;
    const preferneces = userPreferences.find(
      (AllScopes: any) =>
        AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );
    setOneHubUserPreferences(preferneces);
  }, [userPreferences]);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  let orderDisplayId = router?.query?.orderDisplayId;

  const printAll = async () => {
    const url = "http://localhost:5050/api/device/GetPrintXpml"
    let data = []


    printAllBarcodesArray?.map((print) => {
      if (print?.sampleId) {
        data.push({
          "PatientName": print?.customerInfo?.fullName?.slice(0, 24),
          "SampleNo": print?.sampleId,
          "VisitNo": databyOrderId?.orderData?.visitDisplayId,
          "BillNo": databyOrderId?.orderData?.orderBillId,
          "SampleType": print?.sampleType,
          "MrnNo": print?.customerInfo?.appUserDisplayId,
          "UHID": print?.customerInfo?.appUserDisplayId,
          "age": calculateAgeByDOB(print?.customerInfo?.dobInEpoch),
          "Gender": print?.customerInfo?.gender === "Male" ? "M" : (print?.customerInfo?.gender === "Female" ? "F" : "O")


          // {`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}
        })
      }



    })
    const res = await axios.post(url, data);
    setAlertMessage(res?.data);
    setOpen(true);
    // printArray();

    // const printContents = document.getElementById("printAllBarcodes").innerHTML;
    // // alert(JSON.stringify(printContents));
    // // const originalContents = document.body.innerHTML;
    // document.body.innerHTML = printContents;
    // window.print();
    // // document.body.innerHTML = originalContents;
    // location.reload();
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
  const ordersByOrderId = async (orderId, facilityId) => {
    const requestId = ++orderByIdRequestIdRef.current;
    const res = await ordersService.getOrderByOrderId(
      orderId,
      facilityId
      // authToken
    );
    if (requestId !== orderByIdRequestIdRef.current) return;
    setDataByOrderId({ ...databyOrderId, orderData: res?.data?.order });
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

    setGetOrders(labSampleCollection?.data?.sampleCollectionItems);
    setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
    ordersByOrderId(
      labSampleCollection?.data?.sampleCollectionItems?.[0]?.orderInfo?.orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );

    setLoading(false);
  };

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  // Page slice each render; list size is bounded by pagination so useMemo is unnecessary.
  const currentPostInPage = orderDataByFilter?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  // const filteredArr = currentPostInPage.reduce((acc, current) => {
  //   return acc.find(item => item.sampleId === current.sampleId);
  // })

  // Keep checkbox state immutable to avoid hidden mutation bugs.
  const checkAll = (e: any, allSamples: any) => {
    const isChecked = e.target.checked === true;
    const selectable = allSamples.filter(
      (items: any) =>
        items?.sampleId !== null &&
        !items?.isCombinedTest &&
        items?.status == "transferred"
    );
    const selectedIds = new Set(
      isChecked ? selectable.map((item: any) => item.fulfillmentId) : []
    );
    const updatedOrders = getOrders.map((item: any) => ({
      ...item,
      checked: selectedIds.has(item?.fulfillmentId),
    }));
    setGetOrders(updatedOrders);
    setOrderDataByFilter(updatedOrders);
    setSelectedTests(
      isChecked
        ? updatedOrders.filter((item: any) => selectedIds.has(item?.fulfillmentId))
        : []
    );
    setSelectAll(isChecked);
  };

  // Keep single-row toggle immutable and synchronized with selected tests.
  const checkOne = (e: any, sample: any) => {
    const isChecked = e.target.checked === true;
    const updatedOrders = getOrders.map((item: any) =>
      item?.fulfillmentId === sample?.fulfillmentId
        ? { ...item, checked: isChecked }
        : item
    );
    setGetOrders(updatedOrders);
    setOrderDataByFilter(updatedOrders);
    setSelectedTests((prev: any[]) => {
      if (isChecked) {
        if (prev.some((item: any) => item?.fulfillmentId === sample?.fulfillmentId)) return prev;
        const selectedItem = updatedOrders.find((item: any) => item?.fulfillmentId === sample?.fulfillmentId);
        return selectedItem ? [...prev, selectedItem] : prev;
      }
      return prev.filter((item: any) => item?.fulfillmentId !== sample?.fulfillmentId);
    });
    setSelectAll(isChecked ? selectAll : false);
  };
  const hidingPrintBarcodeButton = () => {
    let tests;

    if (currentPostInPage) {
      tests = currentPostInPage.filter(
        (items: any) => items?.status === "sample collected"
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
          items?.status === "sample transferred"
      );
      // tests.push(items);
      // tests.map((items: any) => (items.checked = true));
      if (testsTransf.length > 0) {
        setHidePrintAll(true);
      }
    }

    // setSelectedTests(testSamples);
  };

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
  const barcodeId = customAlphabet("0123456789", 12);
  const generateSampleId = async () => {
    try {
      const response = await ordersService.getUHIDfromSequenceNumber(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        "SAMPLE_TYPE", databyOrderId?.orderData?.customerInfo?.appUserDisplayId,
        databyOrderId?.orderData?.customerInfo?.fullName
      );

      const sequenceNo = response?.data?.sequenceNo;
      if (sequenceNo !== "null" && sequenceNo?.length > 0) {
        return sequenceNo;
      }
    } catch (err) {
    }
    return null;
  };

  const settingBarcodeId = async (sampleStatusType: string) => {
    const currentDate = new Date();
    const dateTimeString = moment(currentDate).format('DD/MM/YYYY h:mm');
    const objSampleType = process.env.NEXT_PUBLIC_GENERATEBARCODEBYSAMPLETYPE || false;

    // Helper function to generate sampleId if needed
    const generateSampleIdIfNeeded = async (selItems: any, barcodeExist: any[]) => {
      if (barcodeExist?.length > 0) {
        const existingSampleId = barcodeExist[0]?.sampleId;
        if (existingSampleId === null || existingSampleId === undefined) {
          selItems.sampleId = await generateSampleId();
        } else {
          selItems.sampleId = existingSampleId;
        }
      } else {
        selItems.sampleId = await generateSampleId();
      }
    };

    for (const selItems of selectedTests) {
      if (objSampleType) {
        const barcodeExist = selectedTests?.filter(
          (orderSample: any) =>
            orderSample?.sampleType === selItems?.sampleType &&
            orderSample?.sampleId !== null
        );

        if (barcodeExist?.length > 0) {
          if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
            if (selItems?.department === "Clinical Pathology") {
              const nanoId = barcodeId(6);
              selItems.sampleId = await generateSampleId();
            } else {
              const nanoId = barcodeId(7);
              selItems.sampleId = await generateSampleId();
            }
          } else {
            selItems.sampleId = barcodeExist[0]?.sampleId;
          }
        } else {
          if (selItems?.department === "Clinical Pathology") {
            const nanoId = barcodeId(6);
            selItems.sampleId = await generateSampleId();
          } else {
            const nanoId = barcodeId(7);
            selItems.sampleId = await generateSampleId();
          }
        }

      } else {
        const barcodeExist = selectedTests?.filter(
          (orderSample: any) =>
            orderSample?.department === selItems?.department &&
            orderSample?.sampleType === selItems?.sampleType &&
            orderSample?.sampleId !== null
        );

        if (barcodeExist?.length > 0) {
          if (barcodeExist[0]?.sampleId === null || barcodeExist[0]?.sampleId === undefined) {
            if (selItems?.department === "Clinical Pathology") {
              const nanoId = barcodeId(6);
              selItems.sampleId = await generateSampleId();
            } else {
              const nanoId = barcodeId(7);
              selItems.sampleId = await generateSampleId();
            }
          } else {
            selItems.sampleId = barcodeExist[0]?.sampleId;
          }
        } else {
          if (selItems?.department === "Clinical Pathology") {
            const nanoId = barcodeId(6);
            selItems.sampleId = await generateSampleId();
          } else {
            const nanoId = barcodeId(7);
            selItems.sampleId = await generateSampleId();
          }
        }
      }
    }

    setSelectedTests([...selectedTests]);

    const updatedPrintAllBarcodesArray = [...printAllBarcodesArray];
    orderDataByFilter?.forEach((item: any) => {
      const filter = updatedPrintAllBarcodesArray?.filter((e) => e.sampleId === item.sampleId);
      if (filter.length === 0) {
        updatedPrintAllBarcodesArray.push({ ...item, dateTimeString });
      }
    });

    setPrintAllBarcodesArray(updatedPrintAllBarcodesArray);
    setGetOrders([...selectedTests]);
    collectSamples(sampleStatusType);
    setHidePrintAll(true);
  };

  // const settingBarcodeId = () => {
  //   selectedTests?.map((selItems: any, idx: any) => {
  //     const barcodeExist = selectedTests?.filter(
  //       (orderSample: any) =>
  //         orderSample?.department === selItems?.department &&
  //         orderSample?.sampleType === selItems?.sampleType &&
  //         orderSample?.sampleId !== null
  //     );
  //     if (barcodeExist?.length > 0) {
  //       if (
  //         barcodeExist[0]?.sampleId === null ||
  //         barcodeExist[0]?.sampleId === undefined
  //       ) {
  //         if (selItems?.department === "Clinical Pathology") {
  //           const nanoId = barcodeId(6);
  //           selItems.sampleId = selItems?.facilityInfo?.facilityName
  //             ?.slice(0, 3)
  //             ?.concat(nanoId);
  //         } else {
  //           const nanoId = barcodeId(7);
  //           selItems.sampleId = selItems?.facilityInfo?.facilityName
  //             ?.slice(0, 3)
  //             ?.concat(nanoId);
  //         }
  //       } else {
  //         selItems.sampleId = barcodeExist[0]?.sampleId;
  //       }
  //       // selItems.sampleId=barcodeExist[0]?.sampleId;
  //       // for(let j=0;j<barcodeExist?.length;j++){

  //       // }
  //     } else {
  //       if (selItems?.department === "Clinical Pathology") {
  //         const nanoId = barcodeId(6);
  //         selItems.sampleId = selItems?.facilityInfo?.facilityName
  //           ?.slice(0, 3)
  //           ?.concat(nanoId);
  //       } else {
  //         const nanoId = barcodeId(7);
  //         selItems.sampleId = selItems?.facilityInfo?.facilityName
  //           ?.slice(0, 3)
  //           ?.concat(nanoId);
  //       }
  //     }
  //     setSelectedTests([...selectedTests]);

  //     orderDataByFilter?.map((item: any) => {
  //       const filter = printAllBarcodesArray?.filter(
  //         (e) => e.sampleId === item.sampleId
  //       );
  //       if (filter.length == 0) {
  //         printAllBarcodesArray.push(item);
  //       }
  //       // return printSamplesArray;
  //     });
  //     setPrintAllBarcodesArray(printAllBarcodesArray);
  //   });

  //   setGetOrders([...selectedTests]);

  //   collectSamples();
  //   setHidePrintAll(true);
  // };

  const collectSamples = async (sampleStatus) => {
    let body: any = [];
    selectedTests.map((contest: any) => {
      body.push({
        sampleCollectionItemId: contest?.sampleCollectionItemId,
        sampleId: contest?.sampleId,
      });
    });

    await phleboservice
      .collectSample(body, sampleStatus)
      .then((response: any) => { })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;

        // toast.error(message);
      });
    setSelectedTests([]);
    AllTestSamples();
  };

  const updateSamples = async (url) => {
    let body: any = [];

    // consentSample.map((contest: any) => {
    body = {
      consentDocumentUrl: url,
    };

    // });

    await phleboservice
      .update(body, consentSample?.sampleCollectionItemId)
      .then((response: any) => { })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;

        // toast.error(message);
      });
    AllTestSamples();
    AllTestSamples();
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
    const selectedOption = {
      sampleCollectionItemId: item?.sampleCollectionItemId,
      status: item?.status,
      subStatus: e.target.value,
    };

    const existingItemIndex = subStatusArray.findIndex(
      (option) =>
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
      setSubStatusArray([...subStatusArray, selectedOption]);
    }

    // body = {
    //   sampleCollectionItemId: item?.sampleCollectionItemId,
    //   status: item?.status,
    //   subStatus: e.target.value,
    // };

    // phleboservice
    //   .cancelSample(body, item?.sampleCollectionItemId)
    //   .then((response: any) => {})
    //   .catch((err) => {
    //     const message = `Error Updating status`;
    //     // toast.error(message);
    //   });

    setSelectedTests([]);
    // AllTestSamples();
    // AllTestSamples();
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

  const getAgeFromEpoch = (dob: any) => {
    // var currentDate = new Date(dob);
    var currentDate = new Date(dob * 1000);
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
      let age = `${yearAge > 0 ? yearAge : ""}`;
      return age;
    }
  };


  // Unify age calculation path to one utility function.
  const calculateAgeByDOB = (dobEpoch: number) => {
    if (dobEpoch == null || isNaN(dobEpoch)) return;
    return getAgeFromEpoch(dobEpoch);
  };

  const consentForm = (sampleInConsent: any) => {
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

  const consentTemplate = `
  <!DOCTYPE html>
  <html>
    <style>
      .body {
        width: 100%
      }
  
      .sub-headings {
        font-weight: bold;
      }
  
      .paragraph {
        padding-left: 16px;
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
        text-align: justify;
        
        }
  
      .parent {
        display: grid;
        grid-template-columns: 1fr 1fr;
        text-align: center;
        border-top: 2px solid gray;
        border-bottom: 2px solid gray;
      }
  
      .child1 {
        padding: 6px;
        text-align: center;
      }
  
      .child2 {
        padding: 6px;
        text-align: center;
      }
  
      #sig-canvas {
        border: 2px dotted #CCCCCC;
        border-radius: 10px;
        cursor: crosshair;
      }
  
      .display {
        display: none;
      }
  
      .submit-buttons {
        padding: 2%;
      }
  
      .sig-text {
        text-align: center;
        width: 100%;
      }
  
      .finalSignImg {
        margin: 0;
        height: 5px;
        scale: 25%;
      }
  
      .overlay {
        height: 0%;
        width: 100%;
        position: fixed;
        z-index: 1;
        top: 0;
        background-color: white;
        background-color: white;
        overflow-y: hidden;
      }
  
      .overlay-content {
        position: relative;
        top: 4%;
        width: 100%;
        text-align: center;
      }
  
      .overlay a {
        padding: 8px;
        text-decoration: none;
        font-size: 36px;
        color: black;
        display: block;
        transition: 0.3s;
      }
  
      .overlay a:hover,
      .overlay a:focus {
        color: black;
      }
  
      .closebtn {
        position: absolute;
        top: 8px;
        right: 8px;
        font-size: 25px !important;
      }
  
      @media screen and (max-height: 450px) {
        .overlay {
          overflow-y: auto;
        }
  
        .overlay a {
          font-size: 20px
        }
  
        .closebtn {
          font-size: 40px !important;
          top: 10px;
          right: 10px;
        }
      }
    </style>
    <body>
      <div id='myNav' class='overlay'>
        <div class='overlay-content'>
          <div class='grid-container'>
            <div class='grid-item2 '>
              <div class='container'>
                <div class='row sig-text' id='sig-text'>
                  <div>
                    <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
                    <div class='row'>
                      <div class='col-md-12'>
                        <canvas id='sig-canvas' width='1325' height='525'> Error </canvas>
                      </div>
                    </div>
                    <div class='row submit-buttons'>
                      <div class='col-md-12'>
                        <button class='btn btn-primary' style=' background-color: #90ee90	' id='sig-submitBtn' onclick='closeNav()'>Submit Signature</button>
                        <button class='btn btn-default' style=' background-color: #90ee90	' id='sig-clearBtn'>Clear Signature</button>
                      </div>
                    </div>
                    <br />
                    <div class='row display'>
                      <div class='col-md-12'>
                        <textarea id='sig-dataUrl' class='form-control' rows='5'>Signature Url!</textarea>
                      </div>
                    </div>
                    <br />
                    <span>
                      <div class='finalSignImg'>
                        <img id='sig-image' />
                      </div>
                    </span>
                  </div>
                </div>
              </div>
              </p>
              <br>
            </div>
          </div>
        </div>
      </div>
      <p style='font-size: 20px; text-align:center;  font-weight:bold;'>INFORMED CONSENT FOR {{testName}} TEST</p>
      <p style='font-size: 18px; text-align:center;  font-weight:bold;'>Department - {{departmentName}}</p>
      <div style='padding: 8px'></div>
      <div class='parent'>
        <div class='child1'> Patient Name :{{customerName}} </div>
        <div class='child2'> UHID :{{UHID}} </div>
        <div class='child1'> Gender :{{gender}} </div>
        <div class='child2'> DoB :{{DOB}} </div>
      </div>
      <div style='padding:20px'>
        <p style='font-size: 18px; text-align:center;  font-weight:bold;'>{{testName}} (Sample Type: {{sampleType}} )</p>
        <span class='sub-headings'> {{testDescription}} </span>
        <br>
        <p class=''>
          <span class='sub-headings'> If your test is positive you may be prescribed additional tests which may include tests to: </span>
          </br>
          <br> 1. confirm the result <br> 2. help your physician decide the best treatment for you <br>
        </p>
      </div>
      <div style='padding: 20px'>
        <span class='sub-headings'> “In case of clients sent by companies for Pre-employment/ Annual/ Pre-Insurance/Other - I agree that the results of my tests will be sent to the company directly” </span>
        <br>
        <p class=''> I have read this form and I agree to being tested for the diagnosis of above mentioned infections. <br>
          <br>
        </p>
      </div>
      <div style='padding: 0px 0px 0px 0px'>
        <div class='grid-container'>
          <div class='grid-item1'>
            <h4 for='Name'>Customer Name: <span> {{customerName}} </span>
            </h4>
            <br>
            <h4 for='date'>Date: <span> {{date}} </span>
            </h4>
            <br>
          </div>
          <div class='grid-item2 '>
            <div class='container'>
              <div class='row sig-text' id='sig-text'>
                <div class=''>
                  <h4>Customer Signature: <span></span>
                    <span>
                      <div class='finalSignImg'>
                        <img id='main-sig-image' />
                      </div>
                    </span>
                  </h4>
                  <!--//-----------------------SIGNATURE CAPTURE CODE(USE THIS IS NEEDED)------------------------>
                  <div class='row submit-buttons'>
                    <div class='col-md-12'>
                      <div class='btn btn-default' id='click-signBtn' style='font-size:20px; cursor:pointer;  color:#fff;' onclick='openNav()'><span style="background-color:SlateBlue; padding: 10px; "> Click here to capture signature</span></div>
                    </div>
                  </div>
                  <br />
                  <br />
                </div>
              </div>
            </div>
            </p>
            <br>
          </div>
        </div>
        <br>
        </p>
      </div>
      <script>
        (function() {
          window.requestAnimFrame = (function(callback) {
            return window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || window.oRequestAnimationFrame || window.msRequestAnimaitonFrame || function(callback) {
              window.setTimeout(callback, 1000 / 60);
            };
          })();
          var canvas = document.getElementById('sig-canvas');
          var ctx = canvas.getContext('2d');
          ctx.strokeStyle = '#222222';
          ctx.lineWidth = 4;
          var drawing = false;
          var mousePos = {
            x: 0,
            y: 0
          };
          var lastPos = mousePos;
          canvas.addEventListener('mousedown', function(e) {
            drawing = true;
            lastPos = getMousePos(canvas, e);
          }, false);
          canvas.addEventListener('mouseup', function(e) {
            drawing = false;
          }, false);
          canvas.addEventListener('mousemove', function(e) {
            mousePos = getMousePos(canvas, e);
          }, false);
          canvas.addEventListener('touchstart', function(e) {}, false);
          canvas.addEventListener('touchmove', function(e) {
            var touch = e.touches[0];
            var me = new MouseEvent('mousemove', {
              clientX: touch.clientX,
              clientY: touch.clientY
            });
            canvas.dispatchEvent(me);
          }, false);
          canvas.addEventListener('touchstart', function(e) {
            mousePos = getTouchPos(canvas, e);
            var touch = e.touches[0];
            var me = new MouseEvent('mousedown', {
              clientX: touch.clientX,
              clientY: touch.clientY
            });
            canvas.dispatchEvent(me);
          }, false);
          canvas.addEventListener('touchend', function(e) {
            var me = new MouseEvent('mouseup', {});
            canvas.dispatchEvent(me);
          }, false);
  
          function getMousePos(canvasDom, mouseEvent) {
            var rect = canvasDom.getBoundingClientRect();
            return {
              x: mouseEvent.clientX - rect.left,
              y: mouseEvent.clientY - rect.top
            }
          }
  
          function getTouchPos(canvasDom, touchEvent) {
            var rect = canvasDom.getBoundingClientRect();
            return {
              x: touchEvent.touches[0].clientX - rect.left,
              y: touchEvent.touches[0].clientY - rect.top
            }
          }
  
          function renderCanvas() {
            if (drawing) {
              ctx.moveTo(lastPos.x, lastPos.y);
              ctx.lineTo(mousePos.x, mousePos.y);
              ctx.stroke();
              lastPos = mousePos;
            }
          }
          document.body.addEventListener('touchstart', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          document.body.addEventListener('touchend', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          document.body.addEventListener('touchmove', function(e) {
            if (e.target == canvas) {
              e.preventDefault();
            }
          }, false);
          (function drawLoop() {
            requestAnimFrame(drawLoop);
            renderCanvas();
          })();
  
          function clearCanvas() {
            canvas.width = canvas.width;
          }
          var sigText = document.getElementById('sig-dataUrl');
          var sigImage = document.getElementById('sig-image');
          var mainSigImg = document.getElementById('main-sig-image');
          var clearBtn = document.getElementById('sig-clearBtn');
          var submitBtn = document.getElementById('sig-submitBtn');
          var clickBtn = document.getElementById('click-signBtn');
          const finalSignUrl = document.getElementById('sig-image');
          clearBtn.addEventListener('click', function(e) {
            clearCanvas();
            sigText.innerHTML = 'Data URL for your signature will go here!';
            sigImage.setAttribute('src', '');
            mainSigImg.setAttribute('src', '');
          }, false);
          submitBtn.addEventListener('click', function(e) {
            var dataUrl = canvas.toDataURL();
            sigText.innerHTML = dataUrl;
            finalSignUrl.setAttribute('src', dataUrl);
            sigImage.setAttribute('src', dataUrl);
            mainSigImg.setAttribute('src', dataUrl);
            document.getElementById('sig-canvas').style.display = 'none';
            submitBtn.style.display = 'none';
            clickBtn.style.display = 'none';
            clearBtn.style.display = 'none';
            bs64 = dataUrl;
            console.log(dataUrl, 'url of sign')
          }, false);
        })();
  
        function openNav() {
          document.getElementById('myNav').style.height = '100%';
        }
  
        function closeNav() {
          document.getElementById('myNav').style.height = '0%';
        }
      </script>
    </body>
  </html>
`;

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
    date: moment().format("Do MMM, YYYY"),
  };

  const template: any = Handlebars.compile(consentTemplate);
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
    // SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    setConsentForms(false);

    acceptConsent();
  };
  const CloseModel = (e: any) => {
    // SetConsentAcceptCheck(true);
    setPatientConsentModal(false);
    setConsentForms(false);
  };

  // // const printArray =()=>{
  // let printSamplesArray = [];

  // currentPostInPage.map((item: any) => {
  //   const filter = printSamplesArray.filter(
  //     (e) => e.sampleId === item.sampleId
  //   );
  //   if (filter.length == 0) printSamplesArray.push(item);
  //   // setPrintAllBarcodesArray(printSamplesArray);
  //   // return printSamplesArray;
  // });
  // // };

  // const sampleObj = orderDataByFilter?.filter(
  //   (items) =>
  //     !printAllBarcodesArray?.some((bar) => bar?.sampleId === items?.sampleId)
  // );
  // sampleObj?.map((samples) => {
  //   printAllBarcodesArray.push(samples);
  // });

  // Remove render-time side effects by syncing print array in an effect.
  useEffect(() => {
    if (!orderDataByFilter?.length) return;
    setPrintAllBarcodesArray((prev: any[]) => {
      const existing = new Set(prev.map((item: any) => item?.sampleId));
      const additions = orderDataByFilter.filter((item: any) => !existing.has(item?.sampleId));
      return additions.length ? [...prev, ...additions] : prev;
    });
  }, [orderDataByFilter]);

  // Refetch when route order or facility changes only (not on every render after removing useCallback).
  useEffect(() => {
    // templateFunc();    Uncomment when consent form comes from IAM
    AllTestSamples();

    // hidingPrintBarcodeButton();
    // hidingPrintBarcodeButtons();
    // ordersByOrderId();

    // getScopes?.length   Uncomment when consent form comes from IAM
  }, [orderDisplayId, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  // Depend on filter list + page index instead of sliced array identity (slice() creates a new array every render).
  useEffect(() => {
    hidingPrintBarcodeButton();
    hidingPrintBarcodeButtons();
  }, [orderDataByFilter, currentPage]);


  const ResendSamples = () => {
    setResendCheckbox(true);
  }

  const ResendLabSamples = (event, sampleId) => {
    if (event?.target?.checked) {
      setCollectedIds(prevIds => [...prevIds, sampleId]);
    } else {
      setCollectedIds(prevIds => prevIds.filter(id => id !== sampleId));
    }
  }

  const ReSendLabSamplesToITDOSE = async () => {
    setLoading(true)
    if (collectedIds?.length === 0) {
      setAlertMessage("Please select Test(s).");
      setOpen(true);
      setLoading(false);
      return;
    }
    for (let objcol of collectedIds) {
      if (getOrders?.filter((contest) => ((contest?.sampleId === null || contest?.sampleId === "") && contest?.sampleCollectionItemId === objcol))?.length > 0) {
        setAlertMessage("Kindly unselect the tests that are missing a sample Id");
        setOpen(true);
        setLoading(false);
        return;
      }
    }


    let updatedSamples: any = await phleboservice.resendSamplesByBillNo(collectedIds)
    const message = updatedSamples?.data?.message;
    if (message) {
      if (typeof message === 'string') {
        setAlertMessage(message);
      } else {
        setAlertMessage(JSON.stringify(message));
      }
      setOpen(true);
      setLoading(false);
    } else {
      setAlertMessage("No message returned from server.");
      setOpen(true);
    }
  }

  const selectAllLabSample = (e, getOrders) => {
    if (e?.target?.checked) {
      const allIds = getOrders?.map(contest => contest.sampleCollectionItemId);
      setCollectedIds(allIds);
    } else {
      setCollectedIds([]);
    }
  }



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

        <ConsentFormModel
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
        </ConsentFormModel>

        <div className="bg-surface">
          <div className="border-b border-gray-200 px-4 py-4  ">
            <div className="grid grid-cols-1 gap-x-8 gap-y-8 place-items-center sm:grid-cols-3">
              <div className="sm:col-span-1">
                <h1 className="text-lg  p-2  font-semibold text-gray-900">
                  Transferred Samples
                </h1>
              </div>
              {oneHubUserPreferences?.preferenceInfo?.resendLabSample?.isEnabled ?
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                  <button
                    className="bg-transparent text-sm hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-1 px-2 border border-primary-500 hover:border-transparent rounded mt-3"
                    onClick={ResendSamples}
                  >
                    Select Samples
                  </button>
                </div> : null
              }

              {resendCheckbox ?
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                  <button
                    className="bg-transparent text-sm hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-1 px-2 border border-primary-500 hover:border-transparent rounded mt-3"
                    onClick={ReSendLabSamplesToITDOSE}
                  >
                    Resend Sample
                  </button>
                </div> : null
              }

              <div class="flex items-center justify-right">
                <div
                  className="inline-flex  transition duration-150 ease-in-out hover:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] focus:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] active:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)]"
                  role="toolbar"
                >
                  {selectedTests?.length > 0 ? (
                    <div className="position:fixed; sm:col-span-1">
                      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
                        .config.isGenerateBarcodesEnable ? (
                        <button
                          onClick={() => settingBarcodeId(SAMPLE_COLLECTION_STATUS?.SAMPLE_GENERATED)}
                          type="button"
                          // onClick={createOrder}
                          className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                        >
                          Generate Barcode
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {/* {selectedTests.sampleId !== "null" ? (
                    <div className=" sm:col-span-1">
                  
                      {hidePrintAll ? (
                        oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.config.isPrintBarcodesEnable ?
                          <button
                            type="button"
                            // onClick={createOrder}
                            onClick={printAll}
                            className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                          >
                            Print Barcodes
                          </button>
                          : null
                      ) : null}

                 
                    </div>
                  ) : null} */}
                  {selectedTests.length > 0 ? (
                    <div className="sm:col-span-1">
                      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
                        .config.isCancelTestsEnable ? (
                        <button
                          onClick={() => cancelSamples()}
                          type="button"
                          // onClick={createOrder}
                          className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-red-700 bg-red-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Cancel Tests
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {selectedTests.length > 0 ? (
                    <div className="sm:col-span-1">
                      {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
                        .config.isChangeToPendingEnable ? (
                        <button
                          onClick={() => changeToPending()}
                          type="button"
                          // onClick={createOrder}
                          className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-yellow-700 bg-yellow-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                        >
                          Change to Pending
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>

              {subStatusArray?.length > 0 ? (
                <div className="sm:col-span-1">
                  {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage
                    .config.isSaveSubStatusEnable ? (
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
                        {resendCheckbox ?
                          <th
                            scope="col"
                            className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                          >
                            <input
                              id=""
                              type="checkbox"
                              onClick={(e) => selectAllLabSample(e, getOrders)}
                              value=""
                              className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            />
                          </th> : null
                        }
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
                              {contest?.status == "sample transferred" ||
                                contest?.status == "sample collected" ||
                                contest?.status == "pending" ||
                                contest?.status == "cancelled" ||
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
                                  className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                  onChange={(e: any) => checkOne(e, contest)}
                                  // disabled={selectedTests?.sampleId}
                                  // defaultChecked={selectedTests?.sampleId}
                                  checked={contest?.checked}
                                />
                              )}
                            </td>
                            {resendCheckbox ?
                              <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                                <input
                                  id="default-checkbox"
                                  type="checkbox"
                                  checked={collectedIds.includes(contest.sampleCollectionItemId)}
                                  onClick={(event) => ResendLabSamples(event, contest?.sampleCollectionItemId)}
                                  value=""
                                  className="w-4 h-4 text-green-600  border-gray-300 rounded focus:ring-green-500 dark:focus:ring-green-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                />
                              </td> : null
                            }

                            <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                            </td>

                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.testName}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.sampleType}
                            </td>

                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.department}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize">
                              <span
                                className={
                                  contest?.status === "sample collected"
                                    ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
                                    : contest?.status === "pending"
                                      ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                      : contest?.status === "sample transferred"
                                        ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                        : contest?.status === "cancelled"
                                          ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                          : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                }
                              >
                                {contest?.status}
                              </span>
                            </td>
                            {contest?.statusLog[contest?.statusLog.length - 1]
                              .subStatus ? (
                              <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                {
                                  contest?.statusLog[
                                    contest?.statusLog?.length - 1
                                  ].subStatus
                                }
                              </td>
                            ) : (
                              <div>
                                {contest?.status == "pending" ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    <div className="ml-1 mt-1">
                                      <select
                                        className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                        name="substatus"
                                        id="substatus"
                                        // Keep select controlled by explicit default placeholder.
                                        defaultValue="Select Substatus"
                                        onChange={(e) =>
                                          updatingSubStatus(e, contest)
                                        }
                                      >
                                        <option value="Select Substatus">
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
                                {contest?.status == "cancelled" ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    <div className="ml-1 mt-1">
                                      <select
                                        className="w-44 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                        name="substatus"
                                        id="substatus"
                                        // label="Type Product"
                                        // Keep select controlled by explicit default placeholder.
                                        defaultValue="Select Substatus"
                                        onChange={(e) =>
                                          updatingSubStatus(e, contest)
                                        }
                                      >
                                        <option value="Select Substatus">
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
                                {contest?.status == "sample collected" ? (
                                  <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                    Completed
                                  </td>
                                ) : null}
                                {contest?.status == "sample transferred" ? (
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

                            {/* <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId !== null ? (
                                  <div id='printbarcode' className="  h-16  scale-50 hover:scale-100 ">
                                    <Barcode
                                      options={"height:50px , width:10 "}
                                      value={contest?.sampleId}
                                    />
                                  </div>
                                ) : (
                                  "--"
                                )}
                              </td> */}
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
                                    disabled={contest?.status === "cancelled"}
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

                            {contest?.isConsentRequired ? (
                              contest?.consentDocumentUrl ? (
                                <td className="whitespace-nowrap text-left px-3 pl-16 py-4 text-sm text-gray-500">
                                  <button>
                                    <a
                                      className="underline pt-2"
                                      href={contest?.consentDocumentUrl}
                                      target="_blank"
                                    >
                                      View consent form
                                    </a>
                                  </button>
                                </td>
                              ) : (
                                <td
                                  className="whitespace-nowrap text-left px-3 pl-16 py-4 text-sm text-gray-500"
                                  onClick={() => consentForm(contest)}
                                >
                                  <a
                                    href="#"
                                    className="text-left text-primary-600 hover:text-primary-900"
                                  >
                                    <svg
                                      className="h-6 w-6"
                                      xmlns="http://www.w3.org/2000/svg"
                                      fill="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                    </svg>
                                  </a>
                                </td>
                              )
                            ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                N/A
                              </td>
                            )}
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
              <div class="mb-32 ">
                <div id={contest?.sampleId} className="barcode-container">

                  <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                    {contest?.customerInfo?.fullName?.slice(0, 24)}
                    &nbsp;&nbsp;
                    {contest?.customerInfo?.gender === "Male" ? "M" : (contest?.customerInfo?.gender === "Female" ? "F" : "O")}/{calculateAgeByDOB(contest?.customerInfo?.dobInEpoch)}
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
                      <strong>{`${contest?.sampleType} - ${contest?.department}`.slice(0, 30)}</strong>
                    </div>
                    <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                      {contest?.customerInfo?.appUserDisplayId} &nbsp;&nbsp;{contest?.dateTimeString}
                    </div>
                  </div>
                </div>
              </div>
            ) : null
          )}
      </div>
    </>
  );
}
export default TransferSamplesPage;
