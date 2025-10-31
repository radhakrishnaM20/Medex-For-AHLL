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

import { useEffect, useReducer, useState } from "react";
import { Button, DatePicker, Input, message, TableProps, Tooltip } from "antd";
import moment from "moment";
import { SearchIcon, Trash, XIcon } from "lucide-react";

import { disableFutureDates, formatUnixToDDMMYYYY, getDirtyValues } from "../../utilities/commons";
import { SAMPLE_COLLECTION_STATUS } from "../../models/LabSampleCollectionStatus";
import DataTable from "../../common/DataTable/DataTableComponent";
import phleboservice from "../../services/phlebo.service";
import useDebounce from "../../hooks/useDebounce";

import "antd/dist/antd.css";

const filters = {
  dateRange: [moment().startOf("day"), moment().endOf("day")],
  status: SAMPLE_COLLECTION_STATUS.SAMPLE_COLLECTED,
};

const FilterModeForDataReducer = (state: any, action: any) => {
  switch (action.type) {
    case "dateRange":
      return { ...state, dateRange: action.value };
    default:
      return { ...state, ...filters };
  }
};

const { RangePicker } = DatePicker;

const SampleTransfer = (props: any) => {
  const { prefInfo } = props;
  // component variables
  const [filteredList, setFilteredList] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [datePanel, setDatePanel] = useState<boolean>(false);
  const [sampleId, setSampleId] = useState<any>(null);
  const [filterState, filterDispatch] = useReducer(FilterModeForDataReducer, filters);

  function removeSample(testId: string) {
    let filter: any = filteredList.filter((item: any) => item.sampleCollectionItemId !== testId);
    setFilteredList(filter);
  }

  const columns: TableProps<any>["columns"] = [
    {
      key: "key",
      title: "S.No",
      dataIndex: "key",
      render(value, record, index) {
        return <div className="w-8">{index + 1}</div>;
      },
    },
    {
      key: "sampleId",
      title: "Sample Id",
      dataIndex: "sampleId",
      render(value, record, index) {
        return <div className="w-36">{value}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "Customer UHID",
      dataIndex: "customerInfo",
      render(value, record, index) {
        return <div className="w-40">{value.appUserDisplayId}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "Customer Name",
      dataIndex: "customerInfo",
      render(value, record, index) {
        return <div className="w-40">{value.fullName}</div>;
      },
    },
    {
      key: "customerInfo",
      title: "Customer Mobile",
      dataIndex: "customerInfo",
      render(value, record, index) {
        return <div className="w-32">{value.phone}</div>;
      },
    },
    {
      key: "testName",
      title: "Test Name",
      dataIndex: "testName",
      render(value, record, index) {
        return <div className="w-40">{value}</div>;
      },
    },
    {
      key: "department",
      title: "Department",
      dataIndex: "department",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
    {
      key: "collectedAt",
      title: "Collected On",
      dataIndex: "collectedAt",
      render(value, record, index) {
        return <div className="w-24">{formatUnixToDDMMYYYY(value)}</div>;
      },
    },
    {
      key: "actions",
      title: "Actions",
      align: "center",
      fixed: "right",
      dataIndex: "actions",
      render(value, record, index) {
        return <div className="w-16"><Tooltip title="Remove Sample" placement="right"><Button onClick={() => removeSample(record.sampleCollectionItemId)} type="text" className="w-full flex items-center justify-center text-red-500" icon={<Trash size={20} />}></Button></Tooltip></div>;
      },
    },
  ];

  // side-effects
  useEffect(() => {
    debouncedFetchProducts({
      from: moment(filters.dateRange[0]).startOf("day").unix(),
      to: moment(filters.dateRange[1]).endOf("day").unix(),
      status: filters.status,
    });
  }, []);

  async function fetchProducts(payload: any): Promise<void> {
    const result: any = await phleboservice.labSampleCollection(payload);
    setLoading(false);
    setFilteredList([...(result?.data?.sampleCollectionItems || [])]);
  }

  const debouncedFetchProducts = useDebounce<any>(fetchProducts, 300);

  function searchFilter(): void {
    setLoading(true);
    const { dateRange, status } = filterState;
    let payload: any = {};
    if (getDirtyValues(filterState, filters)) {
      payload = {
        from: dateRange[0] ? moment(dateRange[0]).startOf("day").unix() : null,
        to: dateRange[1] ? moment(dateRange[1]).endOf("day").unix() : null,
        status: status,
      };
    } else {
      payload = {
        from: filters.dateRange[0]
          ? moment(filters.dateRange[0]).startOf("day").unix()
          : null,
        to: filters.dateRange[1]
          ? moment(filters.dateRange[1]).endOf("day").unix()
          : null,
        status: filters.status,
      };
    }
    setLoading(true);
    debouncedFetchProducts(payload);
  }

  function clearFilters(): void {
    setLoading(true);
    filterDispatch({});
    debouncedFetchProducts({
      from: filters.dateRange[0]
        ? moment(filters.dateRange[0]).startOf("day").unix()
        : null,
      to: filters.dateRange[1]
        ? moment(filters.dateRange[1]).endOf("day").unix()
        : null,
      status: SAMPLE_COLLECTION_STATUS.SAMPLE_COLLECTED,
    });
  }

  async function sendSamplesToITD() {
      try {
        const sampleCollectionItemIds: string[] = filteredList.map((item: any) => item.sampleCollectionItemId);
        const result: any = await phleboservice.transferSample({ sampleCollectionItemIds });
        if (result) {
          message.success(`Samples transferred successfully.`, 2);
        }
        searchFilter();
      } catch (error: any) {
        console.error(error);
        message.error(`Error while transferring samples.`, 2);
      }
  }

  function headerComponent() {
    return (
      <div className="flex md:flex-row sm:flex-col gap-2 flex-col md:justify-between md:items-center w-full">
        <div className="flex md:flex-row sm:flex-col flex-col items-center gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="rangePicker"
              className="text-xs font-semibold text-gray-900"
            >
              Filter by Collected Date
            </label>
            <RangePicker
              id="rangePicker"
              className="rounded-md hover:border-blue-500 w-68"
              disabledDate={disableFutureDates}
              ranges={{
                Today: [
                  moment()
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
                ],
                "Last Week": [
                  moment()
                    .subtract(6, "days")
                    .startOf("day")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("day")
                    .set({ hour: 23, minute: 59, second: 59 }),
                ],
                "This Month": [
                  moment()
                    .startOf("month")
                    .set({ hour: 0, minute: 0, second: 0 }),
                  moment()
                    .endOf("month")
                    .set({ hour: 23, minute: 59, second: 59 }),
                ],
              }}
              format={"DD/MM/YYYY"}
              placeholder={["Start Date", "End Date"]}
              open={datePanel}
              value={filterState.dateRange}
              onChange={(e: any) =>
                filterDispatch({ type: "dateRange", value: e })
              }
              onOpenChange={(e: any) => setDatePanel(true)}
              renderExtraFooter={() => {
                return (
                  <>
                    <Button
                      type="primary"
                      size={"small"}
                      className="float-right mt-2"
                      onClick={(e: any) => setDatePanel(false)}
                    >
                      Ok
                    </Button>
                    <Button
                      type="default"
                      size={"small"}
                      className="float-right mt-2 mr-2"
                      onClick={(e: any) => {
                        setDatePanel(false);
                      }}
                    >
                      Cancel
                    </Button>
                  </>
                );
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="search" className="text-xs font-normal">
              &nbsp;
            </label>
            <Tooltip title="Search" placement="top">
              <Button
                onClick={() => searchFilter()}
                id="search"
                loading={loading}
                className="flex justify-center items-center rounded-md"
                icon={<SearchIcon width={20} height={20} />}
              ></Button>
            </Tooltip>
          </div>
          {getDirtyValues(filters, filterState) && (
            <div className="flex flex-col gap-1">
              <label htmlFor="clear" className="text-xs font-normal">
                &nbsp;
              </label>
              <Tooltip title="Clear" placement="top">
                <Button
                  onClick={() => clearFilters()}
                  id="clear"
                  loading={loading}
                  className="flex justify-center items-center rounded-md"
                  icon={<XIcon width={20} height={20} />}
                ></Button>
              </Tooltip>
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="transferSample" className="text-xs font-normal">&nbsp;</label>
          <Button onClick={() => sendSamplesToITD()} disabled={!prefInfo?.sampleTransfer?.config?.isSampleTransferButtonEnable} id="transferSample" className="bg-green-500 text-white rounded-md font-semibold border-green-500">
            Transfer Samples
          </Button>
        </div>
      </div>
    );
  }

  async function findSample() {
    try {
      setLoading(true);
      if (sampleId.length >= 3) {
        let checkExists: any = filteredList.find((item: any) => item.sampleId === sampleId);
        if (checkExists) {
          message.error(`Sample Id already exists in the list.`, 2);
          return;
        } else {
          const result: any = await phleboservice.labSampleId(sampleId);
          let itemsList: any = [...result?.data?.sampleCollectionItems].filter((item: any) => item.status === SAMPLE_COLLECTION_STATUS.SAMPLE_COLLECTED);
          if (itemsList.length === 0) {
            message.error(`No Samples found with given Sample Id.`, 2);
          } else {
            setFilteredList((prev: any) => ([ ...prev, ...itemsList ]));
            setSampleId(null);
            message.success(`Samples added successfully.`, 2);
          }
        }
      } else {
        message.error(`Min 3 Characters required.`, 2);
        return;
      }
    } catch (error: any) {
      console.error(error);
      message.error(`Error while adding samples.`, 2);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="p-2 flex items-center gap-4">
        <div className="flex flex-col gap-1">
          <label className="font-normal text-md" htmlFor="sampleId">
            Sample Id
          </label>
          <Input
            id="sampleId"
            allowClear
            value={sampleId}
            placeholder="Enter Sample Id"
            onChange={(e: any) => setSampleId(e.target.value)}
            maxLength={32}
            className="w-60 rounded-md"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-normal text-md" htmlFor="addBtn">
            &nbsp;
          </label>
          <Button
            id="addBtn"
            disabled={!sampleId || !prefInfo?.sampleTransfer?.config?.isSampleTransferAddEnable}
            loading={loading}
            onClick={() => findSample()}
            className="rounded-md text-white font-semibold bg-cyan-600 border-cyan-600"
          >
            Add
          </Button>
        </div>
      </div>
      <DataTable
        title={headerComponent}
        className="border-1 m-2"
        rowKey={"sampleCollectionItemId"}
        columns={columns}
        dataSource={filteredList}
        loading={loading}
        emptyText="No Samples Found"
        scrollY={560}
      />
    </>
  );
};

export default SampleTransfer;
