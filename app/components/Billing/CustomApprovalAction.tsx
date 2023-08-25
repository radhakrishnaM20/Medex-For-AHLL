//@no-check
import {
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { useState } from "react";
import { dateNew } from "./ReUsableFunctions";
import Modal from "./Modal";
import moment from "moment";
import DailogBox from "./DailogBox";
import AlertMesseages from "./AlertMesseages";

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

  // const rejectCustomOrder = async () => {
  //   setShowRejectModal(true);
  // }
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
        <div className="bg-background shadow overflow-scroll sm:rounded-lg">
          <div className="px-4 py-4">
            <h5 className="text-md leading-6 font-medium text-gray-900">
              View Log Details
            </h5>
          </div>

          {/* <div className="px-4 sm:px-6 lg:px-8"> */}

          <div className="flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                        >
                          Order Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Updated By
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Comments
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-center text-sm font-semibold text-gray-900"
                        >
                          Updated At
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-center py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {log?.status}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.emailId}
                          </td>

                          {/* {log?.status !==
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                  --
                          </td>
                           ) : (
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                    {ApiData?.cancelInfo?.cancelReason}
                            </td>
                             ) } */}
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.remarks ? log?.remarks : "---"}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {dateNew(log.updatedAt)}{" "}
                            <span>
                              {" "}
                              {moment(new Date(log.updatedAt * 1000))
                                .utc(true)
                                .format("hh:mm:ss A")}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            {/* </div> */}
          </div>

          {/* <div className="border-t">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-1 sm:gap-2 sm:px-6">
                <div>
                  <ul role="list" className="divide-y divide-gray-200">
                    {ApiData?.changelog?.map((log: any, idx: any) => (
                      <li key={idx} className="py-4">
                        <div className="flex space-x-3">
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center justify-between">
                              <h3 className="text-sm font-medium">
                                {log?.status}
                              </h3>
                              <p className="text-sm font-medium">
                                {log?.emailId}
                              </p>
                              {log?.status ===
                              MedexOrderStatus.CANCELLATION_IN_PROGRESS ? (
                                <p className="text-sm font-medium">
                                  {ApiData?.cancelInfo?.cancelReason}
                                </p>
                              ) : null}
                              <p className="text-sm text-gray-500">
                                {dateNew(log.updatedAt)}{" "}
                                <span>
                                  {" "}
                                  {moment(new Date(log.updatedAt * 1000))
                                    .utc(true)
                                    .format("hh:mm:ss A")}
                                </span>
                              </p>
                            </div>
                           
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </dl>
          </div> */}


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
                onClick={onClickRejectionHandler}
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

      {/* <Modal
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
      </Modal> */}

    </>
  );
};

export default CustomApprovalAction;
