import { useEffect, useState } from "react";

import DialogModal from "../Utility/DialogModal";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";
import { returnPaymentType, snakeToCamelWithSpaces } from "../../utilities/commons";
import ordersService from "../../services/orders.service";
import { v4 as uuidv4 } from "uuid";
import moment from "moment";
import { NextRouter, useRouter } from "next/router";
import PharmacyOrdersService from "../../services/pharmacyOrders.service";

const defauiltErr = { paymentMode: false,
  referenceNo: false,
  bankName: false,
  cardType: false,
  cardNumber: false };

const EditPaymentModeComponent = (props: any) => {
  const router: NextRouter = useRouter();
  const { isOpen, setIsOpen, apiSchemaData } = props;
  // state variables
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const pharmacyOrdersService = new PharmacyOrdersService();
  const [inputVals, setInputVals] = useState<any>({
    paymentMode: "",
    referenceNo: null,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [options, setOptions] = useState<any[]>([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState<any>({
    paymentMode: false,
    referenceNo: false,
    bankName: false,
    cardType: false,
    cardNumber: false
  });
  const [alertMessage, setAlertMessage] = useState<any>({
    paymentMode: null,
    referenceNo: null,
    bankName: null,
    cardType: null,
    cardNumber: null
  });

  const cardOptions: string[] = ["VISA", "MASTERCARD", "RUPAY"];
  const bankNameOptions: string[] = ["SBI", "ICICI", "HDFC", "IDFC", "PAYMENT GATEWAY", "OTHERS"];

  useEffect(() => {
    setInputVals({ paymentMode: "", referenceNo: null });
    if (getScopes) {
      let paymentPreferences: any[] = getScopes.filter(
        (preferences: any) =>
          preferences.preferenceType === PREFERENCE_TYPES?.PAYMENT_MODES
      );
      let availableModes: any[] =
        paymentPreferences[0]?.preferenceInfo?.gateways.filter(
          (item: any) => item.isEnabled
        );
      availableModes = availableModes.filter(
        (item: any) =>
          !isOpen?.activePayment?.paymentMethod?.includes(
            snakeToCamelWithSpaces(item?.gatewayName)
          )
      );
      availableModes = availableModes.filter((item: any) => !(item.gatewayName === "patient_deposit" || item.gatewayName === "one_apollo"));
      setOptions(availableModes);
    }
  }, [isOpen]);

  function handleInputVal(e: any) {
    const { name, value } = e.target;
    setInputVals((prevVal: any) => ({
      ...prevVal,
      [name]: value,
    }));
    setAlertMessageStatus({paymentMode: false, referenceNo: false});
  }

  function handleCardno(e: any) {
    // Remove non-numeric characters from the input value
    const numericValue = e.target.value.replace(/\D/g, '');
    // Update the state only if the resulting value is numeric
    if (/^[0-9]*$/.test(numericValue)) {
      setInputVals((prevVal: any) => ({
        ...prevVal,
        "cardNumber": numericValue,
      }));
    }
  }

  async function updatePayment() {
    try {
      let orderId: string = apiSchemaData.orderId;
      let resultInfo: any = await ordersService.getOrderByOrderId(orderId, decodedTokenInfo.facility.facilityId);
      let data: any = resultInfo.data.order;
      if (data === null) {
        let response: any = await pharmacyOrdersService.getOrders({ orderId: orderId });
        data = response;
      };
      let changeLogText: string = "";
      let paymentsInfo: any[] = [ ...data.payments ];
      paymentsInfo = paymentsInfo.map((item: any) => {
        if (item.paymentId === isOpen.activePayment.paymentId) {
          changeLogText = `Payment mode for ${item.paymentId} changed from ${item.paymentGateway} to ${returnPaymentType(inputVals.paymentMode)}`;
          if (inputVals.paymentMode.includes("upi") || inputVals?.paymentMode.includes("neft")) {
            return { ...item, paymentGateway: returnPaymentType(inputVals.paymentMode), paymentMethod: returnPaymentType(inputVals.paymentMode), gatewayReferenceNo: inputVals.referenceNo === null ? uuidv4() : inputVals.referenceNo, additionalInfo: { bankName: inputVals.bankName } };
          } else if (inputVals.paymentMode.includes("card")) {
            return { ...item, paymentGateway: returnPaymentType(inputVals.paymentMode), paymentMethod: returnPaymentType(inputVals.paymentMode), gatewayReferenceNo: inputVals.referenceNo === null ? uuidv4() : inputVals.referenceNo, additionalInfo: { cardType: inputVals.cardType, cardNumber: inputVals.cardNumber } };
          } else {
            return { ...item, paymentGateway: returnPaymentType(inputVals.paymentMode), paymentMethod: returnPaymentType(inputVals.paymentMode), gatewayReferenceNo: inputVals.referenceNo === null ? uuidv4() : inputVals.referenceNo };
          }
        } else {
          return { ...item };
        }
      });
      let payload = {
        "metaInfo.updatedAt": moment().tz('Asia/Kolkata').unix(),
        changelog: [...data.changelog, { status: "Payment mode updated", updatedAt: moment().tz('Asia/Kolkata').unix(), updatedBy: decodedTokenInfo.sub, emailId: decodedTokenInfo.email, remarks: changeLogText }],
        payments: [...paymentsInfo]
      };
      let result: any;
      if (data.orderType.includes("pharmacy")) {
        result = await pharmacyOrdersService.updateOrder(payload, orderId);
      } else {
        result = await ordersService.updatePaymentMode(orderId, {order: payload});
      }
      if (result) {
        setIsOpen({
          isOpen: false,
          activePayment: {}
        });
        router.reload();
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  async function handleSave() {
    try {
      
      if (inputVals.paymentMode === null || inputVals.paymentMode === "") {
        setAlertMessage((prevVal: any) => ({ ...prevVal, paymentMode: "Payment Mode is required" }));
        setAlertMessageStatus((prevVal: any) => ({ ...prevVal, paymentMode: true }));
      } else {
        setAlertMessage((prevVal: any) => ({ ...prevVal, paymentMode: null }));
        setAlertMessageStatus((prevVal: any) => ({ ...prevVal, paymentMode: false }));
        if (inputVals.paymentMode !== "cash") {
          if (inputVals.referenceNo === null || inputVals.referenceNo === "") {
            setAlertMessage((prevVal: any) => ({ ...prevVal, referenceNo: "Reference No is required." }));
            setAlertMessageStatus((prevVal: any) => ({ ...prevVal, referenceNo: true }));
            return;
          } else {
            if (inputVals?.paymentMode.includes("upi") || inputVals?.paymentMode.includes("neft")) {
              if (inputVals?.bankName === undefined || inputVals?.bankName === "") {
                setAlertMessage((prevVal: any) => ({ ...prevVal, bankName: "Bank Name is required." }));
                setAlertMessageStatus((prevVal: any) => ({ ...prevVal, bankName: true }));
                return;
              } else {
                setAlertMessage((prevVal: any) => ({ ...prevVal, bankName: null }));
                setAlertMessageStatus((prevVal: any) => ({ ...defauiltErr}));
                
                await updatePayment();
              }
            } else if (inputVals?.paymentMode.includes("card")) {
              if ((inputVals?.cardType === "" || inputVals?.cardType === undefined) ||  (inputVals?.cardNumber === "" || inputVals?.cardNumber === undefined)) {
                setAlertMessage((prevVal: any) => ({ ...prevVal, cardType: "Card details are required.", cardNumber: "Card details are required." }));
                setAlertMessageStatus((prevVal: any) => ({ ...prevVal, cardType: true, cardNumber: true }));
                return;
              } else {
                setAlertMessage((prevVal: any) => ({ ...prevVal, cardType: null, cardNumber: null }));
                setAlertMessageStatus((prevVal: any) => ({ ...defauiltErr }));
                
                await updatePayment();
              }
            } else {
              setAlertMessage((prevVal: any) => ({ ...prevVal, referenceNo: null }));
              setAlertMessageStatus((prevVal: any) => ({ ...defauiltErr }));
              
              await updatePayment();
            }
          }
        } else {
          setAlertMessageStatus((prevVal: any) => ({ ...defauiltErr }));
          
          await updatePayment();
        }
      }
      
    } catch (error: any) {
      console.error(error);
    }
  }

  return (
    <>
      <DialogModal
        isOpen={isOpen.isOpen}
        onClose={() =>
          setIsOpen({
            isOpen: false,
            activePayment: {},
          })
        }
        OKlabelName="UPDATE"
        title="Edit Payment Mode"
        isLoading={false}
        onOk={() => handleSave()}
        showOkButton={true}
      >
        <div className="flex flex-col gap-2 h-max">
          <div className="flex flex-col items-start gap-1">
            <div>
              Current Payment Mode:{" "}
              <span className="font-bold">
                {isOpen?.activePayment?.paymentMethod}
              </span>
            </div>
            {isOpen?.activePayment?.paymentMethod !== "Cash" && (
              <div>
                Reference No:{" "}
                <span className="font-bold">
                  {isOpen?.activePayment?.gatewayReferenceNo}
                </span>
              </div>
            )}
          </div>
          <div className="flex flex-col">
              <div className="flex flex-col items-start mb-4">
                <label>
                  New Payment Mode <span className="text-red-500">*</span>
                </label>
                <select
                  name="paymentMode"
                  className="rounded-md border-gray-300"
                  onChange={(e: any) => handleInputVal(e)}
                  value={inputVals.paymentMode}
                >
                  <option value={""}>Select New Payment Mode</option>
                  {options.map((item: any) => (
                    <option key={item?.gatewayName} value={item?.gatewayName}>
                      {snakeToCamelWithSpaces(item?.gatewayName)}
                    </option>
                  ))}
                </select>
                <small className="text-red-500">{alertMessage.paymentMode}</small>
              </div>
              { inputVals.paymentMode !== "cash" && 
              <div className="grid grid-cols-2 gap-4 mb-4">
                { inputVals?.paymentMode.includes("card") && <>
                  <div className="flex flex-col items-start">
                    <label htmlFor="cardNumber">Credit Card No. <span className="text-red-500">*</span></label>
                    <input value={inputVals?.cardNumber} placeholder="Enter Last 4 digits" maxLength={4} type="text" onChange={(e: any) => handleCardno(e)} className="rounded-md border-gray-300 w-full" id="cardNumber" />
                    <small className="text-red-500">{alertMessage.cardNumber}</small>
                  </div>
                  <div className="flex flex-col items-start">
                    <label htmlFor="cardType">Credit Card Type <span className="text-red-500">*</span></label>
                    <select name="cardType" value={inputVals?.cardType} placeholder="Enter Last 4 digits" onChange={(e: any) => handleInputVal(e)} className="rounded-md border-gray-300 w-full" id="cardType" >
                      <option value={""}>Select Card Type</option>
                      {
                        cardOptions.map((item: string, index: number) => (
                          <option value={item} key={`${item}__${index}`}>{item}</option>
                        ))
                      }
                    </select>
                    <small className="text-red-500">{alertMessage.cardType}</small>
                  </div>
                </>}
                {
                 (inputVals?.paymentMode.includes("upi") || inputVals?.paymentMode.includes("neft")) && 
                  <div className="flex flex-col items-start">
                    <label htmlFor="bankName">Bank Name<span className="text-red-500">*</span></label>
                    <select value={inputVals?.bankName} name="bankName" onChange={(e: any) => handleInputVal(e)} className="rounded-md border-gray-300 w-full" id="bankName">
                      <option value={""}>Select Bank Name</option>
                      {
                        bankNameOptions.map((item: string, index: number) => (
                          <option value={item} key={`${item}__${index}`}>{item}</option>
                        ))
                      }
                    </select>
                    <small className="text-red-500">{alertMessage.bankName}</small>
                  </div>
                }
                <div className="flex flex-col items-start">
                  <label htmlFor="referenceNo">
                    Reference No <span className="text-red-500">*</span>
                  </label>
                  <input
                    maxLength={40}
                    id="referenceNo"
                    type="text"
                    pattern="/^[0-9]+$/"
                    value={inputVals.referenceNo}
                    name="referenceNo"
                    onChange={(e: any) => handleInputVal(e)}
                    className="rounded-md border-gray-300 w-full"
                    placeholder="Enter Reference No"
                  />
                  <small className="text-red-500">{alertMessage.referenceNo}</small>
                </div>
              </div>
              }
          </div>
        </div>
      </DialogModal>
    </>
  );
};

export default EditPaymentModeComponent;
