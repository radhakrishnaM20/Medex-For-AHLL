// import { useEffect, useState } from "react";
// import { useAppSelector } from "../../redux/hooks";
// import Loader from "../Billing/Loader";
// import PaginationAndFilter from "../Billing/PaginationAndFilter";
// import phleboservice from "../../services/phlebo.service";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import Barcode from "react-barcode";
// import AlertModal from "./AlertModal";
// import { DatePicker, Button } from "antd";
// import "antd/dist/antd.css";
// import { filter } from "rxjs";
// import { PREFERENCE_TYPES } from "../../constants";
// import NotAuthorized from "../NotAuthorized/notAuthorized";
// import { toast } from "react-toastify";
// import 'moment-timezone';
// import AlertMesseages from "../Billing/AlertMesseages";
// import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";

// const { RangePicker } = DatePicker;
// const moment = require("moment");

// export const SampleTransfer = () => {
//   const loggedInUser: any = useAppSelector(
//     (state: any) => state.loggedInUserInfo
//   );
//   function classNames(...classes: any) {
//     return classes.filter(Boolean).join(" ");
//   }

//   const DEFAULT_DATE_RANGE: any = [
//     moment.tz("Asia/Kolkata").startOf('day'),
//     moment.tz("Asia/Kolkata").endOf('day')
//   ];

//   const [currentPage, setCurrentPage] = useState(1);
//   const postPerPage = 10;
//   const [samplesDataByFilter, setSamplesDataByFilter] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [sampleIdData, setSampleIdData] = useState("");
//   const [singleSample, setSingleSample] = useState<any>([]);
//   const [open, setOpen] = useState(false);
//   const [openCalendar, setOpenCalendar] = useState<boolean>(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [selectedDateRanges, setSelectedDateRanges] =
//     useState<any>(DEFAULT_DATE_RANGE);
//   const [dateFilters, setDateFilters] = useState<any>({
//     from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
//     to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
//   });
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

//   const labSampleCollection = async () => {
//     setLoading(true);
//     const labSampleCollection: any = await phleboservice.labSampleCollection();
//     setSamplesDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
//     setLoading(false);
//   };

//   const labSampleId = async () => {
//     if (sampleIdData.length != 0) {
//       if (sampleIdData.length > 8 || sampleIdData.length < 11) {
//         let unique = true;
//         singleSample.map((sample: any) => {
//           if (sample.sampleId === sampleIdData) {
//             unique = false;
//             return;
//           }
//         });
//         if (unique === true) {
//           const labSampleId: any = await phleboservice.labSampleId(
//             sampleIdData
//           );
//           labSampleId?.data?.sampleCollectionItems.map((samples: any) => {
//             if (samples?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED)
//               singleSample.push(samples);
//           });
//           setSingleSample([...singleSample]);
//         }
//       }
//     }

//     setSampleIdData("");
//   };

//   const transferSamples = async () => {
//     let sampleCollectionItemIds: any = [];
//     if (singleSample?.some((objSampls: any) => objSampls?.sampleId === null || objSampls?.sampleId === undefined || objSampls?.sampleId === "" || objSampls?.sampleId === "--" || objSampls?.sampleId === " ")) {
//       setAlertMessage('Please generate Sample Id');
//       setOpen(true);
//       return;
//     }
//     if (singleSample?.length > 500) {
//       singleSample?.forEach((contest: any) => {
//         if (sampleCollectionItemIds.length < 500) {
//           sampleCollectionItemIds.push(contest?.sampleCollectionItemId);
//         }
//       });
//     }
//     else {
//       singleSample?.map((contest: any) => {
//         sampleCollectionItemIds.push(contest?.sampleCollectionItemId);
//       });
//     }

//     if (singleSample.length > 0) {
//       await phleboservice
//         .transferSample({ sampleCollectionItemIds })
//         .then((response: any) => {
//           toast.success("Samples transferred successfully");
//           if (singleSample?.length > 500) {
//             setAlertMessage('system is allowing to trasnfer 500 only at a time .Please tranfer one more time for remaining ');
//             setOpen(true);
//             return;
//           }
//         })
//         .catch((err) => {
//           const message = `Error Updating fulfillment status`;
//           toast.error(message);
//         });


//       setSingleSample([]);
//     }
//   };

//   const onDateChange = (dates: any, dateStrings: any) => {
//     setSelectedDateRanges(dates);
//     // remove filter and close calendar if there were no dates selected
//     if (!dates) {
//       setOpenCalendar(false);
//       setDateFilters({});
//     }
//   };

//   const addDateFilter = async () => {
//     const dates = selectedDateRanges;
//     let dateFilters;
//     if (dates && dates.length === 2) {
//       dateFilters = {
//         from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
//         to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
//       };
//       // console.log(dateFilters, "dateFiltersdateFilters");
//       setDateFilters(dateFilters);
//     } else {
//       setDateFilters({});
//     }
//     setOpenCalendar(false);
//     let filter: any = {};
//     // console.log(dateFilters?.from, "dateFilters.from");
//     filter["from"] = dateFilters?.from;
//     filter["to"] = dateFilters?.to;
//     filter["status"] = SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED;
//     // console.log(dateFilters, "dateFiltersdateFilters");

//     const labSampleCollectionDate: any =
//       await phleboservice.labSampleCollection(filter);
//       // debugger;
//     setSingleSample(labSampleCollectionDate?.data?.sampleCollectionItems);

//   };

//   const onDaterangeCancel = () => {
//     setOpenCalendar(false);
//     // setting api last used date ranges in calendar UI accordingly
//     if (!dateFilters.from || !dateFilters.to) {
//       setSelectedDateRanges(null);
//     } else {
//       setSelectedDateRanges([
//         moment(dateFilters.from * 1000),
//         moment(dateFilters.to * 1000),
//       ]);
//     }
//   };

//   const datePicker = async () => {
//     let filter: any = {};
//     // console.log(dateFilters.from, "dateFilters.from");
//     filter["from"] = dateFilters.from;
//     filter["to"] = dateFilters.to;
//     filter["status"] = SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED;
//     const labSampleCollectionDate: any =
//       await phleboservice.labSampleCollection(filter);
//     setSingleSample(labSampleCollectionDate?.data?.sampleCollectionItems);
//   };

//   const clear = () => {
//     setSingleSample([]);
//     setCurrentPage(1);
//     setDateFilters({
//       from: DEFAULT_DATE_RANGE[0].unix(),
//       to: DEFAULT_DATE_RANGE[1].unix(),
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);
//   };

//   const clearFilter = () => {
//     // setSingleSample([]);

//     setCurrentPage(1);
//     setDateFilters({
//       from: DEFAULT_DATE_RANGE[0].unix(),
//       to: DEFAULT_DATE_RANGE[1].unix(),
//     });
//     setSelectedDateRanges(DEFAULT_DATE_RANGE);
//     location.reload();
//   };

//   const deleteItems = (e: any) => {
//     let newSampleData = singleSample?.filter(
//       (value: any) => value.sampleId !== e
//     );

//     setSingleSample(newSampleData);

//     // let samplesAfterDeleting = singleSample?.filter((item: any) => {
//     //   if (item.fulfillmentDisplayId === e) {
//     //     alert("yes");
//     //     return;
//     //   } else {
//     //     alert("no");
//     //   }
//     // });
//   };

//   useEffect(() => {
//     // labSampleCollection();
//     datePicker();
//   }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

//   const indexOfLastPost = currentPage * postPerPage;
//   const indexOfFirstPost = indexOfLastPost - postPerPage;
//   const currentPostInPage = samplesDataByFilter.slice(
//     indexOfFirstPost,
//     indexOfLastPost
//   );

//   return (
//     <div className="flex flex-col max-h-[41.5rem]  overflow-y-auto">
//       <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
//       {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer.isEnabled ? (
//         <div>
//           <div>
//             <div className="flex  justify-between p-2 m-2">
//               <div className="flex justify-start">
//                 {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer
//                   .config.isSampleTransferAddEnable ? (
//                   <div className="flex">
//                     <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
//                       Search By
//                       <input
//                         placeholder="Sample Id"
//                         value={sampleIdData}
//                         className="w-48 ml-3 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                         onChange={(e) => setSampleIdData(e.target.value)}
//                         onKeyPress={labSampleId}
//                         type="text"
//                       />
//                     </div>
//                     <div>
//                       <button
//                         onClick={labSampleId}
//                         onKeyDown={labSampleId}
//                         className="bg-transparent hover:bg-primary-500 text-primary-700 font-normal hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-1 ml-3"
//                       >
//                         Add
//                       </button>
//                     </div>
//                   </div>
//                 ) : null}
//               </div>

//               <div>
//                 {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer
//                   .config.isSampleTransferButtonEnable ? (
//                   <button
//                     type="button"
//                     onClick={() => transferSamples()}
//                     className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
//                   >
//                     Transfer Samples
//                   </button>
//                 ) : null}
//               </div>
//             </div>
//           </div>

//           <div className="flex flex-row bg-surface">
//             <div className="p-4 sm:mt-0 sm:col-span-1 sm:pr-5">
//               <label className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
//                 Filter By Date
//               </label>
//               <RangePicker
//                 className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
//                 ranges={{
//                   Today: [
//                     moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                   ],
//                   "Last Week": [
//                     moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
//                   ],
//                   "This Month": [
//                     moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
//                     moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
//                   ]
//                 }}
//                 disabledDate={(current) =>
//                   current.isAfter(moment())
//                 }
//                 open={openCalendar}
//                 onChange={onDateChange}
//                 onOpenChange={(value: boolean) => {
//                   value && setOpenCalendar(true);
//                 }}
//                 value={selectedDateRanges}
//                 renderExtraFooter={() => {
//                   return (
//                     <>
//                       <Button
//                         type="primary"
//                         size={"small"}
//                         className="float-right mt-2"
//                         onClick={addDateFilter}
//                       >
//                         Ok
//                       </Button>
//                       <Button
//                         type="default"
//                         size={"small"}
//                         className="float-right mt-2 mr-2"
//                         onClick={onDaterangeCancel}
//                       >
//                         Cancel
//                       </Button>
//                     </>
//                   );
//                 }}
//               />
//             </div>
//             <div className="px-4 sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
//               {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
//               <div className="px-2">
//                 <button
//                   onClick={clear}
//                   className="px-4 bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2  border border-primary-500 hover:border-transparent rounded mt-3"
//                 >
//                   Clear data
//                 </button>
//               </div>
//               <div className="px-2">
//                 <button
//                   onClick={clearFilter}
//                   className=" px-4 bg-transparent pl-2 hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2  border border-primary-500 hover:border-transparent rounded mt-3"
//                 >
//                   Reset Filters
//                 </button>
//               </div>
//             </div>

//             {/* <div>
//             <PaginationAndFilter
//                 getOrders={singleSample}
//                 orderDataByFilter={samplesDataByFilter}
//                 setOrderDataByFilter={setSamplesDataByFilter}
//                 currentPage={currentPage}
//                 setCurrentPage={setCurrentPage}
//                 postPerPage={postPerPage}
//                 />

//             </div> */}
//           </div>

//           <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
//             <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
//               <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
//                 <table className="min-w-full divide-y divide-gray-200">
//                   <thead className="bg-gray-50">
//                     <tr>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         S.No
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Sample Id
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         UHID
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Customer Name
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Mobile Number
//                       </th>

//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Test Name
//                       </th>
//                       <th
//                         scope="col"
//                         className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
//                       >
//                         Department
//                       </th>
//                       <th className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider">
//                         Collected At
//                       </th>
//                       <th className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   {loading ? (
//                     <tr>
//                       <td>
//                         <Loader />
//                       </td>
//                     </tr>
//                   ) : (
//                     <tbody className="bg-white divide-y divide-gray-200">
//                       {singleSample.length ? (
//                         singleSample?.map((contest: any, idx: any) => (
//                           <tr key={idx}>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {(currentPage - 1) * postPerPage + (idx + 1)}
//                             </td>

//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.sampleId}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.customerInfo?.appUserDisplayId}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.customerInfo?.fullName}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.customerInfo?.phone}
//                             </td>

//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.testName}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {contest?.department}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               {dateNew(contest?.collectedAt)}
//                             </td>
//                             <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
//                               <button
//                                 onClick={(e) => deleteItems(contest?.sampleId)}
//                                 style={{
//                                   pointerEvents: "initial",
//                                 }}
//                               >
//                                 <div className="space-x-3 space-y-3">
//                                   <div
//                                     className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
//                                     data-tip="similar samples will be removed  &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;"
//                                   >
//                                     <a href="#">
//                                       <svg
//                                         xmlns="http://www.w3.org/2000/svg"
//                                         className="h-6 w-6 fill-error"
//                                         viewBox="0 0 20 20"
//                                       >
//                                         <path
//                                           fillRule="evenodd"
//                                           d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
//                                           clipRule="evenodd"
//                                         />
//                                       </svg>
//                                     </a>
//                                   </div>
//                                 </div>
//                               </button>
//                             </td>
//                           </tr>
//                         ))
//                       ) : (
//                         <div className="items-center justify-between">
//                           <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
//                             No Samples to transfer
//                           </h2>
//                         </div>
//                       )}
//                     </tbody>
//                   )}
//                 </table>
//               </div>
//             </div>
//           </div>
//         </div>
//       ) : (
//         <NotAuthorized />
//       )}
//     </div>
//   );
// };



import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import phleboservice from "../../services/phlebo.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import Barcode from "react-barcode";
import { DatePicker, Button } from "antd";
import "antd/dist/antd.css";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../NotAuthorized/notAuthorized";
import { toast } from "react-toastify";
import 'moment-timezone';
import AlertMesseages from "../Billing/AlertMesseages";
import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";

const { RangePicker } = DatePicker;
const moment = require("moment");

export const SampleTransfer = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf("day"),
    moment.tz("Asia/Kolkata").endOf("day"),
  ];

  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 10;
  const [samplesDataByFilter, setSamplesDataByFilter] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sampleIdData, setSampleIdData] = useState("");
  const [singleSample, setSingleSample] = useState<any>([]);
  const [open, setOpen] = useState(false);
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences?.length > 0) {
      const preferences = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferences);
    }
  }, [userPreferences]);

  const fetchSamplesByFilter = async (filter: any) => {
    const labSampleCollectionDate: any =
      await phleboservice.labSampleCollection(filter);
    setSingleSample(labSampleCollectionDate?.data?.sampleCollectionItems);
  };

  const labSampleId = async () => {
    if (sampleIdData.length != 0) {
      if (sampleIdData.length > 8 || sampleIdData.length < 11) {
        let unique = true;
        singleSample.map((sample: any) => {
          if (sample.sampleId === sampleIdData) {
            unique = false;
            return;
          }
        });
        if (unique === true) {
          const labSampleId: any = await phleboservice.labSampleId(
            sampleIdData
          );
          labSampleId?.data?.sampleCollectionItems.map((samples: any) => {
            if (samples?.status === SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED)
              singleSample.push(samples);
          });
          setSingleSample([...singleSample]);
        }
      }
    }

    setSampleIdData("");
  };

  const transferSamples = async () => {
    let sampleCollectionItemIds: any = [];
    if (singleSample?.some((objSampls: any) => objSampls?.sampleId === null || objSampls?.sampleId === undefined || objSampls?.sampleId === "" || objSampls?.sampleId === "--" || objSampls?.sampleId === " ")) {
      setAlertMessage('Please generate Sample Id');
      setOpen(true);
      return;
    }
    if (singleSample?.length > 500) {
      singleSample?.forEach((contest: any) => {
        if (sampleCollectionItemIds.length < 500) {
          sampleCollectionItemIds.push(contest?.sampleCollectionItemId);
        }
      });
    }
    else {
      singleSample?.map((contest: any) => {
        sampleCollectionItemIds.push(contest?.sampleCollectionItemId);
      });
    }

    if (singleSample.length > 0) {
      await phleboservice
        .transferSample({ sampleCollectionItemIds })
        .then((response: any) => {
          toast.success("Samples transferred successfully");
          if (singleSample?.length > 500) {
            setAlertMessage('system is allowing to trasnfer 500 only at a time .Please tranfer one more time for remaining ');
            setOpen(true);
            return;
          }
        })
        .catch((err) => {
          const message = `Error Updating fulfillment status`;
          toast.error(message);
        });


      setSingleSample([]);
    }
  };

  const onDateChange = (dates: any, dateStrings: any) => {
    setSelectedDateRanges(dates);
    // remove filter and close calendar if there were no dates selected
    if (!dates) {
      setOpenCalendar(false);
      setDateFilters({});
    }
  };

  const addDateFilter = async () => {
    const dates = selectedDateRanges;
    let dateFilters;
    if (dates && dates.length === 2) {
      dateFilters = {
        from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
        to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
      };
      // console.log(dateFilters, "dateFiltersdateFilters");
      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
    let filter: any = {};
    // console.log(dateFilters?.from, "dateFilters.from");
    filter["from"] = dateFilters?.from;
    filter["to"] = dateFilters?.to;
    filter["status"] = SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED;
    // console.log(dateFilters, "dateFiltersdateFilters");

    await fetchSamplesByFilter(filter);

  };

  const onDaterangeCancel = () => {
    setOpenCalendar(false);
    // setting api last used date ranges in calendar UI accordingly
    if (!dateFilters.from || !dateFilters.to) {
      setSelectedDateRanges(null);
    } else {
      setSelectedDateRanges([
        moment(dateFilters.from * 1000),
        moment(dateFilters.to * 1000),
      ]);
    }
  };

  const datePicker = async () => {
    let filter: any = {};
    // console.log(dateFilters.from, "dateFilters.from");
    filter["from"] = dateFilters.from;
    filter["to"] = dateFilters.to;
    filter["status"] = SAMPLE_COLLECTION_STATUS?.SAMPLE_COLLECTED;
    await fetchSamplesByFilter(filter);
  };

  const clear = () => {
    setSingleSample([]);
    setCurrentPage(1);
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };

  const clearFilter = () => {
    // setSingleSample([]);

    setCurrentPage(1);
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
    location.reload();
  };

  const deleteItems = (e: any) => {
    let newSampleData = singleSample?.filter(
      (value: any) => value.sampleId !== e
    );

    setSingleSample(newSampleData);

    // let samplesAfterDeleting = singleSample?.filter((item: any) => {
    //   if (item.fulfillmentDisplayId === e) {
    //     alert("yes");
    //     return;
    //   } else {
    //     alert("no");
    //   }
    // });
  };

  useEffect(() => {
    // labSampleCollection();
    datePicker();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const rangePickerPresets: any = {
    Today: () =>
      [
        moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
      ] as [any, any],
    "Last Week": () =>
      [
        moment().subtract(6, "days").startOf("day").set({
          hour: 0,
          minute: 0,
          second: 0,
        }),
        moment().endOf("day").set({ hour: 23, minute: 59, second: 59 }),
      ] as [any, any],
    "This Month": () =>
      [
        moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
        moment().endOf("month").set({ hour: 23, minute: 59, second: 59 }),
      ] as [any, any],
  };

  return (
    <div className="flex flex-col max-h-[41.5rem]  overflow-y-auto">
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
      {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer.isEnabled ? (
        <div>
          <div>
            <div className="flex  justify-between p-2 m-2">
              <div className="flex justify-start">
                {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer
                  .config.isSampleTransferAddEnable ? (
                  <div className="flex">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
                      Search By
                      <input
                        placeholder="Sample Id"
                        value={sampleIdData}
                        className="w-48 ml-3 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                        onChange={(e) => setSampleIdData(e.target.value)}
                        onKeyPress={labSampleId}
                        type="text"
                      />
                    </div>
                    <div>
                      <button
                        onClick={labSampleId}
                        onKeyDown={labSampleId}
                        className="bg-transparent hover:bg-primary-500 text-primary-700 font-normal hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-1 ml-3"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                {oneHubUserPreferences?.preferenceInfo.phlebo.sampleTransfer
                  .config.isSampleTransferButtonEnable ? (
                  <button
                    type="button"
                    onClick={() => transferSamples()}
                    className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Transfer Samples
                  </button>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex flex-row bg-surface">
            <div className="p-4 sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
                Filter By Date
              </label>
              <RangePicker
                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                ranges={rangePickerPresets}
                disabledDate={(current) =>
                  current.isAfter(moment())
                }
                open={openCalendar}
                onChange={onDateChange}
                onOpenChange={(value: boolean) => {
                  value && setOpenCalendar(true);
                }}
                value={selectedDateRanges}
                renderExtraFooter={() => {
                  return (
                    <>
                      <Button
                        type="primary"
                        size={"small"}
                        className="float-right mt-2"
                        onClick={addDateFilter}
                      >
                        Ok
                      </Button>
                      <Button
                        type="default"
                        size={"small"}
                        className="float-right mt-2 mr-2"
                        onClick={onDaterangeCancel}
                      >
                        Cancel
                      </Button>
                    </>
                  );
                }}
              />
            </div>
            <div className="px-4 sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
              <div className="px-2">
                <button
                  onClick={clear}
                  className="px-4 bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2  border border-primary-500 hover:border-transparent rounded mt-3"
                >
                  Clear data
                </button>
              </div>
              <div className="px-2">
                <button
                  onClick={clearFilter}
                  className=" px-4 bg-transparent pl-2 hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2  border border-primary-500 hover:border-transparent rounded mt-3"
                >
                  Reset Filters
                </button>
              </div>
            </div>

            {/* <div>
            <PaginationAndFilter
                getOrders={singleSample}
                orderDataByFilter={samplesDataByFilter}
                setOrderDataByFilter={setSamplesDataByFilter}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                postPerPage={postPerPage}
                />

            </div> */}
          </div>

          <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        S.No
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sample Id
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        UHID
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Customer Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th>

                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Test Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Department
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider">
                        Collected At
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-large text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  {loading ? (
                    <tr>
                      <td>
                        <Loader />
                      </td>
                    </tr>
                  ) : (
                    <tbody className="bg-white divide-y divide-gray-200">
                      {singleSample.length ? (
                        singleSample?.map((contest: any, idx: any) => (
                          <tr key={idx}>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.sampleId}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.customerInfo?.appUserDisplayId}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.customerInfo?.fullName}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td>

                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.testName}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.department}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {dateNew(contest?.collectedAt)}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              <button
                                onClick={(e) => deleteItems(contest?.sampleId)}
                                style={{
                                  pointerEvents: "initial",
                                }}
                              >
                                <div className="space-x-3 space-y-3">
                                  <div
                                    className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                    data-tip="similar samples will be removed  &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;"
                                  >
                                    <a href="#">
                                      <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        className="h-6 w-6 fill-error"
                                        viewBox="0 0 20 20"
                                      >
                                        <path
                                          fillRule="evenodd"
                                          d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                          clipRule="evenodd"
                                        />
                                      </svg>
                                    </a>
                                  </div>
                                </div>
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <div className="items-center justify-between">
                          <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                            No Samples to transfer
                          </h2>
                        </div>
                      )}
                    </tbody>
                  )}
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <NotAuthorized />
      )}
    </div>
  );
};
