// @ts-nocheck

import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import AppUserId from "../../services/getAppUserId.service";
import { useAppSelector } from "../../redux/hooks";
import iam from "../../services/iam.service";

const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const isCorporateNames = ["APLOLLO", "IBM", "TCS", "HNG"];

  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState("00");
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");
  const [getPlanType, setPlanType] = useState("");
  const [planTypeId, setPlanId] = useState("");
  const [planName, setPlanName] = useState("");
  const [planNameId, setPlanNameId] = useState("");
  const [refferdId, setRefferdId] = useState(101);
  const [refferdName, setRefferdName] = useState("Self");
  const [refferdDoctor, setRefferdDocor] = useState("");
  const [refferdDoctorId, setRefferdDocorId] = useState("");
  const [facilityID, setFacilityID] = useState("");
  const [visitId, setVisitId] = useState();
  const [finalizedDate, setFinalizedDate] = useState();
  // const [searchValue, setSearchValue] = useState();
  const [rateCardId, setRateCardId] = useState();
  const [rateCardName, setRateCardName] = useState("");
  const [userInfo, setUserInfo] = useState();
  const [rateCard, setRateCard] = useState([]);
  const [rateCardData, setRateCardData] = useState();
  // const [isCorporateName, setIsCorporateNames] = useState(isCorporateNames);
  // const [rateCardNameId, setRateCardNameId] = useState({ name: "", id: "" });
  const [stateForRateCard, setStateForRateCard] = useState(false);

  const itemsDataList: any = [];

  const queryId: any = router.query?.visitId;
  let vistId: any;


  /*====================== getting data Form main APi Conditionally if OrderId or vistId Method starts  ====================== */
  const getData = async () => {
    try {
      let GettingAxios;
      let objOrderId: any = router.query.orderId;
      if (router.query.orderId) {
        GettingAxios = await AHLLBilling.getOrdersByOrderId(
          objOrderId,
          loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );
        // console.log(`GettingAxios:${JSON.stringify(GettingAxios)}`);
        // getAppUserId(GettingAxios?.data?.ahllOrder?.patientId);
        setApiData(GettingAxios.data.ahllOrder);
        getAppUserId(GettingAxios.data.ahllOrder.patientId);
        setGetStatus(GettingAxios.data.ahllVisit?.status);
        setPlanType(GettingAxios.data.ahllVisit?.planType?.planName);
        setVisitId(GettingAxios.data.ahllOrder.vistId);
        let apiDataItemList = GettingAxios.data.ahllOrder.itemList;
        setTableItemData(apiDataItemList ? apiDataItemList : []);

        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllOrder.patientDetails;
        setItemList(apiDataItemList);
        setStateForRateCard(true);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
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
        getAppUserId(GettingAxios.data.ahllOrder.patientId);
        setGetStatus(GettingAxios.data.ahllVisit?.status);
        setPlanType(GettingAxios.data.ahllVisit?.planType?.planName);
        setVisitId(queryId);
        let apiDataItemList = GettingAxios.data.ahllVisit.itemList;
        setTableItemData(apiDataItemList ? apiDataItemList : []);
        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllVisit.patientDetails;
        setItemList(apiDataItemList);
        apiDataPtientDetais.map((patientDetails: any, idx: any) => {
          setPatientDetails(patientDetails);
        });

        setItemPrice(
          apiDataItemList.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price * item?.quantity);
          }, 0)
        );
      }
    } catch (error: any) {
      console.log(error.message);
    }
  };
  /*====================== getting data Form main APi Conditionally if OrderId or vistId Method Ends  ====================== */


  /*====================== Getting FacilityId From Logged In user and setting to rateCard Method starts  ====================== */
  const cardDataHandler = async () => {
    const facilityIdFromLoggedInUser = await iam.getFacilityByFacilityId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setRateCard(facilityIdFromLoggedInUser?.data?.facility?.rateCards);
  };
  /*====================== Getting FacilityId From Logged In user and setting to rateCard Method Ends  ====================== */


  /*====================== Getting App User Id  Method Starts  ====================== */
  const getAppUserId = async (patientId: any) => {
    const getUserData = await AppUserId.getAppUserInfo(patientId);
    setUserInfo(getUserData?.data?.user);
  };
  /*====================== Getting App User Id  Method Ends  ====================== */


  useEffect(() => {
    getData();
    cardDataHandler();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  useEffect(() => {
    setRateCardId(tableItemData[0]?.rateCard?.rateCardId);
    setRateCardName(tableItemData[0]?.rateCard?.rateCardName);
  }, [stateForRateCard]);


  /*====================== All Component Update schema With Filter and itemList Starts ====================== */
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
      planType: getPlanType,
      planNameId: planNameId,
      planName: planName,
    },
    TotalPrice: itemPrice ? itemPrice : apiData?.TotalPrice,
    orderDate: apiData?.orderDate,
    discountAmount: apiData?.discountAmount ? apiData?.discountAmount : 0,
    couponDetails: "0",
    patientDetails: [
      {
        patientName: patientDetails?.patientName,

        mobileNo: patientDetails?.mobileNo,
        emailId: patientDetails?.emailId,
        address: patientDetails?.address,
      },
    ],
    status: getStatus ? getStatus : "open",
    orderId: queryId ? orderId : router.query?.orderId,
    cancelReason: "",
    reOpenReason: "",
    finalizedDate: finalizedDate,
    visitId: apiData?.visitId ? apiData?.visitId : queryId,
    facilityId: facilityID
      ? facilityID
      : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    medexorderId: "",
  };
  /*====================== All Component Update schema With filter and ItemList   Ends  ====================== */


  /*====================== Package list and com Order schema Method starts====================== */
  const objPackageList: any = [];
  tableItemData.map((items: any) => {
    const packageschema = {
      packageId: items.itemId,
      packageName: items.itemDetails.itemDetailsName,
      amountInPaise: items.price * 100,
    };
    objPackageList.push(packageschema);
  });
  const comOrderSchema = {
    merchantId: "GPuff1BvjdrgN8",
    packageList: objPackageList,
    redirectUrl: "http://localhost:3000/billing/paymentsuccess",
    userReferenceId: apiData?.patientId,
  };
  /*====================== Package list and com Order schema Method Ends ====================== */


  /*====================== Update Order and Conditions using Bill status Method Starts ====================== */

  const updateOrderDetails = async () => {
    if (getStatus === "open") {
      UpdateOrdersData();
      alert("Updated successfully");
      router.push("./openBill");
    }
    if (getStatus == "cancelled") {
      UpdateOrdersData();
      alert("Updated successfully");
      router.push("./cancelledBill");
    }
    if (getStatus == "finalized") {
      UpdateOrdersData();
      alert("Updated successfully");
      router.push("./finalisedBill");
    }
    if (getStatus == "closed") {
      createPaymentOrder();
      alert("Updated successfully");
    }
  };
  /*====================== Update Order and Conditions using Bill status Method Ends ====================== */


  /*====================== Update Orders Method Starts ====================== */
  const UpdateOrdersData = async () => {
    AHLLBilling.updateOrdersData(apiSchema).then((res) => {
      if (res?.data?.status == "Success") {
        if (getStatus == "closed") {
        } else if (getStatus == "cancelled") {
        }
        else if (getStatus == "cancelled") {
          alert("Updated successfully");
          router.push("./cancelledBill");
        } else if (getStatus == "finalized") {
          alert("Updated successfully");
          router.push("./finalisedBill");
        }
      } else {
        alert("something went wrong");
      }
    });
  };
  /*====================== Update Orders Method Ends ====================== */


  /*====================== Update Orders Alerts Section Starts ====================== */

  const updateHandler = async () => {
    if (getStatus == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }
    if (itemPrice === 0) {
      alert("bill amount cant be zero");
      return;
    }
    if (tableItemData !== null && tableItemData.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    updateOrderDetails();
  };

  /*====================== Update Orders Alerts Section Ends ====================== */



  /*======================Create Payment  Method Starts ====================== */
  const createPaymentOrder = async () => {
    AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
      console.log(`paymentorder:${res.data}`);
      if (res?.data?.medexOrderId) {
        apiSchema.medexorderId = res?.data?.medexOrderId;
        localStorage.setItem("orderId", apiSchema?.orderId);
        UpdateOrdersData();
        if (res?.data?.medexOrderId) {
          let razorpayLink = AHLLBilling.connectRazorpaygateway(
            res?.data?.medexOrderId,
            patientDetails?.mobileNo,
            patientDetails?.emailId,
            apiData?.patientId
          );
          console.log(`razorpayLink:${razorpayLink}`);
          router.push(razorpayLink);
        }
      }
    });
  };
  /*======================Create Payment  Method Ends ====================== */



  // console.log(tableItemData, "table item data"); 

  return (
    <div className="overflow-x-hidden">
      <div>
        {patientDetails === undefined || patientDetails === null ? (
          ""
        ) : (
          <Billinfo
            patientDetails={patientDetails}
            userInfo={userInfo}
          />
        )}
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
          // userInfo={userInfo}
          setPlanType={setPlanType}
          setRefferdId={setRefferdId}
          setRefferdName={setRefferdName}
          setRefferdDocor={setRefferdDocor}
          setRefferdDocorId={setRefferdDocorId}
          setPlanName={setPlanName}
          setPlanNameId={setPlanNameId}
          refferdName={refferdName}
          setFinalizedDate={setFinalizedDate}
          rateCardName={rateCardName}
          setRateCardId={setRateCardId}
          setTableItemData={setTableItemData}
          setRateCardName={setRateCardName}
          rateCard={rateCard}
          isCorporateNames={isCorporateNames}
          visitId={visitId}
          tableItemData={tableItemData}
        />
      </div>
      <div className="mb-4">
        <ItemsList
          disablePost={disablePost}
          ApiData={apiData}
          rateCardId={rateCardId}
          rateCardName={rateCardName}
          setTableItemData={setTableItemData}
          tableItemData={tableItemData}
          setItemList={setItemList}
          itemList={itemList}
          setItemPrice={setItemPrice}
        />
      </div>
      <div className="mb-4">
        <BillTotal
          ApiData={apiData}
          itemPrice={itemPrice}
          tableItemData={tableItemData}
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
          className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          {visitId ? "Create" : "Update"}
        </button>
      </div>
    </div>
  );
};
export default AllComponentView;
