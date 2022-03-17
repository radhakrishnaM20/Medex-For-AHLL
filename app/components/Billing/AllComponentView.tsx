import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import axios from "axios";
import { Router, useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";

const AllComponentView = ({ disablePost, orderId }: any) => {

  console.log(orderId, " order ID");
  const [apiData, setApiData] = useState<any>([]);
  const [getStatus, setGetStatus] = useState();
  const [itemPrice, setItemPrice] = useState(-1);
  const [itemList, setItemList] = useState<any>([]);
  const getData = async () => {
    try {
      console.log(`orderId:${orderId}`);
      const GettingAxios = await AHLLBilling.getOrdersByOrderId(orderId);
      console.log(
        GettingAxios.data,
        "response data in api page of gettinaxios"
      );
      setApiData(GettingAxios.data.ahllOrder);
      console.log(`GettingAxios:${GettingAxios.data.ahllOrder}`);

      let apiDataItemList = GettingAxios.data.ahllOrder.itemList;
      console.log(`apiDataItemList:${apiDataItemList}`);

      apiDataItemList.map((contest: any, idx: any) => {
        console.log(
          `${contest.serviceType.serviceTypeId}-${contest.serviceType.serviceTypeName}`
        );
      });
      setItemPrice(
        apiDataItemList.reduce(function (accumulator: any, item: any) {
          return accumulator + item.price;
        }, 0)
      );
      const itemarray:any=[];
      setItemList(
        apiDataItemList.reduce(function (accumulator: any, item: any) {
          itemarray.push(item);
          return itemarray;
        }, 0)
      );
      console.log(`itemPrice:${itemPrice}`);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    getData();
  }, []);
  console.log(getStatus, "status on on change in parent ////////");

  const schema = {
    patientId: "1c7a83ad-e032-42c2-8231-bd3c611f5fd8",
    itemList: [
      {
        itemType: "Registration",
        itemTotalPrice: "1000",
        isPaymentRequired: "true",
        isRemoved: "false",
        itemDetails: [
          {
            itemId: "1",
            itemName: "Lethargy",
            visitId: "",
            itemQty: "0",
            itemPrice: "1000",
            others: "",
          },
        ],
      },
    ],
    orderPrice: apiData.orderPrice,
    orderDate: apiData.orderDate,
    discountAmount: apiData.discountAmount,
    couponDetails: "0",
    patientDetails: {
      patientName: apiData?.patientDetails?.patientName,
      mobileNo: apiData?.patientDetails?.mobileNo,
      emailId: apiData?.patientDetails?.emailId,
      address: apiData?.patientDetails?.address,
    },

    status: getStatus,
    orderId: apiData.orderId,
    paymentMode: "",
    cancelReason: "cancelReason",
    reopenReason: "reOpenReason",
    finalizedDate: "",
    paymentstatus: "",
  };
  const updateHandler = () => {
    axios
      .post(`https://payments.play.medeintegra.dev/orders/ahll/orders`, schema)
      .then((res) => {
        console.log(res, "Response from post");
      });
  };

  // console.log(itemPrice, "item list data");
  return (
    <div className="overflow-x-hidden">
      <div>
        <Billinfo ApiData={apiData} />
      </div>
      <div>
        <BillingDetails
          disablePost={disablePost}
          ApiData={apiData}
          setGetStatus={setGetStatus}
        />
      </div>
      <div className="mb-4">
        <ItemsList disablePost={disablePost} ApiData={itemList} orderId = {orderId} />
      </div>
      <div className="mb-4">
        <BillTotal
          disablePost={disablePost}
          ApiData={apiData}
          itemPrice={itemPrice}
        />
      </div>
      <div className="flex justify-end">
      <button
        onClick={updateHandler}
        disabled={disablePost}
        style={{
          backgroundColor: disablePost ? "#6B7AA1" : "",
          pointerEvents: disablePost ? "none" : "initial",
          color: disablePost ? "lightgrey" : "",
        }}
        type="submit"
        className="inline-flex justify-center items-center  w-100 mb-4 h-8 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
      >
        Update
      </button>
      </div>
     
    </div>
  );
};
export default AllComponentView;
