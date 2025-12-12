//@no-check
import {
  ApprovalStatus,
  ApprovalType,
  DepositStatus,
  MedexOrderStatus,
  // RefundMode,
} from "../../models/MedexOrder";
import { Fragment, useCallback, useEffect, useState } from "react";
import router, { useRouter } from "next/router";
import moment from "moment";
import DailogBox from "../Billing/DailogBox";
import CancelRemarksDialogBox from "./CancelRemarks";
import AlertMesseages from "../Billing/AlertMesseages";
import depositservice from "../../services/deposit.service";
import * as Handlebars from "handlebars";
import communicationService from "../../services/communication.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import ordersService from "../../services/orders.service";
import { Sku_Type } from "../../models/MedexSku";
import { useAppSelector } from "../../redux/hooks";
import { medexDepositStatusDisplayName } from "../../models/MedexOrder";
import CreditNoteModel from "../Print/CreditNoteModel";
import EachCreditNote from "../Print/EachCreditNote";
import creditNoteService from "../../services/creditNote.service";
import Loader from "../Billing/Loader";
import Modal from "../Billing/Modal";
import { dateNew, returnNumberInDecimal } from "../Billing/ReUsableFunctions";
import Model from "./model";
import StatusBadge from "../../common/Status/StatusBadge";
import { Breadcrumb, Button, Input, InputNumber } from "antd";
import Link from "next/link";
class CheckoutType {
  static CHECKOUT = "Checkout";
  static PARTIAL_CHECKOUT = "Partial Checkout";
}


const checkoutOptions = [
  {
    title: CheckoutType.CHECKOUT,
    description: "Pay due amount at in single transaction.",
    current: true,
  },
  // {
  //   title: CheckoutType.PARTIAL_CHECKOUT,
  //   description: "Split payment for due amount into multiple transactions.",
  //   current: false,
  // },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

// const initialValues = {
//   clientType: "customer",
//   refundTo: "bank_transfer",
//   accountName: "",
//   accountNo: "",
//   ifsc: "",
// };

const BillActionCenter = ({
  ApiData,
  setApiSchemaData,
  updateHandler,
  partialAmountChange,
  hidecancel,
  setHideCancel,
  tableItemData,
  createPaymentOrder,
  loading,
  setLoading,
  updateDepositToOrder,
  checkBoxDisable,
  disableButton,
  disableCheckoutBtn,
  partialAmount
}: any) => {
  // const [creditAt, setCreditAt] = useState(initialValues);
  const [showModal, setShowModal] = useState(false);
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [showPrintInvoice, setPrintInvoice] = useState(true);
  const [openCancelRemarks, setOpenCancelRemarks] = useState(false);
  const [reason, setReason] = useState();
  const [blobUrl, setBlobUrl] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [openModal, setOpenModal] = useState(false);
  const [creditNoteModelPopup, setCreditNoteModelPopup] = useState(false);
  const [creditNote, setCreditNote] = useState<any>([]);
  const [depositStatusValue, setDepositStatusValue] = useState<any>()

  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [facilityInfo, setFacilityInfo] = useState<any>();
  const { depositId } = useRouter().query;
  const { authToken }: any = useRouter().query;

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
    creditNoteData();

  }, [userPreferences, router?.query?.depositId]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }
    let facilityId: any = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    const objFacility = await iamService
      .getFacilityBasedOnId(facilityId, loggedInUser?.decodedTokenInfo?.authToken);
    if (objFacility) {
      setFacilityInfo(objFacility?.data?.facility);
    } else {
      console.log(`facility is not found against the - ${facilityId}`);
    }
  };
  console.log(facilityInfo, "facilityInfofacilityInfofacilityInfofacilityInfo")
  const creditNoteData = async () => {
    await creditNoteService
      .creditnoteByDepositId(
        depositId,
        authToken
      )
      .then((response) => {
        // console.log("response", response)
        setCreditNote([response?.data?.CreditNote[0]]);
      });

  };
  // console.log(creditNote,ApiData?.depositStatus,DepositStatus?.NEW, "regeegrhrgehfhefdgddgf");

  const cancelbillHandler = async () => {

    const medexOrder = await depositservice
      .getDepositsByDepositId(
        ApiData?.depositId
      )
      .then((res) =>
        res?.data?.depositData
      );
    // console.log("medexOrdermedexOrdermedexOrder", medexOrder, ApiData)
    if (medexOrder?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
      setTitleDatavalue("Please Refresh Page")
      setOpen(true)
    } else {
      setHideCancel(true);
      setPrintInvoice(false);
      checkBoxDisable();
    }

  };
  if (ApiData?.depositStatus === "" || ApiData?.depositStatus === null) {
    ApiData?.depositStatus === DepositStatus.NEW;
  }

  const ReviewButtonHandler = async () => {
    await iamService
      .getApprovalAuthorityList(
        ApiData?.facilityInfo?.facilityId,
        ApprovalType?.DEPOSIT_APPROVAL
      )

      .then((res) => {
        if (res?.data?.list?.hierarchyList?.length > 0) {
          setDepositStatusValue(ApiData?.depositStatus)
          if ((MedexOrderStatus.HIDDEN = true)) {
            setOpenCancelRemarks(true);
            setPrintInvoice(false);
          } else {
            setAlertMessage("Please Select Any Items For Cancelling ...!");
            setAlertMessageStatus(true);
            return;
          }
        } else {
          setAlertMessage(
            "Please add approval heirarchy before performing deposit cancellation"
          );
          setAlertMessageStatus(true);
        }
      })

  };
  const openCreditNoteHandler = () => {
    setCreditNoteModelPopup(true)

  };

  let refund: any;

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );

  const cancelPackage = async (e: any) => {

    ApiData.refundableAmount = ApiData?.availableAmount;

    let cancelInfo = {
      cancelledAt: moment(new Date()).unix(),
      cancelledBy: "",
      cancelReason: reason,
      description: "",
    };
    if (ApiData === undefined || ApiData === null) {
    } else {
      if (ApiData?.availableAmount === 0) {
        ApiData.depositStatus = DepositStatus.CANCELLED;
        ApiData.cancelInfo = cancelInfo;
      }
      else {
        ApiData.depositStatus = DepositStatus.CANCELLATION_IN_PROGRESS;
        ApiData.cancelInfo = cancelInfo;
        ApiData.amount = ApiData?.availableAmount;

      }
    }
    const updateTransactionKey: any = await depositservice
      .updateTransactionKey(depositId);
    ApiData.depositTransactionKey = updateTransactionKey?.data?.depositData?.depositTransactionKey;

    let approvalLog = {
      sourceId: ApiData?.depositId,
      approvalType: ApprovalType?.DEPOSIT_APPROVAL,
      facilityId: ApiData?.facilityInfo?.facilityId,
      sourceInfo: ApiData
    };

    // setHideCancel(false)
    await ordersService
      .createApprovallog({ approvalLog })
      .then((res) => {
        // console.log(res, `createApprovallog`)

        if (res?.data?.approvalHierarchyLog?.message) {
          setTitleDatavalue(res?.data?.approvalHierarchyLog?.message);
          setOpen(true);
        }
        setApiSchemaData({ ...ApiData });
        setOpenCancelRemarks(false);
        router.push({
          pathname: "/Deposits/createDeposit",
          query: { depositId: ApiData?.depositId },
        });

      });

    // depositservice.createDeposit(ApiData).then((res) => {
    //   if (res?.data?.status === "Success") {
    //     setTitleDatavalue("Updated Successfully");
    //     setOpen(true);
    //     setOpenCancelRemarks(false);
    //     router.push(`/customer/${ApiData?.customerInfo?.medexUID}`);
    //     // router.push("./depositDashboard");
    //   }
    // });
  };

  const callingCheckout = async () => {

    if (router?.query?.visitId) {
      const medexVisit = await depositservice
        .getDepositByVisitId(
          router?.query?.visitId ? router?.query?.visitId : ApiData?.visitId, ApiData?.depositId
        );
      // console.log("medexVisitmedexVisit1111", medexVisit, ApiData)

      setApiSchemaData((schema: any) => ({ ...schema, depositId: medexVisit?.data?.depositData?.depositId }));
      if (medexVisit?.data?.depositData?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt && medexVisit?.data?.depositData !== null) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        router.push({
          pathname: "/Deposits/createDeposit",
          query: {
            depositId: medexVisit?.data?.depositData?.depositId
              ? medexVisit?.data?.depositData?.depositId
              : ApiData?.depositId,
          },
        });
        return;
      }
    }
    if (ApiData?.referralInfo?.referralTypeId === "" || ApiData?.referralInfo?.referralTypeId === null || ApiData?.referralInfo?.referralTypeId === undefined) {
      setAlertMessage('Please Select Referral Type');
      setAlertMessageStatus(true);
      setLoading(false);
      return;
    }

    if (ApiData?.depositId) {

      const medexDeposit = await depositservice
        .getDepositsByDepositId(
          ApiData?.depositId
        );
      // console.log("medexDepositmedexDeposit", medexDeposit, ApiData)
      setApiSchemaData((schema: any) => ({ ...schema, depositId: medexDeposit?.data?.depositData?.depositId }));
      if (medexDeposit?.data?.depositData?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
        setTitleDatavalue("Please Refresh Page");
        setOpen(true);
        router.push({
          pathname: "/Deposits/createDeposit",
          query: {
            depositId: medexDeposit?.data?.depositData?.depositId
              ? medexDeposit?.data?.depositData?.depositId
              : ApiData?.depositId,
          },
        });
        return;
      }

    }
    // setOpenModal(() => true);
    return createPaymentOrder();
    // setDisableCheckoutBtn(true);

    // if (
    //   getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.AHLL_APP_SCOPES)?.[0]?.preferenceInfo
    // ) {
    //   console.log(ApiData?.depositId, "deposit to order tttt");



    // } else {
    //   setAlertMessage("Not authorised to go for checkout");
    //   setAlertMessageStatus(true);
    // }
  };

  const approvalReset = async () => {

    const medexOrder = await depositservice
      .getDepositsByDepositId(
        ApiData?.depositId
      )
      .then((res) =>
        res?.data?.depositData
      );
    // console.log("medexOrdermedexOrdermedexOrder", medexOrder, ApiData)
    if (medexOrder?.metaInfo?.updatedAt !== ApiData?.metaInfo?.updatedAt) {
      setTitleDatavalue("Please Refresh Page")
      setOpen(true)
    }
    else {
      if (
        ApiData?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS
      ) {

        await ordersService.resetDepositApprovals(ApiData?.depositId, loggedInUser?.email, ApiData?.depositStatus).then((res: any) => {
          //   if (ApiData?.orderType === MedexOrderType?.RETAIL) {
          //     router.push({
          //       pathname: "/billing/retailBill",
          //       query: { orderId: ApiData?.orderId },
          //     });
          //   } else if (ApiData?.orderType === MedexOrderType?.CORPORATE_AGREEMENT) {
          //     router.push({
          //       pathname: "/billing/corporatebill",
          //       query: { orderId: ApiData?.orderId },
          //     });
          //   }
          // })
          location.reload()
        })

      } else {
        location.reload()
      }
    }
  }


  const routeFun = () => {
    window.open(`/print/depositServicePrint`)
  }
  //console.log(ApiData.lineItems.filter((items:any)=>{items.isCancelled===true}).length,"length")
  return (
    <>
      <div>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
      </div>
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
        title="View Log"
        onClose={() => setShowModal(false)}
        show={showModal}
      >
        <div className="shadow overflow-scroll sm:rounded-lg -mt-11 -mx-6">
          <div className="px-4 py-4 bg-surface">
            <h5 className="text-md leading-6 font-medium text-gray-900">
              View Log Details
            </h5>
          </div>
          <div className="flex flex-col lg:h-[17rem] overflow-x-scroll">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full align-middle md:px-6 lg:px-8">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5">
                  <table className=" min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-center text-sm font-semibold text-gray-900 sm:pl-6"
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
                    <tbody className=" divide-y divide-gray-200 bg-onPrimary">
                      {ApiData?.changelog?.map((log: any, idx: any) => (
                        <tr key={idx}>
                          <td className="whitespace-nowrap text-left py-4 pl-4 pr-3 text-sm font-medium text-gray-500 sm:pl-6">
                            {log?.status}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.emailId}
                          </td>

                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {log?.remarks ? log?.remarks : "---"}
                          </td>
                          <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                            {dateNew(log?.updatedAt)}{" "}
                            <span>
                              {" "}
                              {moment(new Date(log?.updatedAt * 1000))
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
        </div>
      </Modal>
      {/******************* View Log Model Starts From ReUsable modal Component*********************/}
      <div className="overflow-y-scroll scrollbar-hide">
        <div className="w-full">
          <div className="justify-between p-2 mx-2 my-1 shadow-md border bg-blue-50 border-blue-100 rounded-md flex items-center">
            <div className="flex items-center gap-2">
              <Breadcrumb>
                <Breadcrumb.Item key={"home"}>
                  <Link href={"/home"}>
                    <span className="cursor-pointer">Home</span>
                  </Link>
                </Breadcrumb.Item>
                <Breadcrumb.Item key={ApiData?.customerInfo?.medexUID}>
                  <Link href={`/customer/${ApiData?.customerInfo?.medexUID}`}>
                    <span className="cursor-pointer">Customer Dashboard</span>
                  </Link>
                </Breadcrumb.Item>
                <Breadcrumb.Item key={ApiData?.customerInfo?.appUserDisplayId}>{ApiData?.visitDisplayId || "--"}</Breadcrumb.Item>
              </Breadcrumb>

              {/* <div
                className={
                  ApiData?.depositStatus === DepositStatus.DEPOSITED
                    ? "flex-shrink-0 px-3 py-2 text-blue-800 text-md text-base bg-blue-100 rounded-full"
                    : ApiData?.depositStatus === DepositStatus.CONVERTED || ApiData?.depositStatus === DepositStatus.PARTIALLY_CONVERTED
                      ? "flex-shrink-0 px-3 py-2 text-yellow-800 text-md text-base bg-yellow-100 rounded-full"
                      : ApiData?.depositStatus ===
                        DepositStatus.CANCELLATION_IN_PROGRESS
                        ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                        : ApiData?.depositStatus === DepositStatus.CANCELLED
                          ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                          : ApiData?.depositStatus === DepositStatus.CLOSED
                            ? "flex-shrink-0 px-3 py-2 text-red-800 text-small text-base bg-red-200 rounded-full"
                            : ApiData?.depositStatus === DepositStatus.NEW
                              ? "flex-shrink-0 px-3 py-2 text-green-800  text-small text-base bg-green-100 rounded-full"
                              : "flex-shrink-0 px-3 py-2 text-green-800 text-md text-base bg-green-100 rounded-full"
                }
              >
                {ApiData?.depositStatus ? medexDepositStatusDisplayName(ApiData?.depositStatus) : 'New'
                }
              </div> */}
              <StatusBadge status={ApiData?.depositStatus} />
            </div>
            {ApiData?.depositDisplayId ? (
              <div className="sm:col-span-1">
                <dt className="text-xs font-semibold text-gray-700">
                  {" "}
                  Deposit No.
                </dt>
                <dd className="text-md font-semibold text-gray-900 inline-flex m-0 italic">
                  <a>
                    {ApiData?.depositDisplayId ? ApiData?.depositDisplayId : "--"}
                  </a>
                </dd>
              </div>
            ) : null}
            {ApiData?.changelog?.length > 0 ? (
              <Button onClick={() => setShowModal(true)} type="text" id="viewLogBtn" className="text-blue-500 font-semibold italic text-underline m-0 p-0">View Log</Button>
            ) : null}

            <div className="flex items-center gap-2">
              {disableButton === false && ApiData?.depositId &&
                !hidecancel &&
                (ApiData?.depositStatus === DepositStatus.DEPOSITED || ApiData?.depositStatus === DepositStatus.CONVERTED || ApiData?.depositStatus === DepositStatus.PARTIALLY_CONVERTED) ? ( // && ApiData?.availableAmount > 0
                oneHubUserPreferences?.preferenceInfo.deposits.isDepositsActionsEnable.config.isDepositsConvertToOrderEnable ?
                  <Button disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo} onClick={() => updateDepositToOrder()} className="bg-green-700 border-green-700 h-8 text-white font-semibold rounded-md">Convert To Order</Button>
                  : null
              ) : null}
              {loading ? (
                <div className="mb-8 ml-4">
                  <Loader />
                </div>
              ) : null}
              {/* {hidecancel ? " " : } */}
              {tableItemData?.length > 0 &&
                !hidecancel &&
                ApiData?.depositStatus !== DepositStatus.CLOSED ? (
                <div className="justify-end float-right md:flex md:items-center">
                  {/* (ApiData?.depositStatus === "" ||
                  ApiData?.depositStatus === DepositStatus.DEPOSITED) ||  */}
                  {
                    (ApiData?.depositStatus === null || ApiData?.depositStatus === "" || ApiData?.depositStatus === DepositStatus?.NEW ||
                      ApiData?.depositStatus === DepositStatus.DEPOSITED || (ApiData?.depositStatus === DepositStatus.PARTIALLY_CONVERTED && (Number(ApiData?.totalAmount) - Number(ApiData?.paidAmount)) > 0)) && ApiData?.totalAmount !== ApiData?.paidAmount ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min={0}
                          value={partialAmount}
                          placeholder="Enter Deposit Amount: "
                          className="mx-2 w-48 rounded-md h-8"
                          onChange={(e) => {
                            partialAmountChange(e);
                          }}
                        />
                        {disableCheckoutBtn == false && oneHubUserPreferences?.preferenceInfo.deposits.isDepositsActionsEnable.config.isDepositsCheckoutEnable ?
                          <Button onClick={callingCheckout} disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo} className="bg-blue-700 rounded-md border-blue-700 text-white">Checkout</Button>
                          : null}
                      </div>
                    ) : null}
                </div>
              ) : null}

              <div className="flex items-center gap-2">
                {(ApiData?.depositStatus === DepositStatus?.DEPOSITED ||
                  ApiData?.depositStatus === DepositStatus?.PARTIALLY_CONVERTED || ApiData?.depositStatus === DepositStatus?.CONVERTED) &&
                  !hidecancel ? (
                  (ApiData?.convertedInfo?.length > 0 && tableItemData?.[0]?.itemType === Sku_Type?.PACKAGE) ? null :
                    oneHubUserPreferences?.preferenceInfo?.deposits?.isDepositsActionsEnable?.config?.isDepositsCancelEnable ?
                      <Button onClick={cancelbillHandler} disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo} className="text-white bg-red-500 h-8 rounded-md border-red-500">Cancel</Button>
                      : null
                ) : null}
                {/* {console.log(ApiData, "setHideCancelsetHideCancel")} */}


                {oneHubUserPreferences?.preferenceInfo?.approvals?.config?.isApprovalResetEnable && (hidecancel || ApiData?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS) ? (
                  <Button disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo} onClick={() => approvalReset()} className="text-red-500 text-md font-semibold rounded-md border-red-500 shadow-md bg-transparent hover:border-red-500">Reset</Button>
                ) : null}

                {hidecancel && (
                  <Button className="text-blue-500 border-blue-500 text-md font-semibold shadow-md rounded-md" disabled={facilityInfo?.isActive === false || facilityInfo?.isDeleted === true || !facilityInfo} onClick={(e) => ReviewButtonHandler()}>Review</Button>
                )}
                {ApiData?.depositStatus === DepositStatus?.CANCELLED ? (
                  <Button className="text-white bg-blue-700 border-blue-700 rounded-md" onClick={(e) => openCreditNoteHandler()}>Refund Receipt</Button>
                  // <button
                  //   className="inline-flex items-center px-2 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  //   type="submit"
                  //   onClick={(e) => openCreditNoteHandler()}
                  // >
                  //   Refund Receipt
                  // </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <div>
          <CreditNoteModel
            title="AddItem"
            onClose={() => setCreditNoteModelPopup(false)}
            show={creditNoteModelPopup}
          >
            <EachCreditNote creditNote={creditNote} />
          </CreditNoteModel>

          <CancelRemarksDialogBox
            hidecancel={hidecancel}
            setHideCancel={setHideCancel}
            openCancelRemarks={openCancelRemarks}
            setOpenCancelRemarks={setOpenCancelRemarks}
            ApiData={ApiData}
            setApiSchemaData={setApiSchemaData}
            cancelPackage={cancelPackage}
            reason={reason}
            setReason={setReason}
            depositStatusValue={depositStatusValue}

          />
        </div>
      </div>
    </>
  );
};
export default BillActionCenter;
