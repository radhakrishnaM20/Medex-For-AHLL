// @ts-nocheck
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import AppUserId from "../../services/getAppUserId.service";
import DailogBox from "../../components/billsupportDashboard/DailogBox";

const PaymentSuccess = () => {
  const router = useRouter();
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [open,setOpen]=useState(false)
  const [titleDataValue,setTitleDatavalue]=useState("")
  const [paymentDetails, setpaymentDetails] = useState({});
  const [userInfo, setUserInfo] = useState({});
  const patientDetails = localStorage.getItem("pdetails");
  console.log(`patientDetails :${patientDetails}`);
  const getPaymentDetailsByMedexOrder = async (medexOrderId: any) => {
    const GettingAxios = await AHLLBilling.getSpecificOrderByMedexOrderId(
      medexOrderId
    );
    console.log(`payment details :${JSON.stringify(GettingAxios?.data)}`);
    setpaymentDetails(GettingAxios?.data);
    getAppUserId(GettingAxios?.data.userReferenceId);
  };
  const getAppUserId = async (patientId: any) => {
    const getUserData = await AppUserId.getAppUserInfo(patientId);
    setUserInfo(getUserData?.data?.user);
    console.log(getUserData?.data?.user, "getUserData from appUserId");
  };
  useEffect(() => {
    if (router?.query?.medexOrderId) {
      getPaymentDetailsByMedexOrder(router?.query?.medexOrderId);
    } else {
      alert("Medex Order Id Not Found.Please Try Again....!");
    }
  }, []);

  const updateHandler = () => {
    const apiSchema = {
      orderId: localStorage.getItem("orderId"),
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
      medexOrderId: router?.query?.medexOrderId,
      transactionInfo: paymentDetails?.paymentDetails,
    };

    AHLLBilling.updateTransactionInfoByOrderId(apiSchema).then((res) => {
      console.log(res, "<=======Response from post");
      if (res?.data?.status == "Success") {
//         res?.data?.ahllOrder?.itemList?.map((item: any) => {
//           let createOrder = {
//             itemInfo: {
//               itemId: item?.itemId,
//               itemName: item?.itemDetails?.itemDetailsName,
//               itemPrice: item?.price,
//               itemQuantity: item?.quantity,
//               serviceGroup: {
//                 serviceGroupId: item?.serviceGroup?.serviceGroupId,
//                 serviceGroupName: item?.serviceGroup?.serviceGroupName,
//               },
//               serviceSubGroup: {
//                 serviceSubGroupId: item?.serviceSubGroup?.serviceSubGroupId,
//                 serviceSubGroupName: item?.serviceSubGroup?.serviceSubGroupName,
//               },
//             },
//             location: {
//               locationId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
//               locationName:
//                 loggedInUser?.decodedTokenInfo?.facility?.facilityName,
//             },
//             paymentInfo: {
//               paymentId: "",
//               paymentDate: 1649845468,
//               paymentMode: "",
//               totalPrice: item?.price,
//               discountAmount: 0,
//             },
//             patientInfo: {
//               patientId: res?.data?.ahllOrder?.patientId,
//               title: userInfo?.appUserInfo?.title,
//               firstName: userInfo?.appUserInfo?.firstName,
//               lastname: userInfo?.appUserInfo?.lastName,
//               phone: userInfo?.appUserInfo?.mobileNumber,
//               gender: userInfo?.appUserInfo?.gender,
//               email: userInfo?.appUserInfo?.email,
//               dob: userInfo?.appUserInfo?.dobInEpoch,
//               address:
//                 userInfo?.appUserInfo?.permanentAddress?.address +
//                 "," +
//                 userInfo?.appUserInfo?.permanentAddress?.address1 +
//                 "," +
//                 userInfo?.appUserInfo?.permanentAddress?.pincode +
//                 "," +
//                 userInfo?.appUserInfo?.permanentAddress?.state +
//                 "," +
//                 userInfo?.appUserInfo?.permanentAddress?.country,
//             },
//           };
//           console.log(`createOrder:${JSON.stringify(createOrder)}`);
//           /*
//           commented by RK due to we no need to push order items to com because we are using pubsub API in the backend services.
//           Please note it if you enable below code

//           AHLLBilling.comOrderCreate(createOrder).then((comRes) => {
//             if (res.status === 201) {
//               let refSchema = {
//                 filter: {
//                   orderId: res?.data?.ahllOrder?.orderId,
//                   facilityId: res?.data?.ahllOrder?.facilityId,
//                   "itemList.itemId": item?.itemId,
//                 },
//                 comreferrenceId: comRes?.data?.data?.medexOrderId,
//               };
//               if (
//                 refSchema.filter.orderId == null ||
//                 refSchema.filter.facilityId == null ||
//                 refSchema.comreferrenceId == null
//               ) {
//                 alert("something went wrong please fill data properly!!");
//               } else {
//                 AHLLBilling.createReferenceId(refSchema).then((refRes) => {
//                   console.log(refRes?.data, "refSchema to referrence id");
//                 });
//               }
//             }
//           });
// */
//         });
        // alert("Updated successfully");
        // router.push("./openBill");
        setTitleDatavalue("Updated Successfully");
        setOpen(true);
      } else {
        // alert("something went wrong");
        setTitleDatavalue("something went wrong");
        setOpen(true);
      }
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
          <div className="border-t border-gray-200">
            <dl>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Transaction Id
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.orderId}
                </dd>
                <dt className="text-sm font-medium text-gray-500">
                  Order Amount
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.orderAmount
                    ? paymentDetails?.orderAmount / 100
                    : 0}
                </dd>
              </div>
              <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">
                  Discount Amount
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.discountAmount}
                </dd>
                <dt className="text-sm font-medium text-gray-500">
                  Paid Amount
                </dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails
                    ? paymentDetails?.paymentDetails?.amount / 100
                    : 0}
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">currency</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.currency}
                </dd>
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.status}
                </dd>
              </div>
              <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Mode</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.method}
                </dd>
                <dt className="text-sm font-medium text-gray-500">Bank</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.bank}
                </dd>
              </div>
              <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Wallet</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.wallet}
                </dd>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.email}
                </dd>
              </div>
              <div className="bg-white-50 px-4 py-5 sm:grid sm:grid-cols-4 sm:gap-4 sm:px-6">
                <dt className="text-sm font-medium text-gray-500">Contact</dt>
                <dd className="mt-1 text-sm text-gray-900 sm:mt-0 ">
                  {paymentDetails?.paymentDetails?.contact}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={updateHandler}
            type="submit"
            className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Proceed
          </button>
        </div>
      </div>
      <div>
      <DailogBox open={open}setOpen={setOpen}titleDataValue={titleDataValue}/>
      </div>
      

    </>
  );
};
export default PaymentSuccess;
