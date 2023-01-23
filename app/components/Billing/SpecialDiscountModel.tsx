/* This example requires Tailwind CSS v2.0+ */
import { Fragment, useRef, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { DiscountType } from "../../models/MedexOrder";
import { DiscountStatus } from "../../models/MedexOrder";
import { useEffect } from "react";
import AlertMesseages from "./AlertMesseages";

export default function SpecialDiscountModel({
  open,
  setOpen,
  ApischemaData,
  setApiSchemaData,
  updateHandler,
}: any) {
  const cancelButtonRef = useRef(null);
  const [applyingDiscountInfo, setApplyingDiscountInfo] = useState({
    discountType: "",
    discountValue: 0,
  });
  const [goToApproveForPostBillDiscount, setGoToApproveForPostBillDiscount] =
    useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);

  const getDiscountType = (e: any) => {
    applyingDiscountInfo.discountType = e.target.value;
    setApplyingDiscountInfo(applyingDiscountInfo);
  };

  const getDiscountValue = (e: any) => {
    if (
      (applyingDiscountInfo.discountType === DiscountType.PERCENTAGE &&
        e.target.value > 100) ||
      e.target.value < 0
    ) {
      e.target.value = 0;
      setAlertMessage("Enter valid discount");
      setAlertMessageStatus(true);
    } else if (
      applyingDiscountInfo.discountType === DiscountType.RUPEE &&
      e.target.value > ApischemaData.totalPaidAmount
    ) {
      e.target.value = 0;
      setAlertMessage("You cant apply for more than paid amount discount");
      setAlertMessageStatus(true);
    } else {
      applyingDiscountInfo.discountValue = e.target.value;
      setApplyingDiscountInfo(applyingDiscountInfo);
    }

    //   if(applyingDiscountInfo.discountType===DiscountType.PERCENTAGE && e.target.value>100 || e.target.value<0 ){
    //     e.target.value=0
    //     setAlertMessage('Enter valid discount')
    //     setAlertMessageStatus(true)
    // }else{
    //    applyingDiscountInfo.discountValue=e.target.value
    //    setApplyingDiscountInfo(applyingDiscountInfo)
    // }
  };

  const applyForClosedBillDiscount = () => {
    if (applyingDiscountInfo.discountValue <= 0) {
      setAlertMessage("Discount cannot be zero");
      setAlertMessageStatus(true);
      return;
    }

    let tempApiSchemaData = { ...ApischemaData };
    tempApiSchemaData.postBillDiscount = {
      discountInfo: {
        discountType: applyingDiscountInfo.discountType,
        discountValue: applyingDiscountInfo.discountValue,
      },
      planName: "Post Bill Discount",
      isApprovalRequired: true,
      discountStatus: DiscountStatus.pending,
    };

    console.log(tempApiSchemaData, "temp discount info in special");
    setApiSchemaData(tempApiSchemaData);
    setOpen(false);
    setGoToApproveForPostBillDiscount(true);
  };

  useEffect(() => {
    if (goToApproveForPostBillDiscount) {
      updateHandler();
    }
  }, [goToApproveForPostBillDiscount]);

  return (
    <div>
      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-10"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
        >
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
                <Dialog.Panel className="relative bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-xl sm:w-full">
                  <div className="bg-surface px-4 pt-5 pb-4 sm:p-6 sm:pb-4 flex justify-center">
                    <div className="sm:flex sm:items-start">
                      <div className="mt-3 text-center  sm:mt-0 sm:ml-4 sm:text-left">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-bold text-gray-900"
                        >
                          Post Bill Discount
                        </Dialog.Title>
                      </div>
                      <br />
                    </div>
                  </div>
                  <div className="grid gap-6 mb-6 md:grid-cols-2 m-2 px-6 py-2">
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Select Discount Type
                      </label>
                      <select
                        name=""
                        id=""
                        onChange={(e) => getDiscountType(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      >
                        <option hidden>Select</option>
                        <option value={DiscountType.PERCENTAGE}>
                          PERCENTAGE (%)
                        </option>
                        <option value={DiscountType.RUPEE}>RUPEE (₹)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block mb-2 text-sm font-medium text-gray-900 dark:text-white text-start pt-4">
                        Add Discount
                      </label>
                      <input
                        type="number"
                        onChange={(e) => getDiscountValue(e)}
                        className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                    <button
                      type="button"
                      className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 hover:bg-primary-700  text-base font-medium text-white  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                      onClick={() => applyForClosedBillDiscount()}
                    >
                      Go To Approve
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>

      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
}
