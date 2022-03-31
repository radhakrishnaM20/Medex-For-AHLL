import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";

import { useAppSelector } from "../../redux/hooks";

const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    "loggedin user"
  );
  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState(-1);
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");
  const [planType, setPlanType] = useState("");
  const [planTypeId, setPlanId] = useState("");
  const [planName, setPlanName] = useState("");
  const [planNameId, setPlanNameId] = useState("");
  const [refferdId, setRefferdId] = useState("");
  const [refferdName, setRefferdName] = useState("");
  const [refferdDoctor, setRefferdDocor] = useState("");
  const [refferdDoctorId, setRefferdDocorId] = useState("");
  const [facilityID, setFacilityID] = useState("");
  const [visitId, setVisitId] = useState();
  // console.log(getStatus, "status");
  const itemsDataList: any = [];

  // console.log(getStatus, paymentMode, "payment mode ");

   console.log(tableItemData, "item data from filter");
  const queryId: any = router.query?.visitId;
  let vistId: any;
  //let facilityId = "552211";
  console.log(facilityID, "facilityID");
  const getData = async () => {
    // setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    try {
      let GettingAxios;
      if (orderId) {
        GettingAxios = await AHLLBilling.getOrdersByOrderId(
          orderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        setApiData(GettingAxios.data.ahllPaymentsV2);
        setVisitId(GettingAxios.data.ahllPaymentsV2.vistId);
        let apiDataItemList = GettingAxios.data.ahllPaymentsV2.itemList;
        setTableItemData(apiDataItemList ? apiDataItemList : []);
        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllPaymentsV2.patientDetails;
        setItemList(apiDataItemList);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
          console.log(patientDetails, "apiDataPtientDetais");
          setPatientDetails(patientDetails);

          setItemPrice(
            apiDataItemList.reduce(function (accumulator: any, item: any) {
              return Number(accumulator) + Number(item?.price * item?.quantity);
            }, 0)
          );
        });
      }
      if (queryId) {
        vistId = queryId;

        GettingAxios = await AHLLBilling.getPDetailsByVisit(
          queryId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        setApiData(GettingAxios.data.ahllVisit);
        console.log(GettingAxios.data.ahllVisit, "vistId");
        setVisitId(queryId);
        let apiDataItemList = GettingAxios.data.ahllVisit.itemList;
        setTableItemData(apiDataItemList ? apiDataItemList : []);
        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllVisit.patientDetails;
        setItemList(apiDataItemList);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
          console.log(patientDetails, "apiDataPtientDetais");
          setPatientDetails(patientDetails);
        });

        setItemPrice(
          apiDataItemList.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price * item?.quantity);
          }, 0)
        );
      }
      console.log(apiData, "apiData");
    } catch (error: any) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    getData();
  }, []);
  // useEffect(() => {
  //   setGetStatus(apiData?.status);
  // }, [getData]); // console.log(planType, "plan type and idd");
  // console.log(getStatus, "api data in all components");
  // useEffect(() => {
  //   getData();
  // }, []);
  useEffect(() => {
    setGetStatus(apiData?.status);
    setPlanType(apiData?.planType);
    setRefferdName(apiData?.referredBy);
  }, [apiData]);
  console.log(loggedInUser?.decodedTokenInfo?.facility?.facilityId, "apiData");
  // console.log(getStatus, "getStatus");

  // console.log(refferdName, getStatus, "reffered by");
  // console.log(getStatus, "status api data");
  // console.log(paymentMode, "status on on change in parent ////////");

  // console.log(tableItemData, "tableItem Data api schema");
  // const apiSchema = {
  //   patientId: apiData?.patientId,
  //   itemList: tableItemData,

  //   orderTotalPrice: itemPrice?itemPrice:apiData?.orderTotalPrice,
  //   orderDate: apiData?.orderDate,
  //   discountAmount: apiData?.discountAmount,
  //   couponDetails: "0",
  //   patientDetails: [
  //     {
  //       patientName: patientDetails?.patientName,
  //       mobileNo: patientDetails?.mobileNo,
  //       emailId: patientDetails?.emailId,
  //       address: patientDetails?.address,
  //     },
  //   ],
  //   status: getStatus,
  //   orderId: apiData.orderId,
  //   paymentMode: "",
  //   cancelReason: cancelReason,
  //   reopenReason: "",
  //   finalizedDate: "",
  //   paymentstatus: paymentMode,
  // };

  const apiSchema = {
    patientId: apiData?.patientId,
    itemList: tableItemData,
    referredBy: {
      referredId: refferdId,
      referredby: refferdName,
      referrerDoctorId: refferdDoctorId,
      referrerDoctor: refferdDoctor,
    },
    planType: {
      planTypeId: planTypeId,
      planType: planType,
      planNameId: planNameId,
      planName: planName,
    },
    paymentsv2TotalPrice: itemPrice ? itemPrice : apiData?.paymentsv2TotalPrice,
    paymentsv2Date: apiData?.paymentsv2Date,
    discountAmount: apiData?.discountAmount?apiData?.discountAmount:0,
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
    paymentsv2Id: apiData?.paymentsv2Id,
    cancelReason: "",
    reOpenReason: "",
    finalizedDate: "",
    visitId: apiData?.visitId,
    facilityId: facilityID
      ? facilityID
      : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
  };
  console.log(apiSchema, "apiSchema");

  const updateHandler = () => {
    if (getStatus == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }
    if (itemPrice === 0) {
      alert("bill amount cant be zero");
      return;
    }
    if (tableItemData!==null && tableItemData.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData===null ) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    AHLLBilling.updateOrdersData(apiSchema).then((res) => {
      // console.log(res, "<=======Response from post");
      if (res?.data?.status == "Success") {
        alert("Updated successfully");
        if (getStatus == "open") {
          router.push("./openBill");
        } else if (getStatus == "closed") {
          router.push("./closeBill");
        } else if (getStatus == "cancelled") {
          router.push("./cancelledBill");
        } else if (getStatus == "finalized") {
          router.push("./finalisedBill");
        }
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
          reOpenStatus={reOpenStatus}
          disablePost={disablePost}
          ApiData={apiData}
          setGetStatus={setGetStatus}
          cancelReason={setCancelReason}
          setPaymentMode={setPaymentMode}
          setPlanId={setPlanId}
          setPlanType={setPlanType}
          setRefferdId={setRefferdId}
          setRefferdName={setRefferdName}
          setRefferdDocor={setRefferdDocor}
          setRefferdDocorId={setRefferdDocorId}
          setPlanName={setPlanName}
          setPlanNameId={setPlanNameId}
          refferdName={refferdName}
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
