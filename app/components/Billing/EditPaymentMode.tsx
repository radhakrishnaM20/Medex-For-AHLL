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

const EditPaymentModeComponent = (props: any) => {
  const router: NextRouter = useRouter();
  const { isOpen, setIsOpen, apiSchemaData } = props;
  // state variables
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const getScopes = useAppSelector((state: RootState) => state.preferences);
  // component variables
  const [inputVals, setInputVals] = useState<any>({
    paymentMode: "",
    referenceNo: null,
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [options, setOptions] = useState<any[]>([]);
  const [alertMessageStatus, setAlertMessageStatus] = useState<any>({
    paymentMode: false,
    referenceNo: false
  });
  const [alertMessage, setAlertMessage] = useState<any>({
    paymentMode: null,
    referenceNo: null
  });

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

  async function updatePayment() {
    try {
      let orderId: string = apiSchemaData.orderId;
      let resultInfo: any = await ordersService.getOrderByOrderId(orderId, decodedTokenInfo.facility.facilityId);
      let data: any = resultInfo.data.order;
      let changeLogText: string = "";
      let paymentsInfo: any[] = [ ...data.payments ];
      paymentsInfo = paymentsInfo.map((item: any) => {
        if (item.paymentId === isOpen.activePayment.paymentId) {
          changeLogText = `Payment mode for ${item.paymentId} changed from ${item.paymentGateway} to ${returnPaymentType(inputVals.paymentMode)}`;
          return { ...item, paymentGateway: returnPaymentType(inputVals.paymentMode), paymentMethod: returnPaymentType(inputVals.paymentMode), gatewayReferenceNo: inputVals.referenceNo === null ? uuidv4() : inputVals.referenceNo };
        } else {
          return { ...item };
        }
      });
      data = {
        changelog: [...data.changelog, { status: "Payment mode updated", updatedAt: moment().unix(), updatedBy: decodedTokenInfo.sub, emailId: decodedTokenInfo.email, remarks: changeLogText }],
        payments: [...paymentsInfo]
      };
      let result: any = await ordersService.updatePaymentMode(orderId, {order: data});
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
            setAlertMessage((prevVal: any) => ({ ...prevVal, referenceNo: null }));
            setAlertMessageStatus((prevVal: any) => ({ ...prevVal, referenceNo: false }));
            await updatePayment();
          }
        } else {
          setAlertMessageStatus((prevVal: any) => ({ ...prevVal, paymentMode: false }));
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
        <div className="flex flex-col gap-2">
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
          <div className="flex flex-col items-start">
            <div className="grid grid-cols-2 gap-4 pt-1 w-full">
              <div className="flex flex-col items-start">
                <label>
                  New Payment Mode <span className="text-red-500">*</span>
                </label>
                <select
                  name="paymentMode"
                  className="rounded-md border-gray-300 w-full"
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
              { inputVals.paymentMode !== "cash" && <div className="flex flex-col items-start">
                <label>
                  Reference No <span className="text-red-500">*</span>
                </label>
                <input
                  maxLength={40}
                  type="text"
                  pattern="/^[0-9]+$/"
                  value={inputVals.referenceNo}
                  name="referenceNo"
                  onChange={(e: any) => handleInputVal(e)}
                  className="rounded-md border-gray-300 w-full"
                  placeholder="Enter Reference No"
                />
                <small className="text-red-500">{alertMessage.referenceNo}</small>
              </div>}
            </div>
          </div>
        </div>
      </DialogModal>
    </>
  );
};

export default EditPaymentModeComponent;
