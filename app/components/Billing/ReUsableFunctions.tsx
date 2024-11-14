import { DISCOUNT_TYPES, DiscountApplyingAs, DiscountStatus, DiscountType, LineItemStatus, MedexOrderStatus } from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import ordersService from "../../services/orders.service";

//================ GetServiceByStaus Function Starts=============//
export const getServiceStatus = async (id: any, facilityId: any) => {
  const orderStatus = await ordersService.getOrderByStatus(id, facilityId).then(
    (response) => {
      if (response.status === 200) {
        const responseData = JSON.parse(JSON.stringify(response.data));
        return responseData;
      }
    }
  );
  return orderStatus;
};
//================  GetServiceByStaus Function Ends=============//

//================ get Orders By order Id  Function Starts { Still Didint Use The Code In Main  }=============//
export const getOrdersByOrderId = async (orderId: any, facilityId: any) => {
  const getOrderByOrderId = await ordersService.getOrderByOrderId(
    orderId,
    facilityId
  ).then((res) => {
    if (res.status === 200 && res.statusText === "OK") {
      const responseData = JSON.parse(JSON.stringify(res.data));
      return responseData;
    }
  });
  return getOrderByOrderId;
};
//================ get Orders By order Id  Function Ends  { Still Didint Use The Code In Main  }=============//

//================ Pagination Function starts=============//
export const paginateIndex = (
  currentPage: any,
  postPerPage: any,
  gettingData: any
) => {
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPost = gettingData
    ? gettingData?.slice(indexOfFirstPost, indexOfLastPost)
    : null;
  return currentPost;
};
//================ Pagination Function Ends=============//

//================ Option text and value  Function starts=============//
export const optionHandler = (event: any) => {
  const optionText = event.target.options[event.target.options.selectedIndex].text;
  const optionValue = event.target.value;
  return [optionText, optionValue];
};
//================ Option text and value  Function Ends=============//

//================ Date Handler Function Starts =============//
export const dateHandlerfunction = async (apiData: any) => {
  const current = new Date();
  let currentDate1 = ("0" + current.getDate()).slice(-2);
  let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
  const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;

  let ts = await apiData?.openInfo?.openedAt;

  let ts_ms = ts * 1000;

  let date_ob = new Date(ts_ms);

  let year = date_ob.getFullYear();

  let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let date = ("0" + date_ob.getDate()).slice(-2);

  const dateg =
    apiData?.openInfo?.openedAt == null
      ? currentDate
      : year + "-" + month + "-" + date;
  let getDate = apiData?.finalizedDate;

  let ts_ms_2 = getDate * 1000;

  let date_ob_2 = new Date(ts_ms_2);

  let yearForFinalized = date_ob_2.getFullYear();

  let monthOfFinalized = ("0" + (date_ob.getMonth() + 1)).slice(-2);

  let dateOfFinalized = ("0" + date_ob.getDate()).slice(-2);

  const dateForFinalized =
    apiData?.finalizedDate == null
      ? currentDate
      : yearForFinalized + "-" + monthOfFinalized + "-" + dateOfFinalized;

  return [dateg, dateForFinalized];
};



//================ Date Handler Function Ends =============//




export const dateNew = (handleDate: any) => {
  const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  const dt = date.getDate();
  const check = `${dt}-${month}-${year}`;
  return check;
}
export const dateNewc = (handleDate: any) => {
  const unixTimestamp = handleDate;
  const date = new Date(unixTimestamp * 1000);
  const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const year = date.getFullYear();
  const month = months[date.getMonth()];
  let dt = String(date.getDate());
  if (Number(dt) < 10) {
    dt = "0" + dt;
  }
  //const check = `${dt}/${month}/${year}`;
  const check = `${year}-${month}-${dt}`;
  return check;
}
export const dateNewr = (handleDate: any) => {
  if (handleDate == 0) {
    const unixTimestamp = handleDate;
    const date = new Date(unixTimestamp * 1000);
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    const year = date.getFullYear();
    const month = months[date.getMonth()];
    let dt = date.getDate();
    const check = `${year}-${month}-${dt}`;
    return check;
  }
  else {
    const unixTimestamp = handleDate;
    const date = new Date(unixTimestamp * 1000);
    const months = ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
    const year = date.getFullYear();
    const month = months[date.getMonth()];
    let dt = String(date.getDate());
    if (Number(dt) < 10) {
      dt = "0" + dt;
    }
    const check = `${year}-${month}-${dt}`;
    return check;
  }

}

export const isFloat = (number: any) => {
  return Number(number) === number && number % 1 !== 0;
}

export const returnNumberInDecimal = (number: any) => {
  if (number && number >= 0) {
    if (isFloat(number)) {
      return Number(number.toFixed(2))
    } else {
      return Number(number + '.00')
    }
  }
  else if (number && number < 0) {
    number = - Number(number)
    if (isFloat(number)) {
      return Number(number.toFixed(2))
    } else {
      return Number(number + '.00')
    }
  }
  else {
    return Number(0.00)
  }

}

let localTotalRefundableAmount = 0;
let localTotalRefundForPostBillDiscount = 0;
let localTotalDueAmount = 0;



export const getDataCalculation = (objTableItemData: any, apiSchemaData: any) => {

  let localTotalPaidAmount = apiSchemaData?.payments?.reduce((accumulator: any, item: any) => {
    const total = Number(item?.paymentAmount) || 0;
    return accumulator + total;
  }, 0);

  let localRefundToSponsor = objTableItemData?.reduce(function (
    accumulator: any,
    item: any
  ) {
    return item?.status === LineItemStatus.CANCEL_REQUESTED //|| (isAnyItemSelectedForCancel && item?.status === LineItemStatus.CANCELLED)
      ? Number(accumulator) + Number(item?.sponsorshipAmount)
      : Number(accumulator) + Number(0);
  },
    0);

  let localRefundedToSponsor = apiSchemaData?.lineItems?.reduce(
    (acc: any, item: any) => {
      if (item?.status === LineItemStatus.CANCELLED) {
        acc += Number(item?.sponsorshipAmount);
      }
      return acc;
    },
    0
  );
  if (apiSchemaData?.postBillDiscount?.discountStatus !== DiscountStatus?.rejected) {
    localTotalRefundForPostBillDiscount = apiSchemaData?.postBillDiscount?.refundOnPostBill;
  }
}
const calculatAmountDue = (objTableItemData: any, apiSchemaData: any) => {
  let totalPaidAmount = apiSchemaData?.payments?.length
    ? Number(
      apiSchemaData?.payments
        ?.reduce(
          (acc: any, item: any) => acc + item?.paymentAmount / 100,
          0
        )
        ?.toFixed(2)
    )
    : 0;

  let tempDueAmount = 0;
  let postBillPercentage = 0;
  let activeLineItemsSum = 0;
  let activeLineItemsRegSum = 0;
  let cancelledSponserShipLineItemsSum = 0;
  let DiscretionaryPercentage = 0;
  let DiscretionaryDiscountAmount = 0;
  let sponsorShipAmount = 0;

  if (apiSchemaData?.postBillDiscount?.discountStatus === DiscountStatus?.approved) {
    if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.PERCENTAGE) {
      postBillPercentage = apiSchemaData?.postBillDiscount?.discountInfo?.discountValue;
    } else if (apiSchemaData?.postBillDiscount?.discountInfo?.discountType === DiscountType?.RUPEE) {
      postBillPercentage = (apiSchemaData?.postBillDiscount?.refundOnPostBill / apiSchemaData?.totalAfterDiscount) * 100;
    }
  }
  if (
    apiSchemaData?.discountInfo?.planCategory ===
    DiscountApplyingAs?.DiscretionaryDiscount &&
    apiSchemaData?.discountInfo?.discountStatus !== DiscountStatus?.rejected
  ) {
    if (
      apiSchemaData?.discountInfo?.discountInfo?.discountType ===
      DiscountType?.PERCENTAGE
    ) {
      DiscretionaryPercentage =
        apiSchemaData?.discountInfo?.discountInfo?.discountValue;
    } else if (
      apiSchemaData?.discountInfo?.discountInfo?.discountType ===
      DiscountType?.RUPEE
    ) {
      DiscretionaryPercentage =
        (apiSchemaData?.discountInfo?.discountInfo?.discountValue /
          apiSchemaData?.totalAfterDiscount) *
        100;
    }
  }
  activeLineItemsSum = objTableItemData?.reduce(function (
    accumulator: any,
    item: any,
  ) {
    return item?.status === LineItemStatus?.CREATED && item?.itemType !== Sku_Type?.REGISTRATION ? (
      Number(accumulator) +
      Number(item?.totalAfterDiscount) //+ Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
    ) : (Number(accumulator) + 0)
  },
    0);

  activeLineItemsRegSum = objTableItemData?.reduce(function (
    accumulator: any,
    item: any,
  ) {
    return item?.status === LineItemStatus?.CREATED && item?.itemType === Sku_Type?.REGISTRATION ? (
      Number(accumulator) +
      Number(item?.totalAfterDiscount) //+ Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
    ) : (Number(accumulator) + 0)
  },
    0);

  sponsorShipAmount = objTableItemData?.reduce(function (
    accumulator: any,
    item: any,
  ) {
    return item?.status === LineItemStatus?.CANCEL_REQUESTED && item?.itemType !== Sku_Type?.REGISTRATION ? (
      Number(accumulator) +
      Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
    ) : (Number(accumulator) + 0)
  },
    0);

  cancelledSponserShipLineItemsSum = objTableItemData?.reduce(function (
    accumulator: any,
    item: any,
  ) {
    return item?.status === LineItemStatus?.CANCELLED
      ? Number(accumulator) +
      Number(item?.sponsorshipAmount ? item?.sponsorshipAmount : 0)
      : Number(accumulator) + 0;
  },
    0);

  let DescritionaryLevelPercentage = (100 - (DiscretionaryPercentage ? Number(DiscretionaryPercentage) : 0));
  let postBillWisePercentage = (100 - (postBillPercentage ? Number(postBillPercentage) : 0));

  let afterDiscretionary = Number(((activeLineItemsSum) * DescritionaryLevelPercentage) / 100);
  afterDiscretionary = Number(afterDiscretionary) + Number(activeLineItemsRegSum);
  let afterpostBill = Number(((afterDiscretionary * postBillWisePercentage) / 100)?.toFixed(2));

  // console.log("tempDueAmount - 111", activeLineItemsSum, DescritionaryLevelPercentage, postBillWisePercentage, afterDiscretionary, afterpostBill, DescritionaryLevelPercentage, Number(afterpostBill), Number(sponsorShipAmount))

  tempDueAmount = (Number(apiSchemaData?.previousOrderPaidAmount ? Number(apiSchemaData?.previousOrderPaidAmount?.toFixed(2)) : 0) + Number(totalPaidAmount ? Number(totalPaidAmount?.toFixed(2)) : 0)) - Number(apiSchemaData?.valueTransferRefundedAmount ? Number(apiSchemaData?.valueTransferRefundedAmount?.toFixed(2)) : 0) - Number(apiSchemaData?.refundAmount ? Number(apiSchemaData?.refundAmount?.toFixed(2)) : 0) - Number(postBillPercentage > 0 ? (apiSchemaData?.postBillDiscount?.refundOnPostBill ? Number(apiSchemaData?.postBillDiscount?.refundOnPostBill?.toFixed(2)) : 0) : 0) - Number(afterpostBill);

  // console.log(objTableItemData, tempDueAmount, "tempDueAmounttempDueAmount")
  if (apiSchemaData?.status === MedexOrderStatus?.VALUE_TRANSFER_APPROVAL_PENDING) {
    tempDueAmount = apiSchemaData?.valueTransferInfo?.amountDue
      ? -Number((apiSchemaData?.valueTransferInfo?.amountDue).toFixed(2))
      : apiSchemaData?.valueTransferInfo?.refundAmount
        ? apiSchemaData?.valueTransferInfo?.refundAmount
        : 0;
  }

  if (tempDueAmount < 0) {
    tempDueAmount = -Number(tempDueAmount);
    localTotalDueAmount = Number(tempDueAmount);
    localTotalRefundableAmount = 0;
  } else {
    tempDueAmount = Number(tempDueAmount);

    localTotalDueAmount = 0;
    localTotalRefundableAmount = Number(tempDueAmount);
  }

};

