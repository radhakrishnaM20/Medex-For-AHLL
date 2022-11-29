// @ts-nocheck
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import ordersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import DailogBox from "../../components/Billing/DailogBox";
import usersService from "../../services/users.service";
import checkoutService from "../../services/checkout.service";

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

  const getPaymentDetailsByMedexOrder = async (checkoutId: any) => {
    const GettingAxios = await checkoutService.checkoutByCheckoutId(checkoutId,router?.query?.authToken);
    //console.log(`paymentdetails :${JSON.stringify(GettingAxios?.data)}`);
    setpaymentDetails(GettingAxios?.data);
    // GettingAxios?.data?.checkout?.map((checkouts: any) => {
    //   if (checkouts.paymentGateway === "Pine Labs") {
    //     gatewayName = checkouts.paymentGateway;
    //     settransactionData(checkouts?.paymentDetails?.TransactionData);
    //     pineLabsData = checkouts?.paymentDetails?.TransactionData;
    //     //console.log(checkouts?.paymentDetails,pineLabsData,"paymentDetails");
    //   }
    // });
    getAppUserId(
      GettingAxios?.data.checkout?.[0]?.referenceId,
      GettingAxios?.data
    );
  };

  const getAppUserId = async (patientId: any, checkoutData: any) => {
    const getUserData = await usersService.getAppUserInfo(patientId);
    setUserInfo(getUserData?.data?.user);
    console.log(getUserData?.data?.user, "getUserData from appUserId");
    updateHandler(checkoutData, getUserData?.data?.user);
  };

  useEffect(() => {
    if (router?.query?.checkoutId) {
      getPaymentDetailsByMedexOrder(router?.query?.checkoutId);
    } else {
      alert("Medex Order Id Not Found.Please Try Again....!");
    }
  }, [router?.query?.checkoutId]);

  const updateHandler = (responseData: any, userData: any) => {
    let payDetails = [];

    //console.log(responseData?.checkout, "payments");

    responseData?.checkout?.transactions?.map((payments: any, idx: any) => {
      let transactionInfo: any;

      transactionInfo = {
        paymentId: payments?.gatewayReferenceNo,
        paymentMode: payments?.paymentMethod,
        paymentAmount: Math.round(payments?.paymentAmount),
        paymentStatus: payments?.paymentStatus,
        paymentDate: payments?.paymentData,
        gateWay: payments?.paymentGateway,
      };
      payDetails.push(transactionInfo);
      console.log(transactionInfo, "payments");
    });

    const apiSchema = {
      checkoutId: router?.query?.checkoutId,
      facilityId: responseData?.checkout?.facilityInfo?.facilityId, 
      transactionInfo: payDetails,
      //userData?.facilities?.[0]?.facilityId, //loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    };
    //medexOrderId: router?.query?.medexOrderId,
    console.log(apiSchema, loggedInUser, "apischema");
    ordersService.updateTransactionInfoBycheckoutId(apiSchema,router?.query?.authToken).then((res) => {
      console.log(res, "<=======Response from post");
      router.push("openBill");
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
          {gatewayName === "Pine Labs" ? (
            <div className="border-t border-gray-200">
              <dl>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Transaction Id
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {transactionData
                      ?.filter((data) => data.Tag === "TID")
                      .map((filteredData) => filteredData.Value)}
                  </dd>
                  <dt className="text-sm font-medium text-gray-500">
                    Order Amount
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {transactionData
                      ?.filter((data) => data.Tag === "Amount")
                      .map((filteredData) => filteredData.Value)}
                  </dd>
                </div>
                <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    Discount Amount
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">{0}</dd>
                  <dt className="text-sm font-medium text-gray-500">
                    Paid Amount
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {transactionData
                      ?.filter((data) => data.Tag === "FinalAmount")
                      .map((filteredData) => filteredData.Value / 100)}
                  </dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">
                    currency
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">INR</dd>
                  <dt className="text-sm font-medium text-gray-500">Status</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {medexPaymentDetails?.paymentDetails?.ResponseMessage}
                  </dd>
                </div>
                <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Mode</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {transactionData
                      ?.filter((data) => data.Tag === "PaymentMode")
                      .map((filteredData) => filteredData.Value)}
                  </dd>
                  <dt className="text-sm font-medium text-gray-500">Bank</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                    {transactionData
                      ?.filter((data) => data.Tag === "Acquirer Name")
                      .map((filteredData) => filteredData.Value)}
                  </dd>
                </div>
                <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Wallet</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">{}</dd>
                  <dt className="text-sm font-medium text-gray-500">Email</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">{}</dd>
                </div>
                <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                  <dt className="text-sm font-medium text-gray-500">Contact</dt>
                  <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">{}</dd>
                </div>
              </dl>
            </div>
          ) : (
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
                  <dt className="text-sm font-medium text-gray-500">
                    currency
                  </dt>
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
          )}
        </div>
        <div className="flex justify-end">
          <button
            disabled={true}
            onClick={updateHandler}
            type="submit"
            className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Proceed
          </button>
        </div>
      </div>
      <div>
        <DailogBox
          open={open}
          setOpen={setOpen}
          titleDataValue={titleDataValue}
        />
      </div>
    </>
  );
};
export default PaymentSuccess;
