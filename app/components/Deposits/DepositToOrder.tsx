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
import { ordersSchema } from "../../schemaFiles/orders";
import DailogBox from "../Billing/DailogBox";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";

export default function Deposits() {
  const [apiSchemaData, setApiSchemaData] = useState({});
  const [tableItemData, setTableItemData] = useState([]);
  const [hidecancel, setHideCancel] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [apiData, setApiData] = useState();
  const [mappedItems, setMappedItems] = useState<any>();
  const [getDiscountStatus, setGetDiscountStatus] = useState(false);
  const [incAmt, setIncAmt] = useState(0);
  const [open, setOpen] = useState(false);
  const [incLineitems, setIncLineitems] = useState([]);
  const [defaultCheck, setDefaultCheck] = useState();
  const [ordersListFromChild, setOrdersListFromChild] = useState([]);
  const [selectedOrderItems, setSelectedOrderItems] = useState([]);
  const [listItems, setListItems] = useState([]);
  const [depositTotal, setDepositTotal] = useState(0);
  const [depositSkus, setDepositSkus] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };

  console.log(tableItemData, "table item data schema for tax");
  const router = useRouter();
  const depositId: any = router?.query?.depositId;
  const depositSchemaFormat = ordersSchema;
  console.log(
    depositSchemaFormat,
    "table item data schema for tax order Schema"
  );

  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );


  const getDeposit = async () => {
    let depositSku: any = [];

    const medexDeposit: any = await depositservice
      .getDepositsByDepositId(depositId)
      .then((res: any) => {
        setApiData(res?.data?.depositData);
        console.log(res?.data?.depositData, `medexDeposit`);
        (depositSchemaFormat.orderId = null),
          (depositSchemaFormat.orderType = MedexOrderType.RETAIL),
          (depositSchemaFormat.status = MedexOrderStatus.CLOSED),
          (depositSchemaFormat.clientId = loggedInUser?.appId),
          (depositSchemaFormat.customerInfo.medexUID =
            res?.data?.depositData?.customerInfo?.medexUID),
          (depositSchemaFormat.customerInfo.appUserId =
            res?.data?.depositData?.customerInfo?.appUserId),
          (depositSchemaFormat.customerInfo.appUserDisplayId =
            res?.data?.depositData?.customerInfo?.appUserDisplayId),
          (depositSchemaFormat.customerInfo.fullName =
            res?.data?.depositData?.customerInfo?.fullName),
          (depositSchemaFormat.customerInfo.dobInEpoch =
            res?.data?.depositData?.customerInfo?.dobInEpoch),
          (depositSchemaFormat.customerInfo.gender =
            res?.data?.depositData?.customerInfo?.gender),
          (depositSchemaFormat.customerInfo.email =
            res?.data?.depositData?.customerInfo?.email),
          (depositSchemaFormat.customerInfo.phone =
            res?.data?.depositData?.customerInfo?.phone),
          (depositSchemaFormat.customerInfo.address =
            res?.data?.depositData?.customerInfo?.address),
          (depositSchemaFormat.customerInfo.appUserInfo =
            res?.data?.depositData?.customerInfo?.appUserInfo),
          (depositSchemaFormat.referralInfo.referralId =
            res?.data?.depositData?.referralInfo?.referralId),
          (depositSchemaFormat.referralInfo.referralType =
            res?.data?.depositData?.referralInfo?.referralType),
          (depositSchemaFormat.referralInfo.referralName =
            res?.data?.depositData?.referralInfo?.referralName),
          (depositSchemaFormat.referralInfo.clientId =
            res?.data?.depositData?.referralInfo?.clientId),
          (depositSchemaFormat.referralInfo.referralTypeId =
            res?.data?.depositData?.referralInfo?.referralTypeId),
          (depositSchemaFormat.referralInfo.contactInfo.address =
            res?.data?.depositData?.referralInfo?.contactInfo?.address),
          (depositSchemaFormat.referralInfo.contactInfo.email =
            res?.data?.depositData?.referralInfo?.contactInfo?.email),
          (depositSchemaFormat.referralInfo.contactInfo.phoneNumber =
            res?.data?.depositData?.referralInfo?.contactInfo?.phoneNumber),
          (depositSchemaFormat.payments = ""),
          (depositSchemaFormat.cancelInfo.cancelledAt =
            res?.data?.depositData?.cancelInfo?.cancelledAt),
          (depositSchemaFormat.cancelInfo.cancelledBy =
            res?.data?.depositData?.cancelInfo?.cancelledBy),
          (depositSchemaFormat.cancelInfo.description = ""),
          (depositSchemaFormat.openInfo.openedAt = moment(new Date()).unix());
        // res?.data?.depositData?.openInfo?.openedAt);
        depositSchemaFormat.openInfo.openedBy = "";
        // res?.data?.depositData?.openInfo?.openedBy;
        depositSchemaFormat.openInfo.description = "";
        // res?.data?.depositData?.openInfo?.description;

        (depositSchemaFormat.employerInfo.documents =
          res?.data?.depositData?.employerInfo?.documents),
          (depositSchemaFormat.employerInfo.employerId =
            res?.data?.depositData?.employerInfo?.employerId),
          (depositSchemaFormat.employerInfo.employeeId =
            res?.data?.depositData?.employerInfo?.employeeId),
          (depositSchemaFormat.employerInfo.employerName =
            res?.data?.depositData?.employerInfo?.employerName),
          (depositSchemaFormat.employerInfo.employerAddress =
            res?.data?.depositData?.employerInfo?.employerAddress),
          (depositSchemaFormat.closedInfo.closedAt =
            res?.data?.depositData?.closedInfo?.closedAt);
        depositSchemaFormat.closedInfo.closedBy =
          res?.data?.depositData?.closedInfo?.closedBy;
        depositSchemaFormat.closedInfo.description =
          res?.data?.depositData?.closedInfo?.description;
        depositSchemaFormat.amount = res?.data?.depositData?.amount;

        depositSchemaFormat.convertedInfo =
          res?.data?.depositData?.convertedInfo;

        depositSchemaFormat.employerToPay = 0;
        depositSchemaFormat.customerToPay = 0;
        depositSchemaFormat.amountPaid = 0;
        depositSchemaFormat.facilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        depositSchemaFormat.availableDeposit =
          res?.data?.depositData?.availableDeposit;

        setDefaultCheck(res?.data?.depositData);
        setDepositSkus(res?.data?.depositData?.skus);
        res?.data?.depositData?.skus.map((contest: any) => {
          console.log(contest, "tableItemData?.[0]?.itemType");

          let lineItems = {
            checked: contest?.checked,
            itemId: contest?.itemId,
            quantity: contest?.quantity,
            rateCardId: contest?.rateCardId,
            rateCardName: contest?.rateCardName,
            departmentInfo: contest?.departmentInfo,
            itemId: contest?.itemId,
            itemName: contest?.itemName,
            itemCode: contest?.itemCode,
            itemDescription: contest?.itemDescription,
            inclusions: contest?.inclusions,
            unitPrice: contest?.unitPrice,
            serviceType: contest?.serviceType,
            price: Number(contest?.unitPrice),
            group: contest?.group,
            subGroup: contest?.subGroup,
            // discountInfo: contest?.discountInfo,
            // targetFacilityInfo: targetFacilityInfo,
            remarks: "",
            isCancelled: false,
            status: "", // will be added in fulfillments
            statusLog: [],
            //taxInfo: contest?.taxInfo,
            // taxGroupInfo: {
            //   taxGroupId: "",
            //   taxGroupName: "",
            // },
            taxGroupInfo: {
              taxGroupId: contest?.taxInfo
                ? contest?.taxInfo
                : contest?.taxGroup?.taxGroupId,
              taxGroupName: contest?.taxGroupName
                ? contest?.taxGroupName
                : contest?.taxGroup?.taxGroupName,
            },

            discountInfo: contest?.discountInfo,
            serviceStatus: "",
          };
          console.log(lineItems, "for checking quantity Line Items Data");

          depositSku.push(lineItems);

          // listItems.push(lineItems);
        }),
          console.log(res?.data?.depositData?.skus, "for checking quantity");
        // (depositSchemaFormat.lineItems = incLineitems),
        depositSchemaFormat["lineItems"] = depositSku;
        //  setApiSchemaData(depositSchemaFormat);
        setListItems(res?.data?.depositData?.skus);
        setTableItemData(depositSku);
      });
    console.log(tableItemData, "hhhhhhhh");

    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.BILLING);
      console.log(scopesFromPreference, " buttonss");
      setGetDiscountStatus(scopesFromPreference?.[0]?.preferenceInfo?.isDiscountEnabled)
    }
    // setGetDiscountStatus(
    //   (await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.BILLING))
    //     ?.preferenceInfo?.isDiscountEnabled
    // );
    // setEmailConfiguration(await iamService.getPreferenceByPreferenceType(PREFERENCE_TYPES.AHLL_APPROVAL_AUTHORITIES))

    setApiSchemaData(depositSchemaFormat);
  };
  console.log(apiSchemaData, "apiquantity check");

  const createOrder = () => {
    let newOrderItems = [];
    console.log(apiSchemaData.lineItems, "createOrder11");
    selectedOrderItems.map((orderItems: any) => {
      orderItems.netValue = orderItems?.netValue / orderItems?.quantity;
      orderItems.taxAfterDiscount =
        Number(orderItems?.taxAfterDiscount) / Number(orderItems?.quantity);
      orderItems.taxAmount = Number(orderItems.taxAmount) / Number(orderItems?.quantity);
      orderItems.totalAfterDiscount =
        Number(orderItems?.totalAfterDiscount) / Number(orderItems?.quantity);
      orderItems.quantity = 1;
    });
    console.log(selectedOrderItems, incLineitems, tableItemData, "createOrder");
    console.log(selectedOrderItems, "workk");

    tableItemData.map((tables) => {
      if (
        tables?.itemType === Sku_Type.PACKAGE ||
        tables?.skuType === Sku_Type.PACKAGE ||
        tables.inclusions.length > 0
      ) {
        if (selectedOrderItems.length > 0) {
          for (var j = 0; j < selectedOrderItems.length; j++) {
            let objSchema = {
              itemId: selectedOrderItems[j].skuId,
              itemName: selectedOrderItems[j].skuName,
              itemCode: selectedOrderItems[j].skuCode,
              itemDescription: selectedOrderItems[j].skuDescription,
              inclusions: selectedOrderItems[j].inclusions,
              serviceType: selectedOrderItems[j].serviceType,
              quantity: 1,
              unitPrice:
                selectedOrderItems[j].skuPrice /
                selectedOrderItems[j].skuQuantity,
              price: Number(
                selectedOrderItems[j].skuPrice /
                selectedOrderItems[j].skuQuantity
              ),
              group: selectedOrderItems[j].skuGroup?.skuGroupName,
              subGroup: selectedOrderItems[j].skuSubGroup?.skuSubGroupName,
              //  taxGroupInfo: selectedOrderItems[j].taxInfo,

              taxGroupInfo: {
                taxGroupId: selectedOrderItems[j].taxGroup?.taxGroupId
                  ? selectedOrderItems[j].taxGroup?.taxGroupId
                  : selectedOrderItems[j].taxGroupId,
                taxGroupName: selectedOrderItems[j].taxGroup?.taxGroupName
                  ? selectedOrderItems[j].taxGroup?.taxGroupName
                  : selectedOrderItems[j].taxGroupName,
              },
              // taxGroupInfo: {
              //   taxGroupId: selectedOrderItems[j].sku?.taxGroup?.taxGroupId
              //     ? selectedOrderItems[j]?.sku?.taxGroup?.taxGroupId
              //     : selectedOrderItems[j]?.taxGroup?.taxGroupId,
              //   taxGroupName: selectedOrderItems[j]?.sku?.taxGroup?.taxGroupName
              //     ? contest?.sku?.taxGroup?.taxGroupName
              //     : contest?.taxGroup?.taxGroupName,
              // },

              discountInfo: selectedOrderItems[j].discountInfo,
              // targetFacilityInfo: targetFacilityInfo,
              netValue: Number(
                selectedOrderItems[j].skuPrice /
                selectedOrderItems[j].skuQuantity
              ),
              totalAfterDiscount: Number(
                selectedOrderItems[j].skuPrice /
                selectedOrderItems[j].skuQuantity
              ),
              statusLog: [],
              remarks: "",
              status: "", // will be added in fulfillments
              isCancelled: false,
            };
            newOrderItems.push(objSchema);
          }
          console.log(newOrderItems, "apiSchemaData.lineItems");
        }
      } else {
        apiSchemaData.lineItems = selectedOrderItems;
      }
    });
    console.log(selectedOrderItems, "joooo");
    // console.log(apiSchemaData, "CHECKKKKK");
    apiSchemaData.lineItems =
      newOrderItems.length > 0 ? newOrderItems : apiSchemaData?.lineItems;
    let convertToOrder = {
      depositId: depositId,
      convertedInfo: {
        convertedAt: moment(new Date()).unix(),
        convertedBy: "",
        // orderId: res?.data?.orderId,
        convertedOrder:
          newOrderItems.length > 0 ? newOrderItems : apiSchemaData?.lineItems,
        //convertedOrder: apiSchemaData?.lineItems,
      },
      tableItemData: listItems,
      createOrder: apiSchemaData,
      //createOrder:apiSchemaData,
    };
    console.log(convertToOrder, "data while converting to order");

    depositservice.depositToOrder(convertToOrder).then((res) => {
      let orderId: any = res?.data?.data;
      console.log(res, `ressssssssss`);
      if (res?.data?.data?.status == "Unsuccessfull") {
        setTitleDatavalue(res?.data?.data?.message);
        setOpen(true);
      } else {
        // router.push("../billing/retailBill");
        console.log(res?.data?.depositToOrder, "api data for route");
        router.push({
          pathname: "../billing/retailBill",
          query: { orderId: orderId },
        });
      }
    });
  };
  const objPackageList: any = [];
  tableItemData?.map((items: any) => {
    const packageschema = {
      itemId: items?.itemId,
      itemName: items?.itemName,
      netValue: items?.unitPrice,
      quantity: items?.quantity,
    };
    objPackageList.push(packageschema);
  });

  const getInclusionsAmount = (amt, exists) => {
    if (exists) setIncAmt(amt);
    console.log("amount from incl", amt);
  };
  const getLineItems = (data) => {
    if (data.length > 0) {
      setIncLineitems(data);
    }
  };

  useEffect(() => {
    getDeposit();
  }, [router?.query?.depositId, getScopes?.length]);

  return (
    <>
      <div className="flex flex-col max-h-[51rem] overflow-y-auto ">
        <div>
          <DailogBox
            open={open}
            setOpen={setOpen}
            titleDataValue={titleDataValue}
          />
        </div>
        <div className="float-right md:flex md:items-center md:justify-end">
          <div className=" mt-12 flex md:mt-0 md:ml-8">
            {tableItemData?.[0]?.inclusions.length > 0 ||
              selectedOrderItems.length ? (
              oneHubUserPreferences?.preferenceInfo.deposits.isDepositsActionsEnable.config.isDepositscreateOrderEnable ?
                <button
                  type="button"
                  onClick={createOrder}
                  className="float inline-flex m-4 ml-10 p-4 items-center mx-4 px-4 py-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Create Order
                </button>
                : null
            ) : null}
          </div>
        </div>

        {/* <BillActionCenter
         proceedToCheckOut={proceedToCheckOut}
         createOrder={createOrder}
        /> */}
        <BillCustomerInfo customerDetails={apiSchemaData} />
        <Reffered ApiData={apiSchemaData} setApiSchemaData={setApiSchemaData} />

        <DepositItemsList
          ApiData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setHideCancel={setHideCancel}
          hidecancel={hidecancel}
          mappedItems={mappedItems}
          setMappedItems={setMappedItems}
          isDiscountEnabled={getDiscountStatus}
          getInclusionsAmount={getInclusionsAmount}
          getLineItems={getLineItems}
          defaultCheck={defaultCheck}
          incLineitems={incLineitems}
          setIncLineitems={setIncLineitems}
          selectedOrderItems={selectedOrderItems}
          setSelectedOrderItems={setSelectedOrderItems}
          // ordersList={ordersList}
          setOrdersListFromChild={setOrdersListFromChild}
          ordersListFromChild={ordersListFromChild}
          setDepositTotal={setDepositTotal}
        />

        <DepositBillTotal
          inclAmt={incAmt}
          apiSchemaData={apiSchemaData}
          setApiSchemaData={setApiSchemaData}
          tableItemData={tableItemData}
          hidecancel={hidecancel}
          ApiData={apiSchemaData}
          mappedItems={mappedItems}
          selectedOrderItems={selectedOrderItems}
          depositTotal={depositTotal}
          depositSkus={depositSkus}
        />
      </div>
    </>
  );
}
