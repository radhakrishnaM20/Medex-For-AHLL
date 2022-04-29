import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import AppUserId from "../../services/getAppUserId.service";
import iam from "../../services/iam.service";


const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const isCorporateNames = ["APLOLLO" , "IBM" , "TCS" , "HNG"];

  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState(-1);
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");
  const [getPlanType, setPlanType] = useState("");
  const [planTypeId, setPlanId] = useState("");
  const [planName, setPlanName] = useState("");
  const [planNameId, setPlanNameId] = useState("");
  const [refferdId, setRefferdId] = useState("");
  const [refferdName, setRefferdName] = useState("");
  const [refferdDoctor, setRefferdDocor] = useState("");
  const [refferdDoctorId, setRefferdDocorId] = useState("");
  const [facilityID, setFacilityID] = useState("");
  const [visitId, setVisitId] = useState();
  const [finalizedDate, setFinalizedDate] = useState();
  const [searchValue, setSearchValue] = useState();
  const [rateCardId, setRateCardId] = useState();
  const [rateCardName, setRateCardName] = useState("");
  const [userInfo, setUserInfo] = useState();
  const [rateCard, setRateCard] = useState([]);
  const [rateCardData, setRateCardData] = useState()
  const [isCorporateName , setIsCorporateNames] = useState(isCorporateNames)
  const [rateCardNameId, setRateCardNameId] = useState({ name: "", id: "" })

  const itemsDataList: any = [];


  console.log(
    planName,
    planNameId,
    getPlanType,
    planTypeId,
    " details of plan"
  );
  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    "rateCard In Parent Component"
  );
  console.log(userInfo, "info.....")
  const queryId: any = router.query?.visitId;
  let vistId: any;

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
        console.log(`apidata : ${GettingAxios.data.ahllOrder}`);
        // console.log(`GettingAxiosdataahllPaymentsV2 : ${GettingAxios.data}`)
        setVisitId(GettingAxios.data.ahllOrder.vistId);
        let apiDataItemList = GettingAxios.data.ahllOrder.itemList;
        console.log(apiDataItemList, "APidataItemList");
        setTableItemData(apiDataItemList ? apiDataItemList : []);

        for (var i = 0; i < tableItemData.length; i++) {
          itemsDataList.push(tableItemData[i]);
        }

        let apiDataPtientDetais = GettingAxios.data.ahllOrder.patientDetails;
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
        // getAppUserId(GettingAxios?.data?.ahllVisit?.patientId);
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
    } catch (error: any) {
      console.log(error.message);
    }
  };
 

  //*************Setting rate Card Usng Logged in User Facility ID Starts ******************* */

  const cardDataHandler = async () => {
    const facilityIdFromLoggedInUser = await iam.getFacilityByFacilityId(
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setRateCard(facilityIdFromLoggedInUser?.data?.facility?.rateCards);
  };

  //*************Setting rate Card Usng Logged in User Facility ID Ends ******************* */

  // const rateCardHandler = (rateCardData:any) => {
  //   let cardTypeText = rateCardData.target.options[rateCardData.target.options.selectedIndex].text;
  //   let cardTypeValue = rateCardData.target.value;
  //   setRateCardId(cardTypeValue);
  //   setRateCardName(cardTypeText);
  //   console.log(cardTypeText, cardTypeValue, "Card Options Values and text")
  // };

  const getAppUserId = async () => {
    console.log(`user info getUserData patientId ${apiData?.patientId}`);
    const getUserData = await AppUserId.getAppUserInfo(apiData?.patientId);
    (getUserData?.data?.user !== undefined && getUserData?.data?.user !== null) ? setUserInfo(getUserData?.data?.user) : console.log(getUserData, "user info getUserData1");
    console.log(`user info getUserData1 ${JSON.stringify(userInfo)}`);
  };

  useEffect(() => {
    getData();
    cardDataHandler()

  }, [loggedInUser]);

  useEffect(() => {
    setGetStatus(apiData?.status);
    // setPlanType(apiData?.planType);
  }, [apiData]);

  useEffect(() => {
    getAppUserId();
  }, [])
  console.log(userInfo, "APIdata...")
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
    if (tableItemData !== null && tableItemData.length === 0) {
      alert("Please add Service(s) against the order ...!");
      return;
    }
    if (tableItemData === null) {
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
          userInfo={userInfo}
          setPlanType={setPlanType}
          setRefferdId={setRefferdId}
          setRefferdName={setRefferdName}
          setRefferdDocor={setRefferdDocor}
          setRefferdDocorId={setRefferdDocorId}
          setPlanName={setPlanName}
          setPlanNameId={setPlanNameId}
          refferdName={refferdName}
          setFinalizedDate={setFinalizedDate}
          rateCardId={rateCardId}
          rateCardName={rateCardName}
          setRateCardId={setRateCardId}
          setRateCardName={setRateCardName}
          setRateCardData={setRateCardData}
          rateCard={rateCard}
          setRateCardNameId={setRateCardNameId}
          isCorporateNames ={isCorporateNames}

        />
      </div>
      <div className="mb-4">
        <ItemsList
          disablePost={disablePost}
          ApiData={apiData}
          rateCardId={rateCardId}
          rateCardName={rateCardName}
          setRateCardId={setRateCardId}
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
