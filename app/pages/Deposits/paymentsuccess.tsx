// @ts-nocheck
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import AppUserId from "../../services/getAppUserId.service";
import DailogBox from "../../components/Billing/DailogBox";
import depositservice from "../../services/deposit.service";

const PaymentSuccess = () => {
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [open, setOpen] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [medexPaymentDetails, setpaymentDetails] = useState({});
  const [userInfo, setUserInfo] = useState({});
  const [transactionData, settransactionData] = useState([]);
  const patientDetails = localStorage.getItem("pdetails");

  let pineLabsData: any = [];
  console.log(`patientDetails :${patientDetails}`);
  let gatewayName = "";
  const getPaymentDetailsByMedexOrder = async (medexOrderId: any) => {
    const GettingAxios = await AHLLBilling.checkoutByOrderId(
      medexOrderId
    );
    //console.log(`paymentdetails :${JSON.stringify(GettingAxios?.data)}`);
    setpaymentDetails(GettingAxios?.data);
    GettingAxios?.data?.checkout.map((checkouts: any) => {
      if (checkouts.paymentGateway === "Pine Labs") {
        gatewayName = checkouts.paymentGateway;
        settransactionData(checkouts?.paymentDetails?.TransactionData);
        pineLabsData = checkouts?.paymentDetails?.TransactionData;
        //console.log(checkouts?.paymentDetails,pineLabsData,"paymentDetails");
      }
    })
    getAppUserId(GettingAxios?.data.checkout?.[0]?.referenceId, GettingAxios?.data);
  };

  const getAppUserId = async (patientId: any, medexOrderData: any) => {
    const getUserData = await AppUserId.getAppUserInfo(patientId);
    setUserInfo(getUserData?.data?.user);
    console.log(getUserData?.data?.user, "getUserData from appUserId");
    updateHandler(medexOrderData, getUserData?.data?.user);
  };

  useEffect(() => {
    if (router?.query?.medexOrderId) {
      getPaymentDetailsByMedexOrder(router?.query?.medexOrderId);

    } else {
      alert("Medex Order Id Not Found.Please Try Again....!");
    }
  }, [router?.query?.medexOrderId]);

  const updateHandler = (responseData: any, userData: any) => {

    let payDetails = [];

    //console.log(responseData?.checkout, "payments");

    responseData?.checkout?.map((payments: any, idx: any) => {
      let transactionInfo: any;
      if (payments.paymentGateway === "Pine Labs") {

        var transactionDate = payments?.paymentDetails?.TransactionData?.filter(data => data.Tag === "Transaction Date").map(filteredData => (
          filteredData.Value
        ))[0];

        var transactionTime = new Date(payments?.paymentDetails?.TransactionData?.filter(data => data.Tag === "Transaction Time").map(filteredData => (
          filteredData.Value
        ))).toLocaleDateString("en-US");

        let paymentMode = payments?.paymentDetails?.TransactionData?.filter(data => data.Tag === "PaymentMode").map(filteredData => (
          filteredData.Value
        ))[0];

        let amount = payments?.paymentDetails?.TransactionData?.filter(data => data.Tag === "FinalAmount").map(filteredData => (
          filteredData.Value
        ));
       
        if (payments?.paymentDetails?.ResponseMessage !== null || payments?.paymentDetails?.ResponseMessage !== undefined) {
         
          transactionInfo = {
            paymentId: payments?.checkoutId,
            paymentMode: paymentMode,
            paymentAmount: Math.round(amount),
            paymentStatus: payments?.paymentDetails?.ResponseMessage,
            paymentDate: transactionDate,
            gateWay: payments?.paymentGateway
          }
          payDetails.push(transactionInfo);
          console.log(transactionInfo, "payments");
        }
      }
      if (payments.paymentGateway === "Razor Pay") {
        if (payments?.paymentDetails?.method !== null || payments?.paymentDetails?.method !== undefined) {
          transactionInfo = {
            paymentId: payments?.checkoutId,
            paymentMode: payments?.paymentDetails?.method,
            paymentAmount: payments?.paymentDetails?.amount,
            paymentStatus: payments?.paymentDetails?.status,
            created_at: payments?.paymentDetails?.created_at,
            gateWay: payments?.paymentGateway
          }
          payDetails.push(transactionInfo);
          console.log(transactionInfo, "razor pay");
        }
      }
      else {
        if (payments?.paymentDetails?.method === undefined || payments?.paymentDetails?.method === null) {
        }
        else
        {
          transactionInfo = {
            paymentId: payments?.checkoutId,
            paymentMode: payments?.paymentDetails?.method,
            paymentAmount: payments?.paymentDetails?.amount,
            paymentStatus: payments?.paymentDetails?.status,
            created_at: payments?.paymentDetails?.created_at,
            gateWay: payments?.paymentGateway
          }
          payDetails.push(transactionInfo);
          console.log(transactionInfo, "payments1");
        }
      }
    });


    
    // if (gatewayName === "Pine Labs") {
    //   var transactionDate = pineLabsData.filter(data => data.Tag === "Transaction Date").map(filteredData => (
    //     filteredData.Value
    //   ))[0];

    //   var transactionTime = new Date(pineLabsData.filter(data => data.Tag === "Transaction Time").map(filteredData => (
    //     filteredData.Value
    //   ))).toLocaleDateString("en-US");

    //   let paymentMode = pineLabsData.filter(data => data.Tag === "PaymentMode").map(filteredData => (
    //     filteredData.Value
    //   ))[0];

    //   let amount = pineLabsData.filter(data => data.Tag === "FinalAmount").map(filteredData => (
    //     filteredData.Value
    //   ));

    //   console.log(responseData, "paymentMode");


    // }
    // else if (responseData?.checkout?.paymentGateway === "Razor Pay") {
    //   //alert(responseData?.paymentDetails);
    //   responseData?.checkout?.map((payments: any, idx: any) => {
    //     if (payments?.paymentDetails?.method !== null || payments?.paymentDetails?.method !== undefined) {
    //       transactionInfo = {
    //         paymentId: payments?.checkoutId,
    //         paymentMode: payments?.paymentDetails?.method,
    //         paymentAmount: payments?.paymentDetails?.amount,
    //         paymentStatus: payments?.paymentDetails?.status,
    //         created_at: payments?.paymentDetails?.created_at,
    //         gateWay: payments?.paymentGateway
    //       }
    //       payDetails.push(transactionInfo);
    //       console.log(transactionInfo, "razor pay");
    //     }
    //   });
    // }
    // else {
    //   responseData?.checkout?.map((payments: any, idx: any) => {
    //     if (payments?.paymentDetails?.method !== undefined || payments?.paymentDetails?.method !== null) {
    //       transactionInfo = {
    //         paymentId: payments?.checkoutId,
    //         paymentMode: payments?.paymentDetails?.method,
    //         paymentAmount: payments?.paymentDetails?.amount,
    //         paymentStatus: payments?.paymentDetails?.status,
    //         created_at: payments?.paymentDetails?.created_at,
    //         gateWay: payments?.paymentGateway
    //       }
    //       payDetails.push(transactionInfo);
    //     }
    //   })
    // }

    const apiSchema = {
      depositId: router?.query?.medexOrderId,
      facilityId: userData?.facilities?.[0]?.facilityId, //loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      transactionInfo: payDetails,
    };
    //medexOrderId: router?.query?.medexOrderId,
    console.log(apiSchema, loggedInUser, "apischema");
    depositservice.updateTransactionInfoByDepositId(apiSchema).then((res) => {
      console.log(res, "<=======Response from post");
     // router.push("/Deposits/depositDashboard")
    });

  };

  return (
    <>
      <div>
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Personal Information
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500"></p>
          </div>
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Order Id</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {localStorage.getItem("orderId")}
                </dd>
                <dt className="text-sm font-medium text-gray-500">
                  Patient Name
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {userInfo?.appUserInfo?.name}
                </dd>
              </div>
              <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Mobile No</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {userInfo?.appUserInfo?.mobileNumber}
                </dd>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {userInfo?.appUserInfo?.email}
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Address</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {userInfo?.appUserInfo?.permanentAddress?.address +
                    "," +
                    userInfo?.appUserInfo?.permanentAddress?.address1 +
                    "," +
                    userInfo?.appUserInfo?.permanentAddress?.pincode +
                    "," +
                    userInfo?.appUserInfo?.permanentAddress?.state +
                    "," +
                    userInfo?.appUserInfo?.permanentAddress?.country}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          <div className="px-4 py-5 sm:px-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Payment Information
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500"></p>
          </div>
          {gatewayName === "Pine Labs" ?
            (
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Transaction Id
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {
                        transactionData?.filter(data => data.Tag === "TID").map(filteredData => (
                          filteredData.Value
                        ))
                      }
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">
                      Order Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {transactionData?.filter(data => data.Tag === "Amount").map(filteredData => (
                        filteredData.Value
                      ))
                      }
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Discount Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {0}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">
                      Paid Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {
                        transactionData?.filter(data => data.Tag === "FinalAmount").map(filteredData => (
                          filteredData.Value / 100
                        ))
                      }
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">currency</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      INR
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Status</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.ResponseMessage}
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Mode</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {
                        transactionData?.filter(data => data.Tag === "PaymentMode").map(filteredData => (
                          filteredData.Value
                        ))}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Bank</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {
                        transactionData?.filter(data => data.Tag === "Acquirer Name").map(filteredData => (
                          filteredData.Value
                        ))
                      }
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Wallet</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      { }
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {
                      }
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Contact</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      { }
                    </dd>
                  </div>
                </dl>
              </div>

            )
            : (
              <div className="border-t border-gray-200">
                <dl>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Transaction Id
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.orderId}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">
                      Order Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.orderAmount
                        ? medexPaymentDetails?.orderAmount / 100
                        : 0}
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">
                      Discount Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.discountAmount}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">
                      Paid Amount
                    </dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails
                        ? medexPaymentDetails?.paymentDetails?.amount / 100
                        : 0}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">currency</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.currency}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Status</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.status}
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Mode</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.method}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Bank</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.bank}
                    </dd>
                  </div>
                  <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Wallet</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.wallet}
                    </dd>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.email}
                    </dd>
                  </div>
                  <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Contact</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                      {medexPaymentDetails?.paymentDetails?.contact}
                    </dd>
                  </div>
                </dl>
              </div>
            )
          }

        </div>
        <div className="flex justify-end">
          <button disabled={true}
            onClick={updateHandler}
            type="submit"
            className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Proceed
          </button>
        </div>
      </div>
      <div>
        <DailogBox open={open} setOpen={setOpen} titleDataValue={titleDataValue} />
      </div>

    </>
  );
};
export default PaymentSuccess;

