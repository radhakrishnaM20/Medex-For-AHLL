// import React, { useEffect, useState, useRef } from "react";
// import { useForm, Controller } from "react-hook-form";
// import AlertMesseages from "../Billing/AlertMesseages";
// import Loader from "../Billing/Loader";

// import { useRouter } from "next/router";
// import { dateNew } from "../Billing/ReUsableFunctions";
// import {
//   MedexOrderStatus,
//   medexOrderStatusDisplayName,
//   MedexOrderType,
//   medexOrderTypeDisplayName,
// } from "../../models/MedexOrder";
// import ordersService from "../../services/orders.service";
// import PharmacyOrdersService from "../../services/pharmacyOrders.service";
// import { Button, Input, Statistic, TableProps, Tooltip } from "antd";
// import DataTable from "../../common/DataTable/DataTableComponent";
// import { formatDateIST } from "../../utilities/commons";
// import StatusBadge from "../../common/Status/StatusBadge";

// function RegenerateBill() {
//   const instructionData = React.createRef();
//   const {
//     handleSubmit,
//     control,
//     getValues,
//     reset,
//     formState: { errors },
//   } = useForm();

//   let billStatus: any;
//   const router = useRouter();
//   if (router?.route == "/billing/openBill") {
//     billStatus = MedexOrderStatus.OPEN;
//   }

//   const [loading, setLoading] = useState(false);
//   const [alertMessage, setAlertMessage] = useState("");
//   const [open, setOpen] = useState(false);
//   const [selectedFilterElement, setSelectedFilterElement] = useState("");

//   let [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
//   const [tableEnabled, setTableEnabled] = useState(false);
//   const [getOrderIdFromFilteredOrder, setOrderIdFromFilteredOrder] =
//     useState<any>();
//   const [newInvoicePrintURL, setNewInvoicePrintURL] = useState<any>();
//   const [printNewInvoiceButton, setPrintNewInvoiceButton] = useState(false);
//   const pharmacyOrdersService = new PharmacyOrdersService();

//   const filterByOrderBillId = async (e: any) => {
//     setSelectedFilterElement(e.target.value);
//   };

//   const onSubmitButtonClick = async () => {
//     setLoading(true);
//     let orderBillId: any = await ordersService.getOrderByOrderBillId(
//       selectedFilterElement
//     );
//     debugger;
//     if (orderBillId?.data?.order === null) {
//       let result: any = await pharmacyOrdersService.getOrders({
//         search: selectedFilterElement,
//       });
//       orderBillId = result.list[0];
//     } else {
//       orderBillId = orderBillId?.data?.order;
//     }
//     // console.log(orderBillId?.data?.order, orderBillId?.data?.order?.invoiceBlobUrl, "orderBillId")
//     setFilterOrderBillId([orderBillId]);
//     setOrderIdFromFilteredOrder(() => orderBillId?.orderId);
//     if (orderBillId?.status === MedexOrderStatus?.CANCELLED) {
//       setLoading(false);
//       setAlertMessage("Order already Cancelled");
//       setOpen(true);
//       setTableEnabled(false);
//     } else if (
//       orderBillId?.status === MedexOrderStatus?.CLOSED ||
//       orderBillId?.status === "success"
//     ) {
//       setLoading(false);
//       setTableEnabled(true);
//     } else {
//       setLoading(false);
//       setAlertMessage("Order not  yet closed Please close Order");
//       setOpen(true);
//       setTableEnabled(false);
//     }
//   };

//   const onGenerateNewInvoiceButton = async () => {
//     console.log(filterOrderBillId);
//     if (filterOrderBillId[0].customerInfo.medexUID === "") {
//       setAlertMessage("Invoice Details not Updated");
//       setOpen(true);
//     } else {
//       setLoading(true);
//       let updatedInvoiceData: any =
//         await ordersService.regenerateInvoiceByOrderId(
//           getOrderIdFromFilteredOrder
//         );
//       // console.log(updatedInvoiceData?.data?.data?.orderData, [updatedInvoiceData?.data?.data], "updatedInvoiceData1111")
//       setTableEnabled(true);
//       if (updatedInvoiceData?.data?.data?.message === "ok") {
//         setFilterOrderBillId([updatedInvoiceData?.data?.data?.orderData]);
//         setNewInvoicePrintURL(
//           () => updatedInvoiceData?.data?.data?.orderData?.invoiceBlobUrl
//         );

//         setPrintNewInvoiceButton(true);
//         setLoading(false);
//         setAlertMessage("New Invoice Details Updated");
//         setOpen(true);
//       } else {
//         setLoading(false);
//         setPrintNewInvoiceButton(false);
//       }
//     }
//   };

//   const handleNewInvoicePrintDownload = () => {
//     if (newInvoicePrintURL) {
//       const printWindow: any = window.open(newInvoicePrintURL, "_blank");
//       printWindow.onload = function () {
//         printWindow.print();

//         printWindow.onafterprint = function () {
//           printWindow.close();
//         };
//       };
//     } else {
//       setAlertMessage("Invoice details URL not found...!");
//       setOpen(true);
//     }
//   };

//   const columns: TableProps<any>["columns"] = [
//     {
//       title: "S.No",
//       dataIndex: "key",
//       key: "key",
//       width: 80,
//       render: (value: any, record: any, index: number) => (
//         <div className="w-max">{index + 1}</div>
//       ),
//       fixed: "left",
//     },
//     {
//       title: "Visit Id",
//       dataIndex: "visitDisplayId",
//       key: "visitDisplayId",
//       render: (value: any, record: any, index: number) => {
//         if (value) {
//           return <div className="w-32">{value}</div>;
//         }
//         return <div className="w-32">--</div>;
//       },
//       fixed: "left",
//     },
//     {
//       title: "Bill No",
//       dataIndex: "orderBillId",
//       key: "orderBillId",
//       render: (value: any, record: any, index: number) => {
//         if (value) {
//           return <div className="w-32">{value}</div>;
//         }
//         return <div className="w-32">--</div>;
//       },
//       fixed: "left",
//     },
//     {
//       title: "Bill Date",
//       dataIndex: "closedInfo",
//       key: "closedInfo",
//       render: (value: any, record: any, index: number) => (
//         <div className="w-40">{formatDateIST(value?.closedAt)}</div>
//       ),
//     },
//     {
//       title: "UHID",
//       dataIndex: "customerInfo",
//       key: "customerInfo",
//       width: 180,
//       render: (value: any, record: any, index: number) => {
//         return <div className="w-max">{value?.appUserDisplayId}</div>;
//       },
//     },
//     {
//       title: "Customer Name",
//       dataIndex: "customerInfo",
//       key: "customerInfo",
//       render: (value: any, record: any, index: number) => {
//         return <div className="w-32">{value?.fullName}</div>;
//       },
//     },
//     {
//       title: "Mobile No",
//       dataIndex: "customerInfo",
//       key: "customerInfo",
//       render: (value: any, record: any, index: number) => {
//         return <div className="w-28">{value?.phone}</div>;
//       },
//     },
//     {
//       title: "Amount",
//       dataIndex: "totalAfterDiscount",
//       key: "totalAfterDiscount",
//       render: (value: any, record: any, index: number) => (
//         <div className="w-24">
//           <Statistic
//             prefix={"₹"}
//             valueStyle={{ fontSize: "14px" }}
//             value={value || 0}
//             precision={2}
//           />
//         </div>
//       ),
//     },
//     {
//       title: "Order Type",
//       dataIndex: "orderType",
//       key: "orderType",
//       width: 150,
//       render: (value: any, record: any, index: number) => (
//         <div className="max-w-20">
//           <StatusBadge status={value} />
//         </div>
//       ),
//     },
//     {
//       title: "Sponsor Name",
//       dataIndex: "employerInfo",
//       key: "employerInfo",
//       render: (value: any, record: any, index: number) => (
//         <div className="w-32">{value?.employerName || "--"}</div>
//       ),
//     },
//     {
//       title: "Status",
//       dataIndex: "status",
//       key: "status",
//       render: (value: any, record: any, index: number) => (
//         <div className="w-32">
//           <StatusBadge status={value} />
//         </div>
//       ),
//       fixed: "right",
//     },
//     {
//       title: "Actions",
//       dataIndex: "orderId",
//       key: "orderId",
//       render: (value: any, record: any, index: number) => {
//         return (
//           <div className="flex flex-col gap-2 w-max">
//             <Button
//               className="flex justify-center items-center rounded-md text-green-500 bg-green-50 border-1 border-green-500"
//               // onClick={() => showTrackApprovalsSlider()}
//             >
//               Generate Invoice
//             </Button>
//             <Button
//               className="flex justify-center items-center rounded-md text-blue-500 bg-blue-50 border-1 border-blue-500"
//               // onClick={() => showTrackApprovalsSlider()}
//             >
//               Print Invoice
//             </Button>
//           </div>
//         );
//       },
//       fixed: "right",
//     },
//   ];

//   return (
//     // <div className="-mt-16 h-screen">
//     //     <div className="flex flex-wrap -mx-3 mb-6">

//     //         <div className="w-full px-3 p-5">
//     //             <br />
//     //             <h1 className=" p-4 text-xl bg-surface mt-5 mb-5 text-center font-md text-mt-50">
//     //                 Regenerate Bill Dashboard
//     //             </h1>
//     //             <div className="md:flex md:items-center mb-6 mt-5">
//     //                 <div className="md:w-1/3">
//     //                     <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
//     //                         Search Regenerate Bill No.
//     //                     </label>
//     //                 </div>
//     //                 <input
//     //                     placeholder="Search Bill No."
//     //                     value={selectedFilterElement ? selectedFilterElement : ''}
//     //                     className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//     //                     onChange={(e) => filterByOrderBillId(e)}
//     //                     type="text"
//     //                 />
//     //                 {
//     //                     selectedFilterElement ?
//     //                         <button
//     //                             onClick={onSubmitButtonClick}
//     //                             className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//     //                         >
//     //                             Get Record
//     //                         </button> : null
//     //                 }

//     //             </div>

//     //             <>

//     //                 {tableEnabled && selectedFilterElement ?
//     //                     <div className="flex justify-end m-3">
//     //                         <button
//     //                             onClick={onGenerateNewInvoiceButton}
//     //                             className="flex-end px-2 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
//     //                         >
//     //                             Generate Invoice
//     //                         </button>
//     //                         {
//     //                             printNewInvoiceButton ?
//     //                                 <button
//     //                                     onClick={handleNewInvoicePrintDownload}
//     //                                     className="flex-end mx-2 px-2 py-2 border border-transparent text-sm font-medium rounded-md text-orange-800 bg-orange-200 hover:bg-orange-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-700"
//     //                                 >
//     //                                     Print Invoice
//     //                                 </button> : null
//     //                         }

//     //                     </div> : null
//     //                 }

//     //                 <hr></hr>
//     //                 {loading ? <Loader /> :
//     //                     <>
//     //                         {
//     //                             tableEnabled && selectedFilterElement ?
//     //                                 <div>
//     //                                     <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//     //                                         <div className="py-2 align-middle sm:px-6 lg:px-8">
//     //                                             <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//     //                                                 <table className="w-full p-2 m-1 divide-gray-200">

//     //                                                     <thead className="w-full bg-gray-100">
//     //                                                         <tr className="">
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 S.No
//     //                                                             </th>

//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Visit Id
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Bill No
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 BILL DATE
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 UHID
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Customer Name
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Mobile NO
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Amount
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Order Type
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Sponsor Name
//     //                                                             </th>
//     //                                                             <th
//     //                                                                 scope="col"
//     //                                                                 className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
//     //                                                             >
//     //                                                                 Status
//     //                                                             </th>
//     //                                                         </tr>
//     //                                                     </thead>
//     //                                                     <tbody className="bg-onPrimary divide-y divide-gray-200">
//     //                                                         {tableEnabled && selectedFilterElement
//     //                                                             ? filterOrderBillId?.map((contest: any, idx: any) => (
//     //                                                                 <tr key={idx}>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//     //                                                                         {idx + 1}
//     //                                                                     </td>
//     //                                                                     {/* {console.log(contest, "contestfromthebilldashboard")} */}
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.visitDisplayId ? contest?.visitDisplayId : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.orderBillId ? contest?.orderBillId : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.openInfo?.openedAt
//     //                                                                             ? dateNew(contest?.openInfo?.openedAt)
//     //                                                                             : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.customerInfo?.appUserDisplayId ? contest?.customerInfo?.appUserDisplayId : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.customerInfo?.fullName || contest?.customerInfo?.appUserInfo?.fullName ? contest?.customerInfo?.fullName || contest?.customerInfo?.appUserInfo?.fullName : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//     //                                                                         {contest?.customerInfo?.phone || contest?.customerInfo?.appUserInfo?.mobileNumber ? contest?.customerInfo?.phone|| contest?.customerInfo?.appUserInfo?.mobileNumber : "--"}
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//     //                                                                         {isFloat(contest?.totalAfterDiscount)
//     //                                                                             ? Number(contest?.totalAfterDiscount).toFixed(2)
//     //                                                                             : contest?.totalAmount + '.00'
//     //                                                                         }
//     //                                                                     </td>
//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//     //                                                                         {contest?.orderType === "corporate_agreement"
//     //                                                                             ? "Corporate Agreement"
//     //                                                                             : contest?.orderType}
//     //                                                                     </td>

//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//     //                                                                         {
//     //                                                                             contest?.employerInfo?.employerName ? contest?.employerInfo?.employerName : "--"

//     //                                                                         }
//     //                                                                     </td>

//     //                                                                     <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
//     //                                                                         <span
//     //                                                                             className={
//     //                                                                                 contest?.status === MedexOrderStatus.CLOSED || contest?.status === "success"
//     //                                                                                     ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//     //                                                                                     : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//     //                                                                             }
//     //                                                                         >
//     //                                                                             {medexOrderStatusDisplayName(contest?.status ? contest?.status : contest?.[0]?.status)}
//     //                                                                         </span>
//     //                                                                     </td>
//     //                                                                 </tr>
//     //                                                             ))
//     //                                                             : null}
//     //                                                     </tbody>
//     //                                                 </table>
//     //                                             </div>
//     //                                         </div>
//     //                                     </div>
//     //                                 </div>
//     //                                 : <div className="mt-5 text-center">
//     //                                     <h1>No Record Found</h1>
//     //                                 </div>}
//     //                     </>
//     //                 }
//     //             </>

//     //         </div>

//     //     </div>
//     //     <AlertMesseages
//     //         open={open}
//     //         setOpen={setOpen}
//     //         message={alertMessage}
//     //     />
//     // </div>
//     <>
//       <div className="m-2 shadow-md rounded-md p-2 flex flex-col gap-4">
//         <div className="flex gap-2 items-center justify-center w-full">
//           <div className="flex flex-col gap-1">
//             <label className="text-md font-semibold" htmlFor="input">
//               Order Bill Id
//             </label>
//             <Input
//               id="input"
//               value={selectedFilterElement}
//               onChange={(e: any) => filterByOrderBillId(e)}
//               placeholder="Enter Order Bill Id"
//               className="w-60 rounded-md"
//             />
//           </div>
//           <div className="flex flex-col gap-1">
//             <label className="text-md font-semibold" htmlFor="button">
//               &nbsp;
//             </label>
//             <Button
//               onClick={() => onSubmitButtonClick()}
//               id="button"
//               className="rounded-md bg-[#fdba31] border-[#fdba31] text-white font-semibold w-max"
//             >
//               Get Record
//             </Button>
//           </div>
//         </div>
//         <DataTable
//           columns={columns}
//           dataSource={filterOrderBillId}
//           loading={loading}
//           rowKey={"orderId"}
//           scrollY={500}
//           emptyText="No Orders Found."
//         />
//       </div>
//     </>
//   );
// }

// export default RegenerateBill;

// function isFloat(num: number) {
//   return typeof num === "number" && !Number.isInteger(num);
// }

import { useState } from "react";
import { Button, Input, message, Statistic, TableProps } from "antd";

import PharmacyOrdersService from "../../services/pharmacyOrders.service";
import DataTable from "../../common/DataTable/DataTableComponent";
import { MedexOrderStatus } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import StatusBadge from "../../common/Status/StatusBadge";
import { formatDateIST } from "../../utilities/commons";

import "antd/dist/antd.css";
import blobService from "../../services/blob.service";

const RegenerateBill = () => {
  const [loading, setLoading] = useState<boolean>(false);
  const [input, setInput] = useState<any>(null);
  const [tableList, setTableList] = useState<any[]>([]);
  const pharmacyOrdersService = new PharmacyOrdersService();

  const columns: TableProps<any>["columns"] = [
    {
      title: "S.No",
      dataIndex: "key",
      key: "key",
      width: 80,
      render: (value: any, record: any, index: number) => (
        <div className="w-max">{index + 1}</div>
      ),
      fixed: "left",
    },
    {
      title: "Visit Id",
      dataIndex: "visitDisplayId",
      key: "visitDisplayId",
      render: (value: any, record: any, index: number) => {
        if (value) {
          return <div className="w-32">{value}</div>;
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Bill No",
      dataIndex: "orderBillId",
      key: "orderBillId",
      render: (value: any, record: any, index: number) => {
        if (value) {
          return <div className="w-32">{value}</div>;
        }
        return <div className="w-32">--</div>;
      },
      fixed: "left",
    },
    {
      title: "Bill Date",
      dataIndex: "closedInfo",
      key: "closedInfo",
      render: (value: any, record: any, index: number) => (
        <div className="w-40">{formatDateIST(value?.closedAt)}</div>
      ),
    },
    {
      title: "UHID",
      dataIndex: "customerInfo",
      key: "customerInfo",
      width: 180,
      render: (value: any, record: any, index: number) => {
        return <div className="w-max">{value?.appUserDisplayId}</div>;
      },
    },
    {
      title: "Customer Name",
      dataIndex: "customerInfo",
      key: "customerInfo",
      render: (value: any, record: any, index: number) => {
        return <div className="w-32">{value?.fullName}</div>;
      },
    },
    {
      title: "Mobile No",
      dataIndex: "customerInfo",
      key: "customerInfo",
      render: (value: any, record: any, index: number) => {
        return <div className="w-28">{value?.phone}</div>;
      },
    },
    {
      title: "Amount",
      dataIndex: "totalAfterDiscount",
      key: "totalAfterDiscount",
      render: (value: any, record: any, index: number) => (
        <div className="w-24">
          <Statistic
            prefix={"₹"}
            valueStyle={{ fontSize: "14px" }}
            value={value || 0}
            precision={2}
          />
        </div>
      ),
    },
    {
      title: "Order Type",
      dataIndex: "orderType",
      key: "orderType",
      width: 150,
      render: (value: any, record: any, index: number) => (
        <div className="max-w-20">
          <StatusBadge status={value} />
        </div>
      ),
    },
    {
      title: "Sponsor Name",
      dataIndex: "employerInfo",
      key: "employerInfo",
      render: (value: any, record: any, index: number) => (
        <div className="w-32">{value?.employerName || "--"}</div>
      ),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (value: any, record: any, index: number) => (
        <div className="w-32">
          <StatusBadge status={value} />
        </div>
      ),
      fixed: "right",
    },
    {
      title: "Actions",
      dataIndex: "orderId",
      key: "orderId",
      render: (value: any, record: any, index: number) => {
        async function printInvoice() {
          if (record?.invoiceBlobUrl) {
            const blobName = record?.invoiceBlobUrl.split("/blob/blob/");
          const result: any = await blobService.getShortLivedUrl(blobName[1]);
          window.open(result.url, "_blank");
          } else {
            message.error("No Invoice Found.", 2);
          }
        }

        async function generateInvoice() {
          if (tableList[0].customerInfo.medexUID === "") {
            message.error(`Invoice Details not Updated.`, 2);
          } else {
            setLoading(true);
            let updatedInvoiceData: any =
              await ordersService.regenerateInvoiceByOrderId(record.orderId);
            if (updatedInvoiceData?.data?.data?.message === "ok") {
              setTableList([updatedInvoiceData?.data?.data?.orderData]);
              setLoading(false);
              message.success("New Invoice details updated.", 2);
            } else {
              setLoading(false);
              message.error(`Something went wrong. Try again.`, 2);
            }
          }
        }

        return (
          <div className="flex flex-col gap-2 w-max">
            <Button
              className="flex justify-center items-center rounded-md text-green-500 bg-green-50 border-1 border-green-500"
              onClick={() => generateInvoice()}
            >
              Generate Invoice
            </Button>
            <Button
              className="flex justify-center items-center rounded-md text-blue-500 bg-blue-50 border-1 border-blue-500"
              onClick={() => printInvoice()}
            >
              Print Invoice
            </Button>
          </div>
        );
      },
      fixed: "right",
    },
  ];

  async function onSubmitButtonClick() {
    if (input && input.trim().length > 0) {
      setLoading(true);
      let result: any = await ordersService.getOrderByOrderBillId(input);

      if (result?.data?.order === null) {
        let pharmRes: any = await pharmacyOrdersService.getOrders({
          search: input,
        });
        result = pharmRes.list[0];
      } else {
        result = result?.data?.order;
      }
      if (result?.status === MedexOrderStatus?.CANCELLED) {
        setLoading(false);
        message.error(`Order already cancelled.`, 2);
        setTableList([]);
      } else if (
        result?.status === MedexOrderStatus?.CLOSED ||
        result?.status === MedexOrderStatus?.PARTIALLY_CANCELLED ||
        result?.status === "success"
      ) {
        setLoading(false);
        setTableList([result]);
      } else if (result) {
        setLoading(false);
        message.error(`Order not closed yet.`, 2);
        setTableList([]);
      } else {
        setLoading(false);
        message.error(`Order not found.`, 2);
        setTableList([]);
      }
    } else {
      message.error("Bill Number is not valid.", 2);
    }
  }

  function handleInputChange(val: any) {
      if (val && val.trim().length > 0) {
        setInput(val);
    } else {
        setTableList([]);
        setInput(val);
    }
  }

  return (
    <>
      <div className="m-2 shadow-md rounded-md border-gray-200 border-1 p-2 flex flex-col gap-4">
        <div className="flex gap-2 items-center justify-center w-full">
          <div className="flex flex-col gap-1">
            <label className="text-md font-semibold" htmlFor="input">
              Order Bill Id
            </label>
            <Input
              id="input"
              value={input}
              allowClear
              onChange={(e: any) => handleInputChange(e.target.value)}
              placeholder="Enter Order Bill Id"
              className="w-60 rounded-md"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-md font-semibold" htmlFor="button">
              &nbsp;
            </label>
            <Button
              onClick={() => onSubmitButtonClick()}
              id="button"
              disabled={tableList.length > 0}
              className="rounded-md bg-[#fdba31] border-[#fdba31] text-white font-semibold w-max"
            >
              Get Record
            </Button>
          </div>
        </div>
        <DataTable
          columns={columns}
          title={null}
          footer={null}
          dataSource={tableList}
          loading={loading}
          rowKey={"orderId"}
          scrollY={500}
          emptyText="No Orders Found."
        />
      </div>
    </>
  );
};

export default RegenerateBill;
