import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";

const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
  const router = useRouter();

  const [apiData, setApiData] = useState<any>([]);
  const [tableItemData, setTableItemData] = useState([]);
  const [getStatus, setGetStatus] = useState();
  const [cancelReason, setCancelReason] = useState("");
  const [patientDetails, setPatientDetails] = useState();
  const [itemPrice, setItemPrice] = useState(-1);
  const [itemList, setItemList] = useState([]);
  const [paymentMode, setPaymentMode] = useState("unpaid");
  const [vistDetails, setVisitId] = useState();
  console.log(getStatus, "status");
  const itemsDataList: any = [];

   
   const queryId:any=router.query?.visitId;
   let vistId:any;
   //console.log(queryId, "visitId ");
  // console.log(tableItemData, "item data from filter");
  const getData = async () => {
    try {
      // console.log(`orderId:${orderId}`);
      let GettingAxios;
      if(orderId){
        GettingAxios = await AHLLBilling.getOrdersByOrderId(orderId);
        setApiData(GettingAxios.data.ahllOrder);
        setVisitId(GettingAxios.data.ahllOrder.vistId);
        let apiDataItemList = GettingAxios.data.ahllOrder.itemList;
      setTableItemData(apiDataItemList?apiDataItemList:[]);
      for (var i = 0; i < tableItemData.length; i++) {
        itemsDataList.push(tableItemData[i]);
      }

      let apiDataPtientDetais = GettingAxios.data.ahllOrder.patientDetails;
      setItemList(apiDataItemList);
      apiDataPtientDetais.map((patientDetails: any, idx: any) => {
        console.log(patientDetails,"apiDataPtientDetais");
        setPatientDetails(patientDetails);
        
        setItemPrice(
          apiDataItemList.reduce(function (accumulator: any, item: any) {
            return Number(accumulator) + Number(item?.price * item?.quantity);
          }, 0)
        );

      });
      }
       if(queryId)
      {
        vistId=queryId;
        
        GettingAxios = await AHLLBilling.getPDetailsByVisit(queryId);
        setApiData(GettingAxios.data.ahllVisit);
        console.log(GettingAxios.data.ahllVisit,"vistId");
        setVisitId(queryId);
        let apiDataItemList = GettingAxios.data.ahllVisit.itemList;
      setTableItemData(apiDataItemList?apiDataItemList:[]);
      for (var i = 0; i < tableItemData.length; i++) {
        itemsDataList.push(tableItemData[i]);
      }

      let apiDataPtientDetais = GettingAxios.data.ahllVisit.patientDetails;
      setItemList(apiDataItemList);
      apiDataPtientDetais.map((patientDetails: any, idx: any) => {
        console.log(patientDetails,"apiDataPtientDetais");
        setPatientDetails(patientDetails);
      });

      setItemPrice(
        apiDataItemList.reduce(function (accumulator: any, item: any) {
          return Number(accumulator) + Number(item?.price * item?.quantity);
        }, 0)
      );

      }
       
      //  console.log(
      //     GettingAxios.data,
      //     "response data in api page of gettinaxios"
      //   );
      //setApiData(GettingAxios.data.ahllVisit);
      // console.log(`GettingAxios:${GettingAxios.data.ahllOrder}`);
      console.log(apiData, "apiData");

      
      
    } catch (error: any) {
      console.log(error.message);
    }
  };
  // console.log(getStatus, "api data in all components");

  // const  getPatientVisitId=async(e:any)=>{
  //   const gettingPatientVisitId = await AHLLBilling.getPDetailsByVisit(e).then((response)=>{
  //     const VisitresponseData = JSON.parse(JSON.stringify(response));
  //     console.log(VisitresponseData?.data?.ahllVisit," Calling patientVisit ID");
  //     setVisitId(VisitresponseData?.data?.ahllVisit)
  //   })
  // }
  useEffect(() => {
    getData();
    //getPatientVisitId("11574e9b-839f-4f4c-a9d1-e94a5ddafba7");

  }, []);
  useEffect(() => {
    setGetStatus(apiData?.status);
  }, [getData]);
  


  // console.log(paymentMode, "status on on change in parent ////////");

  // console.log(tableItemData, "tableItem Data api schema");
  const apiSchema = {
    patientId: apiData?.patientId,
    itemList: tableItemData,

    orderTotalPrice: itemPrice?itemPrice:apiData?.orderTotalPrice,
    orderDate: apiData?.orderDate,
    discountAmount: apiData?.discountAmount,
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
    orderId: apiData?.orderId,
    paymentMode:"" ,
    cancelReason: cancelReason,
    reopenReason: "",
    finalizedDate: "",
    paymentstatus: paymentMode,
    visitId:vistDetails
  };
console.log(apiSchema,"apiSchema")
  const updateHandler = () => {
    if (getStatus == "cancelled" && cancelReason == "") {
      alert("Please say the reason for cancel");
      return;
    }
    if (itemPrice === 0) {
      alert("bill amount cant be zero");
      return;
    }
    if(tableItemData.length===0)
    {
      alert('Please add Service(s) against the order ...!');
      return;
    }
    AHLLBilling.updateOrdersData(apiSchema).then((res) => {
      // console.log(res, "<=======Response from post");
      if (res?.data?.status == "Success") {
        alert("Updated successfully");
        if (getStatus == "open") {
          router.push("./openBill");
        } else if (getStatus == "close") {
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
        <Billinfo ApiData={apiData} patientDetails={patientDetails} visitId={queryId} />
      </div>
      <div>
        <BillingDetails
          reOpenStatus={reOpenStatus}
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
