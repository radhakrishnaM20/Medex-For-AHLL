import { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";

import { DISCOUNT_APPLICABLE_TYPE, DISCOUNT_TYPES, DiscountStatus, DiscountType, MedexDiagnosisStatus, MedexOrderStatus } from "../../../../models/MedexOrder";
import { ordersSchema } from "../../../../schemaFiles/orders";
import ApplyDiscount from "../../../Billing/ApplyDiscount";
import iamService from "../../../../services/iam.service";
import { useAppSelector } from "../../../../redux/hooks";
import { Sku_Type } from "../../../../models/MedexSku";
import { RootState } from "../../../../redux/store";

const ApplyDiscountOnOrder = (props: any) => {
  const { setCheckOutBtn, lineItems, setProducts } = props;
  const router: NextRouter = useRouter();
  const loggedInUser: any = useAppSelector((state: RootState) => state.loggedInUserInfo);
  let objOrderId: any = router.query.orderId;
  const apiSchemaFormat = ordersSchema;
  (apiSchemaFormat.clientId = loggedInUser?.appId),
    (apiSchemaFormat.orderId = objOrderId ? objOrderId : null),
    (apiSchemaFormat.status = MedexOrderStatus.NEW),
    (apiSchemaFormat.lineItems = lineItems),
    (apiSchemaFormat.facilityInfo = {
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
    });
  const [discountAdmin, setDiscountAdmin] = useState<boolean>(true);
  const [ authorityApproverForDiscretionary, setAuthorityApproverForDiscretionary ] = useState("");
  const [onlyRegFeeIsPresent, setOnlyRegFeeIsPresent] = useState<boolean>(false);
  const [isDiscountCleared, setIsDiscountCleared] = useState<boolean>(false);
  const [isSelectedDiscretionaryDiscount, setIsSelectedDiscretionaryDisocunt] = useState<boolean>(false);
  const [discountApprover, setDiscountApprover] = useState();
  const [mappedItems, setMappedItems] = useState<any>();
  const [apiSchemaData, setApiSchemaData] = useState<any>({...apiSchemaFormat});
  const [tableItemData, setTableItemData] = useState<any[]>([...lineItems]);
  const [discountInfo, setDiscountInfo] = useState<any>({});

  useEffect(() => {
    let result: any[] = [];
    
    tableItemData.forEach((item: any) => {
      if (item?.discountInfo?.discount) {
        if (item?.discountInfo.discountType === DiscountType?.PERCENTAGE) {
          let unitAfterDiscount = (item.quantity * item.unitPrice) * ((100 - item.discountInfo.discount) / 100);
          let taxAmount = unitAfterDiscount * (Number(item.batchInfo.gstPer) / 100);
          item.priceAfterDiscount = unitAfterDiscount;
          item.taxAfterDiscount = taxAmount;
          item.totalAfterDiscount = parseFloat(Number(unitAfterDiscount + taxAmount).toPrecision(2));
        } else {

        }
        item.discountInfo.discountApplied = true;
        result.push(item);
      } else {
        result.push(item);
      }
    });
    // setProducts(result);
  },[tableItemData]);

  const applyDiscount = (item: any) => {
    
    setDiscountInfo({ ...item });
    let tempTableItemData = [...lineItems];
    tempTableItemData = tableItemData?.map((res) => {
      if (res?.discountInfo?.isDiscountApplicable) {
        res.discountType = item?.discountInfo?.discountType;
        res.discount = item?.discountInfo?.discountValue;
        if (item?.discountInfo?.discountType === DiscountType.PERCENTAGE) {
          res.priceAfterDiscount =
            res.unitPrice * res.quantity -
            (res.unitPrice * res.quantity * item?.discountInfo?.discountValue) /
              100;
              setTableItemData(tempTableItemData);
        } else {
          res.priceAfterDiscount =
            res.unitPrice * res.quantity - item?.discountInfo?.discountValue;
            setTableItemData(tempTableItemData);
        }
      }
    });
    apiSchemaData.discountInfo = {
      planId: item?.planId,
      planCategory: item?.planCatagory,
      planName: item?.planName,
      discountInfo: {
        discountType: item?.discountInfo?.discountType,
        discountValue: item?.discountInfo?.discountValue,
      },
      approvalRequiered: item?.approvalRequiered,
      documentsRequired: item?.documentsRequired,
    };
    if (item?.approvalRequiered === true) {
      item.discountStatus = DiscountStatus.pending;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.pending;
    } else {
      item.discountStatus = DiscountStatus.canProceed;
      apiSchemaData.discountInfo.discountStatus = DiscountStatus.canProceed;
    }
    setDiscountInfo({ ...item });
    setApiSchemaData({ ...apiSchemaData });

    let currentDate = new Date();
    let toDate = new Date(item.endDate);
  };

  const applyDiscountForDiscretionaryDiscount = async (discount: any, lineItems: any) => {
    let tempApiData = { ...apiSchemaData };
    const updatedTableItemData = [];
    let registrationFee = 0;
    let tempTotalAfterDiscount = 0;

    for (let presentItem of lineItems) {
      if (presentItem.itemType !== Sku_Type.REGISTRATION) {
        setIsSelectedDiscretionaryDisocunt(true);
        const getSkuData = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
          presentItem?.rateCardInfo?.rateCardId,
          presentItem?.itemId
        );

        const updatedItem = getSkuData?.data?.ratecardSku;

        if (
          updatedItem?.sku?.isDiscountApplicable &&
          updatedItem?.sku?.discountPercent >= 0
        ) {
          presentItem.discountInfo.discountType = DiscountType.PERCENTAGE;
          presentItem.discountInfo.discount = updatedItem.sku.discountPercent;
          presentItem.priceAfterDiscount =
            presentItem.unitPrice * presentItem.quantity -
            (presentItem.unitPrice *
              presentItem.quantity *
              updatedItem.sku.discountPercent) /
              100;
          presentItem.totalAfterDiscount =
            presentItem?.priceAfterDiscount + presentItem?.taxAmount;
        }

        tempTotalAfterDiscount =
          apiSchemaData?.totalAfterDiscount -
          (apiSchemaData?.totalAfterDiscount *
            discount?.discountInfo?.discountValue) /
            100;
        tempApiData.totalAfterDiscount = tempTotalAfterDiscount
          ? Number(tempTotalAfterDiscount.toFixed(2))
          : tempTotalAfterDiscount;
        tempApiData.discountInfo = discount;

        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
        setDiscountInfo({ ...discount });
      } else {
        apiSchemaData.totalAfterDiscount =
          apiSchemaData?.totalAfterDiscount -
          presentItem?.unitPrice * presentItem?.quantity;
        presentItem.discountInfo =
          presentItem?.isDiscountApplicable === false
            ? {}
            : presentItem?.discountInfo;
        registrationFee =
          Number(presentItem?.unitPrice) * Number(presentItem?.quantity);
      }
      console.log("lineItems?.length === 1", lineItems?.length === 1);
      if (
        lineItems?.length === 1 &&
        presentItem.itemType === Sku_Type.REGISTRATION
      ) {
        setOnlyRegFeeIsPresent(true);
        tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
      } else {
        setOnlyRegFeeIsPresent(false);
        tempApiData.discountInfo = discount;
        if (discount?.isApprovalRequired === true) {
          discount.discountStatus = DiscountStatus.pending;
          tempApiData.discountInfo.discountStatus = DiscountStatus.pending;
        } else {
          discount.discountStatus = DiscountStatus.canProceed;
          tempApiData.discountInfo.discountStatus = DiscountStatus.canProceed;
        }
      }
      updatedTableItemData.push({ ...presentItem });
    }
    tempApiData.totalAfterDiscount = tempTotalAfterDiscount + registrationFee;
    apiSchemaData.lineItems = updatedTableItemData;
    setTableItemData([...updatedTableItemData]);
    setApiSchemaData({ ...tempApiData });
  };

  return (
    <>
      <ApplyDiscount
        discountType="PHARMACY"
        applyDiscount={applyDiscount}
        discountInfo={discountInfo}
        setDiscountInfo={setDiscountInfo}
        apiSchemaData={apiSchemaData}
        setApiSchemaData={setApiSchemaData}
        tableItemData={[...tableItemData]}
        setTableItemData={setTableItemData}
        mappedItems={mappedItems}
        setMappedItems={setMappedItems}
        disable={discountAdmin}
        setAuthorityApproverForDiscretionary={
          setAuthorityApproverForDiscretionary
        }
        discountApprover={discountApprover}
        setDiscountApprover={setDiscountApprover}
        setIsSelectedDiscretionaryDisocunt={setIsSelectedDiscretionaryDisocunt}
        setIsDiscountCleared={setIsDiscountCleared}
        applyDiscountForDiscretionaryDiscount={
          applyDiscountForDiscretionaryDiscount
        }
        setCheckOutButtonDisbale={setCheckOutBtn}
      />
    </>
  );
};

export default ApplyDiscountOnOrder;
