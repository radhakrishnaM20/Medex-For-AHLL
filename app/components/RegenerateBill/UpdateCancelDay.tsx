// import React, { useEffect, useState, useRef } from "react";
// import { useForm, Controller } from "react-hook-form";
// import AlertMesseages from "../Billing/AlertMesseages";
// import Loader from "../Billing/Loader";

// import { useRouter } from "next/router";
// import { dateNew } from "../Billing/ReUsableFunctions"
// import {
//     MedexOrderStatus,
//     medexOrderStatusDisplayName,
//     MedexOrderType,
//     medexOrderTypeDisplayName,
// } from "../../models/MedexOrder";
// import ordersService from "../../services/orders.service";

// function UpdateCancelDay() {
//     const instructionData = React.createRef();
//     const {
//         handleSubmit,
//         control,
//         getValues,
//         reset,
//         formState: { errors },
//     } = useForm();

//     let billStatus: any;
//     const router = useRouter();
//     if (router?.route == "/billing/openBill") {
//         billStatus = MedexOrderStatus.OPEN;
//     }

//     const [loading, setLoading] = useState(false);
//     const [alertMessage, setAlertMessage] = useState("");
//     const [open, setOpen] = useState(false);
//     const [selectedFilterElement, setSelectedFilterElement] = useState("");

//     let [filterOrderBillId, setFilterOrderBillId] = useState<any>([]);
//     const [tableEnabled, setTableEnabled] = useState(false);
//     const [getOrderIdFromFilteredOrder, setOrderIdFromFilteredOrder] = useState<any>()
//     const [newInvoicePrintURL, setNewInvoicePrintURL] = useState<any>();
//     const [printNewInvoiceButton, setPrintNewInvoiceButton] = useState(false);
//     const [noOfCancelDays, setNoOfcancelDays] = useState();

//     const filterByOrderBillId = async (e: any) => {
//         setSelectedFilterElement(e.target.value)
//     };
//     const noOfCancelDaysHandler = async (e: any) => {
//         var regex = /^[0-9]*$/;
//         let isValid = regex.test(e.target.value);
//         if (isValid === true) {
//             setNoOfcancelDays(e.target.value);
//         }
//     };

//     const onSubmitButtonClick = async () => {
//         setLoading(true);
//         let orderBillId: any = await ordersService.getOrderByOrderBillId(selectedFilterElement)
//         // console.log(orderBillId?.data?.order, orderBillId?.data?.order?.invoiceBlobUrl, "orderBillId")
//         setFilterOrderBillId([orderBillId?.data?.order])
//         setOrderIdFromFilteredOrder(() => orderBillId?.data?.order?.orderId);
//         setNoOfcancelDays(() => orderBillId?.data?.order?.orderCancellationDays);
//         if (orderBillId?.data?.order?.status === MedexOrderStatus?.CANCELLED) {
//             setLoading(false)
//             setAlertMessage("Order already Cancelled")
//             setOpen(true);
//             setTableEnabled(false)
//         } else if (orderBillId?.data?.order?.status === MedexOrderStatus?.CLOSED) {
//             setLoading(false)
//             setTableEnabled(true)
//         }
//         else {
//             setLoading(false)
//             setAlertMessage("Order not  yet closed Please close Order")
//             setOpen(true);
//             setTableEnabled(false)
//         }

//     }

//     const updateCancellationDaysHandler = async () => {
//         setLoading(true)
//         let updatedInvoiceData: any = await ordersService.updateNoOfCancelDaysToOrder(getOrderIdFromFilteredOrder, Number(noOfCancelDays));
//         setTableEnabled(true)
//         if (updatedInvoiceData?.data?.data?.message === "ok") {
//             setFilterOrderBillId([updatedInvoiceData?.data?.data?.orderData]);
//             setNewInvoicePrintURL(() => updatedInvoiceData?.data?.data?.orderData?.invoiceBlobUrl)

//             setPrintNewInvoiceButton(true);
//             setLoading(false)
//             setAlertMessage("Cancellation day(s) updated...!");
//             setOpen(true)
//         } else {
//             setLoading(false)
//             setPrintNewInvoiceButton(false);
//         }
//     }

//     const handleNewInvoicePrintDownload = () => {
//         if (newInvoicePrintURL) {
//             const printWindow: any = window.open(newInvoicePrintURL, '_blank');
//             printWindow.onload = function () {
//                 printWindow.print();

//                 printWindow.onafterprint = function () {
//                     printWindow.close();
//                 };
//             };
//         }
//         else {
//             setAlertMessage("Invoice details URL not found...!")
//             setOpen(true)
//         }
//     };

//     // console.log("filterOrderBillId", filterOrderBillId)
//     return (
//         <div className="-mt-16 h-screen">
//             <div className="flex flex-wrap -mx-3 mb-6">

//                 <div className="w-full px-3 p-5">
//                     <br />
//                     <h1 className=" p-4 text-xl bg-surface mt-5 mb-5 text-center font-md text-mt-50">
//                         Update Cancel Days To Order
//                     </h1>
//                     <div className="md:flex md:items-center mb-6 mt-5">
//                         <div className="md:w-1/3">
//                             <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
//                                 Search Bill No.
//                             </label>
//                         </div>
//                         <input
//                             placeholder="Search Bill No."
//                             value={selectedFilterElement ? selectedFilterElement : ''}
//                             className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                             onChange={(e) => filterByOrderBillId(e)}
//                             type="text"
//                         />
//                         {
//                             selectedFilterElement ?
//                                 <button
//                                     onClick={onSubmitButtonClick}
//                                     className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
//                                 >
//                                     Get Record
//                                 </button> : null
//                         }
//                     </div>
//                     <div className="md:flex md:items-center mb-6 mt-5">
//                         <div className="md:w-1/3">
//                             <label className="block text-gray-500 font-bold md:text-right mb-1 md:mb-0 pr-4">
//                                 No.Of Cancel Days.
//                             </label>
//                         </div>
//                         {
//                             filterOrderBillId?.length > 0 ?
//                                 <input
//                                     placeholder="Enter No.of days"
//                                     value={noOfCancelDays}
//                                     maxLength={3}
//                                     className="max-w-sm w-80 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                                     onChange={(e) => noOfCancelDaysHandler(e)}
//                                     type="text"
//                                 /> : null
//                         }
//                         {tableEnabled && selectedFilterElement ?
//                             <div className="flex justify-end m-3">
//                                 <button
//                                     onClick={updateCancellationDaysHandler}
//                                     className="flex-end px-2 py-2 border border-transparent text-sm font-medium rounded-md text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
//                                 >
//                                     Update
//                                 </button>
//                             </div> : null
//                         }
//                     </div>
//                     <>
//                         <hr></hr>
//                         {loading ? <Loader /> :
//                             <>
//                                 {
//                                     tableEnabled && selectedFilterElement ?
//                                         <div>
//                                             <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
//                                                 <div className="py-2 align-middle sm:px-6 lg:px-8">
//                                                     <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
//                                                         <table className="w-full p-2 m-1 divide-gray-200">

//                                                             <thead className="w-full bg-gray-100">
//                                                                 <tr className="">
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         S.No
//                                                                     </th>

//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Visit Id
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Bill No
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         BILL DATE
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         UHID
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Customer Name
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Mobile NO
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         NO.Of Cancel Day(s)
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Amount
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Order Type
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Sponsor Name
//                                                                     </th>
//                                                                     <th
//                                                                         scope="col"
//                                                                         className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
//                                                                     >
//                                                                         Status
//                                                                     </th>
//                                                                 </tr>
//                                                             </thead>
//                                                             <tbody className="bg-onPrimary divide-y divide-gray-200">
//                                                                 {tableEnabled && selectedFilterElement
//                                                                     ? filterOrderBillId?.map((contest: any, idx: any) => (
//                                                                         <tr key={idx}>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                                 {idx + 1}
//                                                                             </td>
//                                                                             {/* {console.log(contest, "contestfromthebilldashboard")} */}
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.visitDisplayId ? contest?.visitDisplayId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.orderBillId ? contest?.orderBillId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.openInfo?.openedAt
//                                                                                     ? dateNew(contest?.openInfo?.openedAt)
//                                                                                     : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.appUserDisplayId ? contest?.customerInfo?.appUserDisplayId : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.fullName ? contest?.customerInfo?.fullName : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.customerInfo?.phone ? contest?.customerInfo?.phone : "--"}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
//                                                                                 {contest?.orderCancellationDays}
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                                                                                 {isFloat(contest?.totalAfterDiscount)
//                                                                                     ? Number(contest?.totalAfterDiscount).toFixed(2)
//                                                                                     : contest?.totalAmount + '.00'
//                                                                                 }
//                                                                             </td>
//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//                                                                                 {contest?.orderType === "corporate_agreement"
//                                                                                     ? "Corporate Agreement"
//                                                                                     : contest?.orderType}
//                                                                             </td>

//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
//                                                                                 {
//                                                                                     contest?.employerInfo?.employerName ? contest?.employerInfo?.employerName : "--"

//                                                                                 }
//                                                                             </td>

//                                                                             <td className="text-left px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500 capitalize">
//                                                                                 <span
//                                                                                     className={
//                                                                                         contest?.status === MedexOrderStatus.CLOSED
//                                                                                             ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
//                                                                                             : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
//                                                                                     }
//                                                                                 >
//                                                                                     {medexOrderStatusDisplayName(contest?.status ? contest?.status : contest?.[0]?.status)}
//                                                                                 </span>
//                                                                             </td>
//                                                                         </tr>
//                                                                     ))
//                                                                     : null}
//                                                             </tbody>
//                                                         </table>
//                                                     </div>
//                                                 </div>
//                                             </div>
//                                         </div>
//                                         : <div className="mt-5 text-center">
//                                             <h1>No Record Found</h1>
//                                         </div>}
//                             </>
//                         }
//                     </>

//                 </div>

//             </div>
//             <AlertMesseages
//                 open={open}
//                 setOpen={setOpen}
//                 message={alertMessage}
//             />
//         </div>
//     );
// }

// export default UpdateCancelDay;

// function isFloat(num: number) {
//     return typeof num === "number" && !Number.isInteger(num)
// }

import { useState } from "react";
import { Button, Card, Input, message, Statistic, TableProps } from "antd";

import DataTable from "../../common/DataTable/DataTableComponent";
import StatusBadge from "../../common/Status/StatusBadge";
import ordersService from "../../services/orders.service";
import { formatDateIST } from "../../utilities/commons";

import "antd/dist/antd.css";

const UpdateCancelDay = () => {
  const [searchBill, setSearchBill] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [dataSource, setDataSource] = useState<any[]>([]);
  const [updatedCount, setUpdatedCount] = useState<any>(null);

  async function handleSearchSelection() {
    try {
      setLoading(true);
      if (searchBill && searchBill.trim().length > 0) {
        let result: any = await ordersService.getOrderByOrderBillId(searchBill);
        setDataSource([result?.data?.order]);
        setUpdatedCount(result?.data?.order?.orderCancellationDays);
      } else {
        message.error(`Order Bill Id is empty.`, 2);
      }
      setLoading(false);
    } catch (error: any) {
      console.error(error);
      message.error(`Something went wrong. Try again.`, 2);
    }
  }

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
          return <div className="w-36">{value}</div>;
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
        <div className="w-44">{formatDateIST(value?.closedAt)}</div>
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
      fixed: "right",
      render: (value: any, record: any, index: number) => (
        <div className="w-32">
          <StatusBadge status={value} />
        </div>
      ),
    },
    {
      title: "No of Cancel Day(s)",
      dataIndex: "orderCancellationDays",
      key: "orderCancellationDays",
      fixed: "right",
      render(value, record, index) {
        return <div className="w-28">{value}</div>;
      },
    },
  ];

  function handleCount(e: any) {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid === true) {
      setUpdatedCount(e.target.value);
    }
  }

  async function handleUpdateSelection() {
    try {
        setLoading(true);
        let result: any = await ordersService.updateNoOfCancelDaysToOrder(dataSource[0]?.orderId, Number(updatedCount));
        if (result?.data?.data?.message === "ok") {
            message.success(`Cancellation Day(s) updated successfully.`, 2);
            setDataSource([result?.data?.data?.orderData]);
            setUpdatedCount(result?.data?.data?.orderData?.orderCancellationDays);
        } else {
            message.error(`Unable to update cancellation days. Try again.`, 2);
        }
        setLoading(false);
    } catch (error: any) {
        console.error(error);
        message.error(`Something went wrong. Try again.`, 2);
    }
  }

  function handleSearch(val: any) {
    setSearchBill(val);
    if (!val) {
        setDataSource([]);
        setUpdatedCount(0);
    }
  }

  return (
    <>
      <div className="text-base font-semibold px-2 py-3 bg-gray-50 shadow-md flex gap-2 items-center text-[#0081a0] sticky top-0 z-10">
        <img
          src="/icons/cancel-file-request.svg"
          alt="Empty Icon"
          width={25}
          height={25}
        />
        Order Cancellation Days Dashboard
      </div>
      <Card
        className="rounded-md mt-4 mx-2"
        bodyStyle={{ padding: "8px" }}
        loading={loading}
      >
        <div className="flex justify-center gap-2 mb-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="billId" className="text-md font-normal">
              Order Bill Id
            </label>
            <Input
              id="billId"
              value={searchBill}
              placeholder="Search by Order Bill Id"
              allowClear
              className="rounded-md w-60"
              onChange={(e: any) => handleSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="button" className="text-md font-normal">
              &nbsp;
            </label>
            <Button
              className="w-max rounded-md bg-[#0081a0] border-[#0081a0] text-white font-semibold"
              onClick={() => handleSearchSelection()}
            >
              Search
            </Button>
          </div>
        </div>
        {dataSource?.length > 0 && (
          <div className="flex justify-center gap-2 mb-4">
            <div className="flex flex-col gap-1">
              <label htmlFor="billId" className="text-md font-normal">
                No. of Cancel Days
              </label>
              <Input
                id="billId"
                value={updatedCount}
                placeholder="Search by Order Bill Id"
                className="rounded-md w-60"
                onChange={(e: any) => handleCount(e)}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="button" className="text-md font-normal">
                &nbsp;
              </label>
              <Button
                className="w-max rounded-md bg-[#fbb900] border-[#fbb900] text-white font-semibold"
                onClick={() => handleUpdateSelection()}
              >
                Update
              </Button>
            </div>
          </div>
        )}
        <DataTable
          columns={columns}
          dataSource={dataSource}
          emptyText="No Order Found"
          loading={loading}
          scrollY={500}
          rowKey={"orderId"}
        />
      </Card>
    </>
  );
};

export default UpdateCancelDay;
