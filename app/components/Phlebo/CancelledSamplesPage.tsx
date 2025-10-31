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
// // import { dobInEpochToAge } from "../../utilities/commons";
// import PatientConsentFormModal from "../Registration/PatientConsentFormModal";
// import { dobInEpochToAge ,calculateAge} from "../../utilities/commons";
// // import { dateNew } from "../Billing/ReUsableFunctions";
// // import {ReactToPrint} from 'react-to-print';

// function CancelledSamplesPage() {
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
//   // const [allNotChecked,setAllNotChecked] = useState(false)
//   const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
//   const userPreferences: any = useAppSelector(
//     (state: any) => state.preferences
//   );
//   const [logo, setLogo] = useState<any>();

//   const [consentAcceptCheck, SetConsentAcceptCheck] = useState(false);
//   const [submitButtonHide, setSubmitButtonHide] = useState(false);
//   const [isConsentGiven, setIsConsentGiven] = useState(false);
//   const [selectedRowIndex, setSelectedRowIndex] = useState(-1);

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

//   const printAll = () => {
//     // printArray();

//     const printContents = document.getElementById("printAllBarcodes").innerHTML;
//     // alert(JSON.stringify(printContents));
//     // const originalContents = document.body.innerHTML;
//     document.body.innerHTML = printContents;
//     window.print();
//     // document.body.innerHTML = originalContents;
//     location.reload();
//   };

//   const printOne = (sampleId) => {
//     const printContents = document.getElementById(sampleId).innerHTML;
//     const originalContents = document.body.innerHTML;
//     document.body.innerHTML = printContents;
//     window.print();
//     document.body.innerHTML = originalContents;
//     location.reload();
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
//           !items?.cancellationCount === 3 &&
//           !items?.isCombinedTest &&
//           items?.status == "cancelled"
//       );
//       testSamples.map((items: any) => (items.checked = true));
//       setSelectedTests(testSamples);
//     } else {
//       checked = false;
//       // const check = allSamples.map((items: any) => items.checked = false)
//       let testSamples;
//       testSamples = allSamples.filter(
//         (items: any) => items?.sampleId === null || items?.sampleId !== null
//       );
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
//   const barcodeId = customAlphabet("0123456789ABCDEGHIJKLMNOQRSTUVWYZ", 12);

//   const settingBarcodeId = () => {
//     selectedTests?.map((selItems: any, idx: any) => {
//       const barcodeExist = selectedTests?.filter(
//         (orderSample: any) =>
//           orderSample?.department === selItems?.department &&
//           orderSample?.sampleType === selItems?.sampleType &&
//           orderSample?.sampleId !== null
//       );
//       if (barcodeExist?.length > 0) {
//         if (
//           barcodeExist[0]?.sampleId === null ||
//           barcodeExist[0]?.sampleId === undefined
//         ) {
//           if (selItems?.department === "Clinical Pathology") {
//             const nanoId = barcodeId(6);
//             selItems.sampleId = selItems?.facilityInfo?.facilityName
//               ?.slice(0, 3)
//               ?.concat(nanoId);
//           } else {
//             const nanoId = barcodeId(7);
//             selItems.sampleId = selItems?.facilityInfo?.facilityName
//               ?.slice(0, 3)
//               ?.concat(nanoId);
//           }
//         } else {
//           selItems.sampleId = barcodeExist[0]?.sampleId;
//         }
//         // selItems.sampleId=barcodeExist[0]?.sampleId;
//         // for(let j=0;j<barcodeExist?.length;j++){

//         // }
//       } else {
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
//       }
//       setSelectedTests([...selectedTests]);

//       orderDataByFilter?.map((item: any) => {
//         const filter = printAllBarcodesArray?.filter(
//           (e) => e.sampleId === item.sampleId
//         );
//         if (filter.length == 0) {
//           printAllBarcodesArray.push(item);
//         }
//         // return printSamplesArray;
//       });
//       setPrintAllBarcodesArray(printAllBarcodesArray);
//     });

//     setGetOrders([...selectedTests]);

//     collectSamples();
//     setHidePrintAll(true);
//   };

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

//   const collectSamples = async () => {
//     let body: any = [];
//     selectedTests.map((contest: any) => {
//       body.push({
//         sampleCollectionItemId: contest?.sampleCollectionItemId,
//         sampleId: contest?.sampleId,
//       });
//     });

//     await phleboservice
//       .collectSample(body)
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

//   const consentTemplate = `<!DOCTYPE html>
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
//             <td style="padding: 10px; width: 50%; font-size: 15px; text-align: left;">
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
//                 <div style="padding: 8px;">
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

//           <script>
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
//     SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
//     acceptConsent();
//   };

//   const closing = (e: any) => {
//     SetConsentAcceptCheck(true);
//     setPatientConsentModal(false);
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

//   const getAgeFromEpoch = (dob: any) => {
//     var currentDate = new Date(dob);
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

//   const narrowBarWidth = 0.205; // Adjust to your specific requirement, e.g., 0.165, 0.50, etc.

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
//                   margin-bottom: 5px; /* Adjust as per your requirement */
//                   font-size: 13px;
//                   font-weight: 600;
//               }

//                 `}
//       </style>
//       <div className="w-full px-4 sm:px-8 lg:px-8">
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
//             <div className="grid grid-cols-1 gap-x-8 gap-y-8 place-items-center sm:grid-cols-3">
//               <div className="sm:col-span-1">
//                 <h1 className="text-lg  p-2  font-semibold text-gray-900">
//                   Cancelled Samples
//                 </h1>
//               </div>

//               <div class="flex items-center justify-right">
//                 <div
//                   className="inline-flex  transition duration-150 ease-in-out hover:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] focus:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)] active:shadow-[0_8px_9px_-4px_rgba(59,113,202,0.3),0_4px_18px_0_rgba(59,113,202,0.2)]"
//                   role="toolbar"
//                 >
//                   {/* {selectedTests.length > 0 ? (
//                     <div className="position:fixed; sm:col-span-1">
//                       {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.config.isGenerateBarcodesEnable ?
//                         <button
//                           onClick={() => settingBarcodeId()}
//                           type="button"
//                           // onClick={createOrder}
//                           className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                         >
//                           Generate Barcode
//                         </button>
//                         : null}
//                     </div>
//                   ) : null} */}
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
//                   {/* {selectedTests.length > 0 ? (
//                     <div className="sm:col-span-1">
//                       {oneHubUserPreferences?.preferenceInfo.phlebo.phleboPage.config.isCancelTestsEnable ?
//                         <button
//                           onClick={() => cancelSamples()}
//                           type="button"
//                           // onClick={createOrder}
//                           className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-red-700 bg-red-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
//                         >
//                           Cancel Tests
//                         </button>
//                         : null}
//                     </div>
//                   ) : null} */}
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
//                                 !contest?.canRestartLabItem ||
//                                 contest?.cancellationCount === 3 ? (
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
//                                       printOne(contest?.sampleId)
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

//                             {/* {contest?.isConsentRequired ? ( */}

//                             <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">

//                               {
//                                 contest?.status === "cancelled" ?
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
// <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
//   N/A
// </td>
// )
// }*/}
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
//               <div>
//                  <div id={contest?.sampleId} className="barcode-container">

//                 <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     {contest?.customerInfo?.fullName}
//                     &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
//                     {contest?.customerInfo?.gender === "Male" ? "M" : (contest?.customerInfo?.gender === "Female" ? "F" : "O")}/{calculateAge(contest?.customerInfo?.appUserInfo?.ageDay,contest?.customerInfo?.appUserInfo?.ageMonth,contest?.customerInfo?.appUserInfo?.ageYear)}
//                   </div>
//                 <div className="barcode-wrapper">
//                   <Barcode
//                     height="80"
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
//                     {contest?.sampleType} - {contest?.department}
//                   </div>
//                   <div className="info-row " style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
//                     {contest?.customerInfo?.appUserDisplayId} &nbsp;&nbsp;{contest?.dateTimeString}
//                   </div>
//                 </div>
//               </div>
//               </div>
//             ) : null
//           )}
//       </div>
//     </>
//   );
// }
// export default CancelledSamplesPage;

import { useCallback, useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";
import {
  Breadcrumb,
  Button,
  Card,
  Descriptions,
  message,
  Select,
  TableProps,
  Tooltip,
} from "antd";
import { DownloadIcon, FlaskConical, FormInputIcon, Home } from "lucide-react";
import Link from "next/link";

import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";
import DataTable from "../../common/DataTable/DataTableComponent";
import phleboservice from "../../services/phlebo.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { formatUnixToDDMMYYYYWithTime } from "../../utilities/commons";
import ConsentForm from "./ConsentForm";
import { CheckOutlined } from "@ant-design/icons";
import blobService from "../../services/blob.service";
import configService from "../../config";

const CancelledSamplesPage = (props: any) => {
  const { prefInfo, consentInfo, logoInfo } = props;
  const blobUrl: any = configService.blob().url;
  const router: NextRouter = useRouter();
  const [billInfo, setBillInfo] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [samplesList, setSamplesList] = useState<any[]>([]);
  const [viewConsentForm, setViewConsentForm] = useState<any>({
    open: false,
    item: null,
  });
  const [selectedList, setSelectedList] = useState<any[]>([]);
  const [pendingSubChanges, setPendingSubChanges] = useState<
    Record<string, string>
  >({});
  const [subStatusList, setSubStatusList] = useState<any[]>([
    {
      key: "1",
      label: "Customer Consented",
      value: "Customer Consented",
    },
    {
      key: "2",
      label: "Machine / Equipment Down",
      value: "Machine / Equipment Down",
    },
  ]);

  async function handleSave(val: any, type: string) {
    try {
      setLoading(true);
      if (type === "Sample Type") {
      } else {
        let subVal: any = pendingSubChanges[val];
        let itemInfo: any = samplesList.find(
          (item: any) => item.sampleCollectionItemId === val
        );
        let payload: any = {
          status: itemInfo.status,
          subStatus: subVal,
        };
        const response: any = await phleboservice.cancelSample(payload, val);
        if (response.data.message === "sample collection item status updated") {
          setPendingSubChanges({});
          message.success(`Sub-Status updated successfully`, 2);
          let orderDisplayId: any = router.query.orderDisplayId;
          await getSamplesInfo(orderDisplayId);
        } else {
          message.error(`Something went wrong. Try again.`, 2);
        }
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while updating ${type}. Try again.`, 2);
    } finally {
      setLoading(false);
    }
  }

  const columns: TableProps<any>["columns"] = [
    {
      dataIndex: "key",
      title: "S. No",
      key: "key",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-12">{index + 1}</div>;
      },
    },
    {
      key: "isHome",
      title: "Home Collection",
      dataIndex: "is Home",
      align: "center",
      fixed: "left",
      render(value, record, index) {
        return (
          <div className="w-28">
            <Tooltip placement="right" title="Home Collection">
              {record?.collectSampleFromHome === true ? (
                <div className="flex items-center justify-center cursor-pointer">
                  <Home size={20} color="#0081A0" />
                  <FlaskConical size={20} color="#E67E22" />
                </div>
              ) : (
                "--"
              )}
            </Tooltip>
          </div>
        );
      },
    },
    {
      dataIndex: "sampleId",
      title: "Sample Id",
      key: "sampleId",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-36">{value || "--"}</div>;
      },
    },
    {
      dataIndex: "testName",
      title: "Test Name",
      key: "testName",
      fixed: "left",
      render(value, record, index) {
        return <div className="w-48">{value}</div>;
      },
    },
    {
      dataIndex: "sampleType",
      title: "Sample Type",
      key: "sampleType",
      render(value, record, index) {
        return <div className="w-40 flex items-center gap-2">{value}</div>;
      },
    },
    {
      dataIndex: "department",
      title: "Department",
      key: "department",
      render(value, record, index) {
        return <div>{value}</div>;
      },
    },
    {
      dataIndex: "status",
      title: "Status",
      key: "status",
      render(value, record, index) {
        return (
          <div className="w-max">
            <StatusBadge status={value} />
          </div>
        );
      },
    },
    {
      dataIndex: "statusLog",
      title: "Sub-Status",
      key: "statusLog",
      render(value, record, index) {
        const activeStatus = [...value].reverse()[0]?.subStatus || null;

        if (activeStatus) {
          return <div className="w-60">{activeStatus}</div>;
        }

        return (
          <div className="w-60 flex items-center gap-2">
            <Select
              options={subStatusList}
              value={
                pendingSubChanges[record.sampleCollectionItemId] ?? activeStatus
              }
              placeholder="Select Sub-Status"
              className="w-52"
              onChange={(val: any) =>
                setPendingSubChanges((prev: any) => ({
                  ...prev,
                  [record.sampleCollectionItemId]: val,
                }))
              }
            />
            {pendingSubChanges[record.sampleCollectionItemId] && (
              <Button
                icon={<CheckOutlined />}
                size="small"
                className="bg-cyan-600 text-white border-cyan-600"
                title="Update"
                onClick={() =>
                  handleSave(record.sampleCollectionItemId, "Sub-Status")
                }
              />
            )}
          </div>
        );
      },
    },
    {
      dataIndex: "print",
      title: "Print",
      key: "print",
      fixed: "right",
      align: "center",
      render(value, record, index) {
        return <div className="w-24">N/A</div>;
      },
    },
    {
      dataIndex: "consentForm",
      title: "Consent Form",
      key: "consentForm",
      fixed: "right",
      align: "center",
      render(value, record, index) {
        if (
          record?.isConsentRequired ||
          record?.employerInfo?.employerId !== undefined
        ) {
          if (record?.consentDocumentUrl) {
            return (
              <div className="w-24">
                <Tooltip title="Download Form">
                  <Button
                    type="text"
                    onClick={() =>
                      printPdfFromBlobUrl(record?.consentDocumentUrl)
                    }
                    className="w-full flex items-center justify-center text-blue-500"
                    icon={<DownloadIcon size={20} />}
                  ></Button>
                </Tooltip>
              </div>
            );
          }

          return (
            <div className="w-24">
              <Tooltip title="Open Consent Form">
                <Button
                  onClick={() =>
                    setViewConsentForm({ open: true, item: record })
                  }
                  className="w-full text-blue-500 flex items-center justify-center"
                  type="text"
                  icon={<FormInputIcon />}
                ></Button>
              </Tooltip>
            </div>
          );
        }
        return <div className="w-24">{"N/A"}</div>;
      },
    },
  ];

  console.log(prefInfo);
  // side-effects
  useEffect(() => {
    if (router.query.orderDisplayId) {
      let orderDisplayId: any = router.query.orderDisplayId;
      getSamplesInfo(orderDisplayId);
    }
  }, [router.query]);

  async function getSamplesInfo(orderDisplayId: string) {
    try {
      setLoading(true);
      const labSampleCollection: any = await phleboservice.labSampleCollection({
        orderDisplayId: orderDisplayId,
      });
      const labList: any =
        labSampleCollection.data.sampleCollectionItems.filter(
          (item: any) => item.status === SAMPLE_COLLECTION_STATUS.CANCELLED
        );
      setSamplesList(labList);
      setBillInfo(labList[0]);
    } catch (error: any) {
      console.error("Error in fetching samples info: ", error);
      message.error(
        error?.message || "Failed to fetch samples info. Please try again.",
        2
      );
    } finally {
      setLoading(false);
    }
  }

  const rowSelection = {
    onChange: (selectedRowKeys: React.Key[]) => {
      setSelectedList(selectedRowKeys);
    },
    getCheckboxProps: (record: any) => ({
      disabled: record.name === "Disabled User", // Column configuration not to be checked
      name: record.name,
    }),
  };

  async function revertToPending() {
    try {
      for (const item of selectedList) {
        let body: any = {
          status: "pending",
          sampleId: "",
        };
        await phleboservice.cancelSample(body, item);
      }
      message.success(`Samples reverted to pending status.`, 2);
      await getSamplesInfo(billInfo?.orderInfo?.orderDisplayId);
    } catch (error: any) {
        console.error(error);
        message.error(`Something went wrong. Try again.`, 2);
    }
  }

  async function printPdfFromBlobUrl(url: string) {
    const blobName = url.split(`${blobUrl}/blob/`);
    const result: any = await blobService.getShortLivedUrl(blobName[1]);
    window.open(result.url, "_blank");
  }

  const handleBtnDisbaled = useCallback(() => {
    if (selectedList.length === 0 || !prefInfo?.resendLabSample.isEnabled) {
      return true;
    }
    if (selectedList.length > 0) {
      let checkGenList: any = samplesList.filter((item: any) => selectedList.includes(item.sampleCollectionItemId));
      let checkFail: any = checkGenList.some((item: any) => !item.canRestartLabItem || item.cancellationCount === 3);
      if (!checkFail) {
        let checkForm = checkGenList.some((item: any) => item.consentDocumentUrl);
        if (!checkForm) {
          return false;
        }
        return true;
      }
      return checkFail;
    }
    return true;
  }, [selectedList]);

  function renderHeader() {
    return (
      <div className="w-full flex gap-4 items-center justify-end">
        <Button
          onClick={() => revertToPending()}
          disabled={handleBtnDisbaled()}
          className="rounded-md bg-yellow-500 border-yellow-500 text-white font-semibold"
        >
          Revert to Pending
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="p-2 bg-blue-50 shadow-md flex justify-between items-center sticky top-0 z-10">
        <Breadcrumb>
          <Breadcrumb.Item key={"home"}>
            <Link href={"/home"}>Home</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item key={"phlebo"}>
            <Link href={"/phlebo/phleboDashboard"}>Phlebotomy</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>Cancelled Lab Samples</Breadcrumb.Item>
        </Breadcrumb>
        <div className="flex flex-col gap-1">
          <label htmlFor="visitId" className="text-sm font-normal">
            Visit Id
          </label>
          <div id="visitId" className="text-blue-500 font-semibold italic">
            {billInfo?.orderInfo?.visitDisplayId
              ? billInfo?.orderInfo?.visitDisplayId
              : "--"}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="billId" className="text-sm font-normal">
            Bill No.
          </label>
          <div id="billId" className="text-blue-500 font-semibold italic">
            {billInfo?.orderInfo?.orderBillId
              ? billInfo?.orderInfo?.orderBillId
              : "--"}
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="billDate" className="text-sm font-normal">
            Bill Date
          </label>
          <div id="billDate" className="text-md font-semibold">
            {billInfo?.orderInfo?.orderClosedAt
              ? formatUnixToDDMMYYYYWithTime(billInfo?.orderInfo?.orderClosedAt)
              : "--"}
          </div>
        </div>
      </div>
      <Card
        className="mt-1 mx-1 rounded-md border-0"
        bodyStyle={{ padding: "8px" }}
        loading={loading}
      >
        <Descriptions bordered>
          <Descriptions.Item label="Customer Name">
            {billInfo?.customerInfo?.fullName}
          </Descriptions.Item>
          <Descriptions.Item label="Gender">
            {billInfo?.customerInfo?.gender}
          </Descriptions.Item>
          <Descriptions.Item label="Mobile">
            {billInfo?.customerInfo?.phone}
          </Descriptions.Item>
          <Descriptions.Item label="Email">
            {billInfo?.customerInfo?.email}
          </Descriptions.Item>
          <Descriptions.Item label="Address">
            {billInfo?.customerInfo?.appUserInfo?.temporaryAddress?.address ||
              "--"}
          </Descriptions.Item>
        </Descriptions>
        <DataTable
          id="labSample"
          rowSelection={{
            type: "checkbox",
            ...rowSelection,
          }}
          className="mt-2"
          title={renderHeader}
          rowKey={"sampleCollectionItemId"}
          emptyText="No Tests Found."
          loading={loading}
          columns={columns}
          dataSource={samplesList}
          scrollY={500}
          footer={null}
        />
      </Card>
      <ConsentForm
        open={viewConsentForm}
        setOpen={setViewConsentForm}
        title={"Lab Sample Cancellation Consent Form"}
        logoInfo={logoInfo}
        patientInfo={billInfo}
        getSamplesInfo={getSamplesInfo}
      />
    </>
  );
};

export default CancelledSamplesPage;
