//@no-check
import {
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { useState } from "react";
import { dateNew } from "./ReUsableFunctions";
import Modal from "./Modal";
import router, { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import moment from "moment";
import DailogBox from "./DailogBox";
import AlertMesseages from "./AlertMesseages";
import { async } from "rxjs";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}



const CustomApprovalAction = ({
  ApiData,
  updateHandler,
  EstimateHandler,
  tableItemData,
  approveCustomOrder,
  onClickRejectionHandler,
  rejectRemarks, setRejectRemarks,
  showRejectModal, setShowRejectModal
}: any) => {
  // const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");


  const exchangeToken = localStorage.getItem("exchangeToken");
  //   const { orderId } = useRouter().query;

  const rejectCustomOrder = async () => {
    setShowRejectModal(true);
  }
  return (
    <>
      <DailogBox
        open={open}
        setOpen={setOpen}
        titleDataValue={titleDataValue}
      />
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}
      <Modal
        title="Estimate"
        onClose={() => setShowModal(false)}
        show={showModal}
      >
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              View Log Details
            </h3>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              {ApiData?.openInfo?.openedAt ? (
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    OpenedAt
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 ">
                    {" "}
                    {dateNew(ApiData?.openInfo?.openedAt)}
                    <br />
                    {moment(new Date(ApiData?.openInfo?.openedAt * 1000))
                      .utc(true)
                      .format("hh:mm:ss A")}
                  </dd>
                </div>
              ) : (
                ""
              )}

              {ApiData?.closedInfo?.closedAt ? (
                <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    ClosedAt
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    {dateNew(ApiData?.closedInfo?.closedAt)}
                    <br />
                    {moment(new Date(ApiData?.closedInfo?.closedAt * 1000))
                      .utc(true)
                      .format("hh:mm:ss A")}
                  </dd>
                </div>
              ) : (
                ""
              )}
            </dl>
          </div>
        </div>
      </Modal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}

      <div className="w-full">
        <div className="px-4 py-5 sm:px-6 flex gap-x-8 items-center text-sm">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            {ApiData?.orderDisplayId}
          </h3>

          <div className="sm:col-span-1">
            <dt className="text-sm font-medium text-gray-500"> Order Type:</dt>
            <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
              <a>{ApiData?.orderType}</a>
            </dd>
          </div>

          <div
            className={

              ApiData?.status === MedexOrderStatus.OPEN
                ? "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
                : ApiData?.status === MedexOrderStatus.PENDING
                  ? "flex-shrink-0 px-3 py-1 text-red-800 text-md text-base bg-red-200 rounded-full"
                  : ApiData?.status === MedexOrderStatus.CLOSED
                    ? "flex-shrink-0 px-3 py-1 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                    : ApiData?.status === MedexOrderStatus.CANCELLED
                      ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                      : ApiData?.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS
                        ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-200 rounded-full"
                        : ApiData?.status === MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS
                          ? "flex-shrink-0 px-3 py-1 text-red-800 text-small text-base bg-red-100 rounded-full"
                          : "flex-shrink-0 px-3 py-1 text-green-800 text-md text-base bg-green-100 rounded-full"
            }
          >
            {ApiData?.status
              ? ApiData?.status === ""
                ? MedexOrderStatus.OPEN
                : ApiData?.status
              : MedexOrderStatus.NEW}
          </div>

          {tableItemData.length > 0 ? (
            <div className="flex-auto flex gap-x-4 items-center justify-end">
              {ApiData?.status === MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS && ApiData?.orderType === MedexOrderType.CUSTOM ? <button
                onClick={approveCustomOrder}
                type="submit"
                className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Approve Custom Order
              </button> : null}

              {ApiData?.status === MedexOrderStatus.CUSTOM_APPROVAL_IN_PROGRESS && ApiData?.orderType === MedexOrderType.CUSTOM ? <button
                onClick={rejectCustomOrder}
                type="submit"
                className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                Reject
              </button> : null}
            </div>
          ) : null}

        </div>
      </div>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
      {/*  Reject Model Pop up */}

      <Modal
        title="Reject"
        onClose={() => setShowRejectModal(false)}
        show={showRejectModal}
      >
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Reject
            </h3>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              {
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Remarks
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2 ">
                    <input
                      onChange={(e) => setRejectRemarks(e.target.value)}
                      type="text"
                      name="remarks"
                      placeholder="Remarks for rejection"
                      className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    />
                  </dd>
                  <dt className="text-sm font-medium text-gray-500">

                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                    <button
                      onClick={onClickRejectionHandler}
                      className="inline-flex mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Submit
                    </button>
                  </dd>
                </div>

              }
            </dl>
          </div>
        </div>
      </Modal>

    </>
  );
};

export default CustomApprovalAction;
