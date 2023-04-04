import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { useRouter } from "next/router";
import Message from "../Billing/Message";
import { LineItemStatus, MedexOrderStatus, OrderType } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import DailogBox from "./DailogBox";

const CancelRemarksDialogBox = ({
  openCancelRemarks,
  setOpenCancelRemarks,
  ApiData,
  // creditAt,setCreditAt,
  setApiSchemaData,
  cancelPackage,
  reason, 
  setReason,
  tableItemData,
  setTableItemData,
  setMappedItems,
  // blobUrl,
  // setBlobUrl,
  // refundDetailsBank,
  // setRefundDetailsBank,
  // refundDetailsUpi,
  // setRefundDetailsUpi,
  // refundMode,
  // setRefundMode
}: any) => {
  const router = useRouter();
  const [titleDataValue,setTitleDataValue]=useState('')
  const [open,setOpen]=useState(false)

 
  const disableModule = () => {
    setOpenCancelRemarks(false);
  };
  const reasonHandler = (e: any) => {
    setReason(e.target.value);
    // setApiSchemaData(apiSchemaData);
  };

  if (
    ApiData?.cancelInfo === undefined ||
    ApiData?.cancelInfo === null
  ) {
  } else {
    ApiData.cancelInfo.cancelReason = reason;
    // apiSchemaData.closedInfo.cancelReason = reason;
  }

  const cancelOrder = async () => {
    let localTotalDueAmount =
      ApiData?.totalAfterDiscount - ApiData?.totalPaidAmount;
    tableItemData?.map((item: any) => {
      if (
        item?.status === LineItemStatus.CANCEL_REQUESTED ||
        item?.status === LineItemStatus.CANCELLED
      ) {
        localTotalDueAmount = localTotalDueAmount - item?.totalAfterDiscount;
      }
    });
    console.log(localTotalDueAmount,ApiData?.refundableAmount,'localTotalDueAmount on cancellation')

    if (
      localTotalDueAmount <= 0 &&
      ApiData?.refundableAmount == 0 &&
      ApiData?.status == MedexOrderStatus.PENDING &&
      ApiData?.orderType == OrderType.RETAIL
    ) {
      const tempTableItemData = tableItemData;
      tempTableItemData?.map((item: any) => {
        if (item?.status == LineItemStatus.CANCEL_REQUESTED) {
          item.status = LineItemStatus.CANCELLED;
        }
      });

      ApiData.status = MedexOrderStatus.CLOSED;
      ApiData.lineItems = tempTableItemData;
      setTableItemData(tempTableItemData)
      setMappedItems(tempTableItemData)


      console.log(ApiData, "api data for cancellation");
      await ordersService.createOrdersData(ApiData).then((res) => {
        setApiSchemaData(ApiData)
        setTitleDataValue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
        router.push(`/billing/retailBill?orderId=${res?.data?.orderId}`);
      });
    } else if (
      localTotalDueAmount > 0 &&
      ApiData?.refundableAmount == 0 &&
      ApiData?.status == MedexOrderStatus.PENDING &&
      ApiData?.orderType == OrderType.RETAIL
    ) {
      const tempTableItemData = tableItemData;
      tempTableItemData?.map((item: any) => {
        if (item?.status == LineItemStatus.CANCEL_REQUESTED) {
          item.status = LineItemStatus.CANCELLED;
        }
      });

      ApiData.status = MedexOrderStatus.PENDING;
      ApiData.lineItems = tempTableItemData;
      setTableItemData(tempTableItemData)
      setMappedItems(tempTableItemData)
      console.log(ApiData, "api data for cancellation");
      await ordersService.createOrdersData(ApiData).then((res) => {
        setApiSchemaData(ApiData)
        setTitleDataValue("Updated Successfully");
        setOpen(true);
        setOpenCancelRemarks(false);
        router.push(`/billing/retailBill?orderId=${res?.data?.orderId}`);
      });
    } else {
      alert('going in else')
      cancelPackage();
    }

  };

  return (
    <Transition.Root show={openCancelRemarks} as={Fragment}>
      <Dialog as="div" className="relative z-10" onClose={setOpenCancelRemarks}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 max-w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <Dialog.Title
                      as="h3"
                      className="text-lg leading-6 font-medium text-gray-900"
                    >
                      <div>
                      <div className="w-full">
        <textarea
          maxLength={200}
          cols={50}
          rows={2}
          value={reason}
          placeholder="Enter reason for cancellation..."
          onChange={(e) => reasonHandler(e)}
          className="rounded-md w-full"
        />
      </div>
                        {/* {ApiData?.status === MedexOrderStatus.PENDING ||
                        ApiData?.status === MedexOrderStatus?.CLOSED ? (
                          <Message
                            apiSchemaData={ApiData}
                            setApiSchemaData={setApiSchemaData}
                            // creditAt={creditAt}
                            // setCreditAt={setCreditAt}
                            reason={reason}
                            setReason={setReason}
                            // blobUrl={blobUrl}
                            // setBlobUrl={setBlobUrl}
                            // refundDetailsBank={refundDetailsBank}
                            // setRefundDetailsBank={setRefundDetailsBank}
                            // refundDetailsUpi={refundDetailsUpi}
                            // setRefundDetailsUpi={setRefundDetailsUpi}
                            // refundMode={refundMode}
                            // setRefundMode={setRefundMode}
                          />
                        ) : null} */}
                      </div>
                    </Dialog.Title>
                  </div>
                </div>
                <div className="flex justify-center">
                  <button
                    type="button"
                    className={
                      reason === undefined || reason === null || reason === ""
                        ? "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-gray-400"
                        : "inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    }
                    onClick={cancelOrder}
                  >
                    Submit 
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
        <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
        </div>
      </Dialog>
    </Transition.Root>

  );
};
export default CancelRemarksDialogBox;
