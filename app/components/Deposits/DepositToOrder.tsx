//@ts-nocheck
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import DepositItemsList from "../Deposits/DepositItemList";
import Reffered from "../Deposits/Reffered";
import DepositBillTotal from "../Deposits/DepositBillTotal";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import * as moment from "moment";
import depositservice from "../../services/deposit.service";
import AHLLBilling from "../../services/ahllbilling.service";
import { ordersSchema } from "../../schemaFiles/orders";

export default function Deposits() {
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const router = useRouter();
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = ordersSchema;

  const getDeposit = async () => {
    let depositSku: any = []

   
      const medexDeposit: any = await depositservice
        .getDepositsByDepositId(depositId)
        .then((res) => {
          console.log(res?.data?.depositData, `medexDeposit`);
          depositSchemaFormat.orderId = null,
          depositSchemaFormat.orderType = "retail",
          depositSchemaFormat.status = "closed",
            (depositSchemaFormat.clientId = loggedInUser?.appId),
            (depositSchemaFormat.customerInfo.medexUid =
              res?.data?.depositData?.customerInfo?.medexUid),
            (depositSchemaFormat.customerInfo.appUserId =
              res?.data?.depositData?.customerInfo?.appUserId),
            (depositSchemaFormat.customerInfo.appUserDisplayId =
              res?.data?.depositData?.customerInfo?.appUserDisplayId),
            (depositSchemaFormat.customerInfo.fullName =
              res?.data?.depositData?.customerInfo?.fullName),
            (depositSchemaFormat.customerInfo.age =
              res?.data?.depositData?.customerInfo?.age),
            (depositSchemaFormat.customerInfo.gender =
              res?.data?.depositData?.customerInfo?.gender),
            (depositSchemaFormat.customerInfo.email =
              res?.data?.depositData?.customerInfo?.email),
            (depositSchemaFormat.customerInfo.phone =
              res?.data?.depositData?.customerInfo?.phone),
            (depositSchemaFormat.customerInfo.address =
              res?.data?.depositData?.customerInfo?.address),

            (depositSchemaFormat.referralInfo.referrerTypeId =
              res?.data?.depositData?.referralInfo?.referrerTypeId),
            (depositSchemaFormat.referralInfo.referrerType =
              res?.data?.depositData?.referralInfo?.referrerType),
            (depositSchemaFormat.referralInfo.referrerId =
              res?.data?.depositData?.referralInfo?.referrerId),
            (depositSchemaFormat.referralInfo.referrerName =
              res?.data?.depositData?.referralInfo?.referrerName),
            (depositSchemaFormat.lineItems = tableItemData),
            (depositSchemaFormat.payments = ""),

            (depositSchemaFormat.cancelInfo.cancelledAt =
              res?.data?.depositData?.cancelInfo.cancelledAt),
            (depositSchemaFormat.cancelInfo.cancelledBy =
              res?.data?.depositData?.cancelInfo.cancelledBy),
            (depositSchemaFormat.cancelInfo.description = ""),

            depositSchemaFormat.employerToPay = 0;
          depositSchemaFormat.customerToPay = 0;
          depositSchemaFormat.amountPaid = 0;
          (depositSchemaFormat.facilityInfo = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          });
          depositSchemaFormat.availableDeposit = res?.data?.depositData?.availableDeposit

          console.log(res?.data?.depositData, "depositschema format");

          res?.data?.depositData?.skus.map((contest: any) => {
            let lineItems = {
              itemId: contest?.itemId,
              quantity: 1,
              rateCardId: contest?.rateCardId,
              rateCardName: contest?.rateCardName,

              itemId: contest?.itemId,
              itemName: contest?.itemName,
              itemCode: contest?.itemCode,
              itemType: contest?.itemType,
              itemDescription: contest?.itemDescription,
              inclusions: [],
              unitPrice: contest?.unitPrice,

              price: contest?.unitPrice,
              group: contest?.group,
              subGroup: contest?.subGroup,
              // targetFacilityInfo: targetFacilityInfo,
              remarks: "",
              isCancelled: false,
              status: "", // will be added in fulfillments
              statusLog: []

            }
            depositSku.push(lineItems)
          })
          setTableItemData(depositSku);
          setApiSchemaData(depositSchemaFormat);

        });
    
  };

 

 

  const createOrder = () => {
   // console.log(apiSchemaData)
    
    AHLLBilling.createOrdersData(apiSchemaData).then((res) => {
      if (res?.data?.status == "Success") {
       
        let convertToOrder = {
          depositId: depositId,

          convertedInfo: {
            convertedAt: "",
            convertedBy: "",
            convertedOrderId: res?.data?.orderId,
            convertedOrder: tableItemData,

          }
          
        }
      
        depositservice.depositToOrder(convertToOrder).then((res) => {
          if (res?.data?.status == "Success") {
            console.log(res)
          }
          else {
            setTitleDatavalue("Something went wrong");
            setOpen(true);
          }
        })
      }
    })

  }


  useEffect(() => {
    getDeposit();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  return (
    <>
      <BillCustomerInfo customerDetails={apiSchemaData} />
      <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />


      <DepositItemsList
        tableItemData={tableItemData}
        ApiData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        setTableItemData={setTableItemData}
        tableItemData={tableItemData}
        setHideCancel={setHideCancel}
        hidecancel={hidecancel}
      />

      <DepositBillTotal
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={tableItemData}
        hidecancel={hidecancel}
        ApiData={apiSchemaData}
      />

      <div className="float-right md:flex md:items-center md:justify-between">
        <div className=" mt-4 flex md:mt-0 md:ml-4">
          <button
            type="button"
            onClick={createOrder}
            className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >

            Create Order
          </button>
        </div>
      </div>
    </>
  );
}
