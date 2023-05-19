import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import { CheckIcon } from "@heroicons/react/outline";
import { useAppSelector } from "../../redux/hooks";
import checkoutService from "../../services/checkout.service";
import patientDepositService from "../../services/patientDeposit.service";
import Router from "next/router";
import AlertMesseages from "./AlertMesseages";
import PatientDepositHistory from "./PatientDepositHistory";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { TransactionSource } from "../../models/MedexOrder";
import PatientDepositDialog from "./patientDepositDialog";

const PatientDeposit = ({ medexUser }: any) => {
  //   console.log("ooooooooo", medexUser);
  //===============State Declaration Starts ==================//

  const [patientDepositTransferAmount, setPatientDepositTransferAmount] =
    useState<any>();
  // const [flag, setFalg] = useState(false);
  const [flagForAmount, setFalgForAmount] = useState(false);
  const [patientDepositData, setPatientDepositData] = useState<any>();
  const [open, setOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [patientAppUserId, setPatientAppUserId] = useState<any>();
  const [loading, setLoading] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [depositLimit, setDepositLimit] = useState(0);
  const [openDialogBox, setOpenDialogBox] = useState(false);
  const [reason, setReason] = useState("");
  const [refundAmount, setRefundAmount] = useState(0)
  //===============State Declaration Ends ==================//

  const router = useRouter();

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  console.log(loggedInUser, "loggedInUserloggedInUser11111");

  const amountValidationHandler = async (e: any) => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid) {
      if (e.target.value != "") {
        if (
          Number(e.target.value) <= (depositLimit ? Number(depositLimit) : 0)
        ) {
          setPatientDepositTransferAmount(e.target.value);
        } else {
          setShowAlert(true);
          setAlertMessage(
            `Deposit Amount should not be greater then ${
              depositLimit ? depositLimit : 0
            }`
          );
        }
      } else {
        setPatientDepositTransferAmount(e.target.value);
      }
    }
    // alert(`${e.target.value}-${e.max}`);
  };
  const refundAmountHandler = (e: any) => {
    var regex = /^[0-9]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid) {
        if (e.target.value != "") {
          if (Number(e.target.value <= patientDepositData?.data?.singlePatientDepositData?.totalBalance)){
            console.log("amount deppp", e.target.value)
            setRefundAmount(e.target.value)
          }
          else{
            setShowAlert(true)
            setAlertMessage("Refund Amount should not be greater than Total Balance")
          }
        }
        else{
            setRefundAmount(e.target.value)
        }
    }
  }
  //===============getting patient deposit data and patient Data  Handler Fucntion Starts {Running in UseEffect} ==================//
  const patientDepositHandler = async () => {
    if (medexUser?.appUserId) {
      const patientDeposit: any =
        await patientDepositService.getPatientDepositByAppUserId(
          medexUser?.appUserId
        );
      setPatientAppUserId(medexUser?.appUserId);
      setPatientDepositData(patientDeposit);
    }

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.DEPOSIT_LIMIT
      );
      setDepositLimit(() => scopesFromPreference?.[0]?.preferenceInfo?.limit);
    }
  };
  //===============getting patient deposit data and patient Data  Handler Fucntion Ends ==================//

  //===============Creating new patient deposit  Handler Fucntion Starts ==================//
  const createPatientDepositHandler = async () => {
    const patientDepositFilter: any = await patientDepositService
      .getPatientDepositByAppUserId(medexUser?.appUserId)
      .then((res: any) => {});

    if (
      patientDepositFilter?.data?.singlePatientDepositData === null ||
      patientDepositFilter?.data?.singlePatientDepositData === undefined
    ) {
      try {
        const patientAddress = {
          address: medexUser?.appUserInfo?.address
            ? medexUser?.appUserInfo?.address
            : medexUser?.appUserInfo?.temporaryAddress?.address,
        };

        const createPatientDepositObj = {
          clientId: loggedInUser?.clientId,
          customerInfo: {
            medexUID: medexUser?.medexUID,
            appUserId: medexUser?.appUserId,
            appUserDisplayId: medexUser?.appUserDisplayId,
            fullName: `${medexUser?.appUserInfo?.firstName} ${medexUser?.appUserInfo?.lastName}`,
            age: medexUser?.appUserInfo?.age,
            gender: medexUser?.appUserInfo?.gender,
            email: medexUser?.appUserInfo?.email,
            phone: Number(medexUser?.appUserInfo?.mobileNumber),
            address: patientAddress,
            prismUHID: medexUser?.prismUHID,
            dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,
          },
          transactionType: "credit",
          transactionAmount: 0,
        };
        console.log(
          "PatientDepositObj data",
          createPatientDepositObj,
          medexUser
        );
        await patientDepositService.createPatientDeposit(
          createPatientDepositObj
        );
        setSuccessMessage("Deposit Created Succesfully");
        setOpen(true);
      } catch (error) {
        console.log(`Error${error}`);
      }
    }
  };
  //===============Creating new patient deposit Handler Fucntion Ends ==================//
  //===============RazoPay Payment integration  Hanlder   Starts ==================//

  const PatientDepositDetails = [
    {
      itemId:
        patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
      itemCode:
        patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
      mobile: medexUser?.appUserInfo?.mobileNumber,
      email: medexUser?.appUserInfo?.email,
      itemName: "recharge",
      amountInPaise: patientDepositTransferAmount * 100,
      price: patientDepositTransferAmount,
      netValue: patientDepositTransferAmount,
      quantity: 1,
    },
  ];

  const paymentOrderCreate = {
    clientId: medexUser?.appUserId,
    facilityInfo: loggedInUser?.decodedTokenInfo?.facility,
    transactionSource: TransactionSource?.PATIENT_DEPOSIT,
    orderRefId:
      patientDepositData?.data?.singlePatientDepositData?.patientDepositId,
    lineItems: PatientDepositDetails,
    successCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
    failureCallback: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/customer/${medexUser?.medexUID}`,
    webhookUrl: patientDepositService.successCallBackWebHook(),
    customerInfo: {
      customerId: medexUser?.appUserId,
      firstName: medexUser?.appUserInfo?.firstName,
      lastName: medexUser?.appUserInfo?.lastName,
      email: medexUser?.appUserInfo?.email,
      phoneNumber: medexUser?.appUserInfo?.mobileNumber,
    },
    checkoutAmount: patientDepositTransferAmount * 100,
    checkoutStatus: "initiated",
    isAllowPartialPayment: false,
    totalDisocuntAmount: 0,
    totalGstAmount: 0,
  };

  const createPaymentOrder = async () => {
    setLoading(true);
    //checkout will get created
    console.log(paymentOrderCreate, "paymentOrdercreateobject");
    checkoutService.paymentCheckoutCreate(paymentOrderCreate).then((res) => {
      if (res?.data?.checkoutId) {
        if (res?.data?.checkoutId) {
          let razorpayLink = checkoutService.connectRazorpaygateway(
            res?.data?.checkoutId,
            medexUser?.appUserInfo?.mobileNumber,
            medexUser?.appUserInfo?.email,
            medexUser?.appUserId,
            patientAppUserId
          );
          router.push(razorpayLink);
        }
      }
    });
    setLoading(false);
  };
  //===============RazoPay Payment integration  Hanlder   Ends ==================//
  //===============patient deposit Add Money Handler Fucntion Starts ==================//
  const patientDepositRechargehandler = async () => {
    if (patientDepositTransferAmount > 0) {
      createPaymentOrder();
    } else {
      setShowAlert(true);
      setAlertMessage("Add Money Before You Proceed For Checkout");
    }
  };

  const routeHandler = () => {
    Router.push({
      pathname: "../billing/patientDepositHistory/",
      query: { appUserId: medexUser?.appUserId },
    });
  };

  useEffect(() => {
    patientDepositHandler();
  }, [medexUser, open]);

  const refundHandler = async () => {

    if (reason!= "" && refundAmount <= patientDepositData?.data?.singlePatientDepositData?.totalBalance){
      patientDepositData.data.singlePatientDepositData.transactionAmount = (Number(refundAmount) * 100)
      patientDepositData.data.singlePatientDepositData.transactionType = "debit"
      patientDepositData.data.singlePatientDepositData.refundReason = reason
      setPatientDepositData(() => patientDepositData)
      await patientDepositService?.createPatientDeposit(patientDepositData?.data?.singlePatientDepositData)
      console.log("while refund deposit", reason,refundAmount, patientDepositData.data.singlePatientDepositData);
      setOpenDialogBox(false)
      patientDepositHandler()
    }
    else {
      setShowAlert(true)
      setAlertMessage("Please enter all details accordignly")
    }
     
  };

  return (
    <>
      <div>
        {medexUser?.deactivatedInfo ? null : (
          <div className=" flex">
            {patientDepositData?.data?.singlePatientDepositData !== null ? (
              <div className="flex w-full justify-between">
                <div className="flex">
                  <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-80 mr-3 ml-2">
                    <div className="grid grid-cols-1 my-2">
                      <div className="flex  ">
                        <div className="flex mx-1">
                          <p className="mr-2 self-center">
                            Patient Deposit Balance :
                          </p>
                          <p className="self-center font-bold">
                            {patientDepositData?.data?.singlePatientDepositData
                              ?.totalBalance / 100}
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>

                  <div className="flex">
                    <section className="bg-white shadow overflow-hidden sm:rounded-lg p-5 mt-3 w-[25rem] flex">
                      <div className="grid grid-cols-1 ">
                        <div className="flex ">
                          <input
                            type="number"
                            name="amount"
                            value={patientDepositTransferAmount}
                            id="amount"
                            min="0"
                            max={depositLimit}
                            maxLength={8}
                            onChange={(e) => amountValidationHandler(e)}
                            className="shadow-sm mr-3 focus:ring-indigo-500 focus:border-indigo-500 block w-[14rem] sm:text-sm border-gray-300 rounded-md"
                            placeholder="Amount"
                          />
                        </div>
                      </div>
                      <div className="flex items-center">
                        <button
                          onClick={patientDepositRechargehandler}
                          type="button"
                          className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                        >
                          Add Money
                        </button>
                      </div>
                    </section>
                    <div className="pt-2 mt-6">
                      <button
                        type="button"
                        onClick={() => setOpenDialogBox(true)}
                        className="ml-2 text-center inline-flex items-center rounded-md border border-primary-300 bg-primary-500 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                      >
                        Refund
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className=" mt-2  ml-4 pl-2">
                {/*<p className="my-2 text-gray-500">User Don't Have A deposit. Want To Create One ?</p>*/}
                <button
                  onClick={createPatientDepositHandler}
                  type="button"
                  className="ml-2 inline-flex items-center px-3 py-3 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Create Patient Deposit
                </button>
              </div>
            )}
          </div>
        )}

        <Transition.Root show={open} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={setOpen}>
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
                  <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
                    <div>
                      <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                        <CheckIcon
                          className="h-6 w-6 text-green-600"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="mt-3 text-center sm:mt-5">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-medium text-gray-900"
                        >
                          {successMessage}
                        </Dialog.Title>
                        {successMessage === "Payment Success!" ? (
                          <div className="mt-2 flex text-center justify-center">
                            <p className="text-sm text-gray-500">
                              Transferred Amount :{" "}
                              {patientDepositTransferAmount}
                            </p>
                          </div>
                        ) : (
                          ""
                        )}
                      </div>
                    </div>
                    <div className="mt-5 sm:mt-6">
                      <button
                        type="button"
                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                        onClick={() => setOpen(false)}
                      >
                        Close
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition.Root>

        <PatientDepositHistory appUserId={medexUser?.appUserId} />

        <AlertMesseages
          open={showAlert}
          setOpen={setShowAlert}
          message={alertMessage}
        />
        <PatientDepositDialog
          openDialogBox={openDialogBox}
          setOpenDialogBox={setOpenDialogBox}
          reason={reason}
          setReason={setReason}
          patientDepositData={patientDepositData}
          setPatientDepositData={setPatientDepositData}
          refundAmount = {refundAmount}
          setRefundAmount = {setRefundAmount}
          refundAmountHandler = {refundAmountHandler}
          refundHandler={refundHandler}
        />
      </div>
    </>
  );
};
export default PatientDeposit;
