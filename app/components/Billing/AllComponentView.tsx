import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import axios from "axios";
import { Router, useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";

// interface Props {
//   disablePost?: boolean;
//   orderId?: string;
// }
const AllComponentView = ({ disablePost, orderId }: any) => {
  const router = useRouter();
  // const { orderId } = router.query;
  // console.log(orderId, " order ID");
  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState(-1);
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");

  const itemsDataList: any = [];

  console.log(getStatus, paymentMode, "payment mode ");

  console.log(tableItemData, "item data from filter");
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
      setTableItemData(apiDataItemList);
      for (var i = 0; i < tableItemData.length; i++) {
        itemsDataList.push(tableItemData[i]);
      }
      // console.log(apiDataItemList, "Original API Parent Component==");
      // console.log(tableItemData, "Setting apiData in TableItemData==");
      // console.log(`apiDataItemList:${JSON.stringify(apiDataItemList)}`);
      let apiDataPtientDetais = GettingAxios.data.ahllOrder.patientDetails;
      // console.log(`apiDataPtientDetais:${apiDataPtientDetais}`);
      setItemList(apiDataItemList);
      apiDataItemList.map((contest: any, idx: any) => {
        // console.log(
        //   `${contest.serviceType.serviceTypeId}-${
        //     (contest.serviceType.serviceTypeName, "<======>")
        //   }`
        // );
      });
      apiDataPtientDetais.map((patientDetails: any, idx: any) => {
        // console.log(`${patientDetails.patientName}`);
        // console.log(`${patientDetails.mobileNo}`);
        setPatientDetails(patientDetails);
      });
      setItemPrice(
        apiDataItemList.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item.price);
        }, 0)
      );
      // console.log(`itemPrice:${itemPrice}`);
      // const itemPrice = apiDataItemList.map((item: any) => {
      //   console.log(`item:${item.price}`);
      //   //return item.price;
      // });

      // await axios
      //   .get(
      //     `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
      //   )
      //   .then((response) => {
      //     const responseData = JSON.parse(JSON.stringify(response.data));
      //     console.log(responseData?.ahllOrder, "response data in api page");

      //     //   console.log(responseData.ahllOrder);
      //     // const ahllOrdersData = responseData.data.ahllOrder;
      //     setApiData(responseData.ahllOrder);
      //   });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  // let initialApiStatus = apiData?.status;
  console.log(apiData, "api data in all components");
  useEffect(() => {
    // setPaymentMode("hello");
    getData();
  }, []);
  useEffect(() => {
    setGetStatus(apiData?.status);
  });
  // useEffect(() => {
  //   if (tableItemData) {
  //     let tempTableItemData: any = tableItemData;
  //     // let parseItemData = JSON.parse(tempTableItemData);
  //     setItemPrice(
  //       tableItemData.reduce(function (accumulator: any, item: any) {
  //         return Number(accumulator) + Number(item.price);
  //       }, 0)
  //     );
  //   }
  //   console.log(tableItemData, "tableItemData in allcomponents");
  // }, [tableItemData && tableItemData]);
  console.log(getStatus, "status on on change in parent ////////");

  // const schema = {
  //   patientId: "1c7a83ad-e032-42c2-8231-bd3c611f5fd8",
  //   itemList: [
  //     {
  //       itemType: "Registration",
  //       itemTotalPrice: "1000",
  //       isPaymentRequired: "true",
  //       isRemoved: "false",
  //       itemDetails: [
  //         {
  //           itemId: "1",
  //           itemName: "Lethargy",
  //           visitId: "",
  //           itemQty: "0",
  //           itemPrice: "1000",
  //           others: "",
  //         },
  //       ],
  //     },
  //   ],
  //   orderPrice: apiData.orderPrice,
  //   orderDate: apiData.orderDate,
  //   discountAmount: apiData.discountAmount,
  //   couponDetails: "0",
  //   patientDetails: {
  //     patientName: apiData?.patientDetails?.patientName,
  //     mobileNo: apiData?.patientDetails?.mobileNo,
  //     emailId: apiData?.patientDetails?.emailId,
  //     address: apiData?.patientDetails?.address,
  //   },

  //   status: getStatus,
  //   orderId: apiData.orderId,
  //   paymentMode: "",
  //   cancelReason: "cancelReason",
  //   reopenReason: "reOpenReason",
  //   finalizedDate: "",
  //   paymentstatus: "",
  // };
  console.log(tableItemData, "tableItem Data api schema");
  const apiSchema = {
    patientId: apiData?.patientId,
    itemList: tableItemData,
    //   {
    //     itemId: "29671ec7-fbc3-4124-82c3-baf8c90dfd18",
    //     serviceType: {
    //       serviceTypeId: "1",
    //       serviceTypeName: "consultation",
    //     },
    //     itemDetails: {
    //       itemDetailsId: 100,
    //       itemDetailsName: "Dr.MRK",
    //       itemDetailsSpecification: "General Physician",
    //     },
    //     location: {
    //       locationId: "12",
    //       locationName: "KpHb Colony",
    //     },
    //     price: 650,
    //     quantity: 1,
    //     isPaymentRequired: "true",
    //     isRemoved: "false",
    //     others: "",
    //   },
    // ],
    orderTotalPrice: apiData.orderTotalPrice,
    orderDate: apiData.orderDate,
    discountAmount: apiData.discountAmount,
    couponDetails: "0",
    patientDetails: [
      {
        patientName: patientDetails?.patientName,
        mobileNo: patientDetails?.mobileNo,
        emailId: patientDetails?.emailId,
        address: patientDetails?.address,
      },
    ],
    status: getStatus,
    orderId: apiData.orderId,
    paymentMode: paymentMode,
    cancelReason: cancelReason,
    reopenReason: "",
    finalizedDate: "",
    paymentstatus: "",
  };
  // console.log(
  //   apiData?.patientDetails[0]?.patientName,
  //   "patient name in schem "
  // );
  console.log(
    // apiData?.patientDetails &&
    //   apiData?.patientDeatils?.length &&
    //   apiData?.patientDetails[0]?.mobileNo,
    // apiData?.patientDetails[0],

    itemList,
    "patient id in schema"
  );

  const updateHandler = () => {
    if (getStatus == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }

    axios
      .post(
        `https://payments.play.medeintegra.dev/orders/ahll/orders`,
        apiSchema
      )
      .then((res) => {
        console.log(res, "<=======Response from post");
        if (res?.data?.statusText == "success") {
          alert("Updated successfully");
          // if (getStatus == "open") {
          //   router.push("/billing/openBill");
          // } else if (getStatus == "finalized") {
          //   router.push("/billing/finalisedBill");
          // } else if (getStatus == "closed") {
          //   router.push("/billing/closeBill");
          // } else if (getStatus == "cancelled") {
          //   router.push("/billing/cancelledBill");
          // }
        } else {
          alert("something went wrong");
        }
      });
  };

  // console.log(itemPrice, "item list data");
  return (
    <div className="overflow-x-hidden">
      <div>
        <Billinfo ApiData={apiData} patientDetails={patientDetails} />
      </div>
      <div>
        <BillingDetails
          disablePost={disablePost}
          ApiData={apiData}
          setGetStatus={setGetStatus}
          cancelReason={setCancelReason}
          setPaymentMode={setPaymentMode}
        />
      </div>
      <div className="mb-4">
        <ItemsList
          disablePost={disablePost}
          ApiData={apiData}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setItemList={setItemList}
          itemList={itemList}
          setItemPrice={setItemPrice}
        />

        {/* ApiData={apiData} setTableItemData={setTableItemData} */}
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
          className="inline-flex justify-center py-1 mr-8 mb-8 w-24 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Update
        </button>
      </div>
    </div>
  );
};
export default AllComponentView;
