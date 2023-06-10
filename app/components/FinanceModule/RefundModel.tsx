import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import creditNoteService from "../../services/creditNote.service";
import { useRouter } from 'next/router';
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import Router from "next/router";
import ordersService from "../../services/orders.service";
import AlertMesseages from "../Billing/AlertMesseages";


const RefundModel = ({

}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
  console.log("authToken", authToken)
  const orderId: any = router.query.orderId;

  const [customerDetails, setCusomerDetails] = useState<any>()
  const [creditNoteAPIData, setCreditNodeAPIData] = useState<any>()
  const [getRefundAmount, setRefundAmount] = useState<any>()
  const [transactionId, setTransactionId] = useState<any>()
  const [paymentDetails, setPaymentDetails] = useState<any>()
  const [accountDetails, setAccountDetails]= useState<any>()
  const [refundMode,setRefundMode] = useState<any>()
  const [alertMessage, setAlertMessage] = useState("");
  const [open, setOpen] = useState(false);
  const [remark, setRemark] = useState<any>()
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log("loggedInUser",loggedInUser)


  const getCreditNodeData = async () => {

    const getCreditNoteData =
      await creditNoteService.creditnoteByOrderId(
        orderId,
      );
    setCusomerDetails(getCreditNoteData?.data?.CreditNote?.[0]?.customerInfo)
    console.log(getCreditNoteData?.data?.CreditNote[0], "getCreditNoteData");
    setCreditNodeAPIData(getCreditNoteData?.data?.CreditNote?.[0])

  }

  const getOrderDetails = async () => {
    const medexOrder = await ordersService.getOrderByOrderId(
      orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    )
      .then((res) => (
        res?.data?.order
      ));
    console.log("order details from api", medexOrder)
    setPaymentDetails(medexOrder?.payments)
    setAccountDetails(medexOrder?.refundInfo)
  }


  useEffect(() => {
    getCreditNodeData();
    getOrderDetails();
  }, []);

  const getAgeFromEpoch = (dob: any) => {
    var currentDate = new Date(dob);
    if (dob == null || dob == "") {
      return false;
    } else {
      var diffYears = currentDate.getFullYear();
      var diffMonths = currentDate.getMonth();
      var diffDays = currentDate.getDate();

      var now = new Date();
      var currentYear = now.getFullYear();
      var currentMonth = now.getMonth();
      var currentDay = now.getDate();

      let yearAge = currentYear - diffYears;

      if (currentMonth >= diffMonths) var monthAge = currentMonth - diffMonths;
      else {
        yearAge--;
        var monthAge = 12 + currentMonth - diffMonths;
      }

      if (currentDay >= diffDays) var dateAge = currentDay - diffDays;
      else {
        monthAge--;
        var dateAge = 31 + currentDay - diffDays;

        if (monthAge < 0) {
          yearAge--;
        }
      }
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${monthAge == -1 ? 11 : monthAge
        }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };

  const handleRefundAmount = (e: any) => {
    if(e.target.value <= creditNoteAPIData?.creditAmount)
    {
      setRefundAmount(e.target.value)
    }else{
      setAlertMessage("Refund Amount Should not more then Credit Amount")
      setOpen(true)
    }
   
    console.log("eeee", e.target.value)
  }

  const handleTransactionId = (e: any) => {
    setTransactionId(e.target.value)
    console.log("eeee", e.target.value)
  }

  const handleRemark = (e: any) => {
    setRemark(e.target.value)
    console.log("eeee", e.target.value)
  }

  const refundModeDeatils = (e:any)=>{
    setRefundMode(e.target.value);
    console.log("eeee",e.target.value)
  }
  return (
    <div className="w-full  px-5 py-3 space-y-3">
      <form>

        <div>
          <div className="border-b">
            <div className="p-4 bg-surface mb-2  font-semibold text-center">Customer Details</div>
            <div className="border-b border-gray-200 px-4 py-6">

              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">Customer</dt>
                  <dd className="mt-1 text-sm text-secondary-900">
                    {customerDetails?.fullName} (
                    {getAgeFromEpoch(
                      dateNew(customerDetails?.dobInEpoch)
                    )}{" "}
                    | {customerDetails?.customerInfo?.gender})
                  </dd>

                </div>

                <div className="sm:col-span-1">
                  <div className="space-x-3 space-y-3">
                    <div
                      className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="Customer Dashboard"
                    >
                      <dt className="text-sm font-medium text-secondary-500">
                        Customer Identifier
                      </dt>
                      <dd className="mt-1 mr-4 text-sm inline-flex underline text-blue-800">
                        <button
                          onClick={() =>
                            Router.push(
                              `/customer/${customerDetails?.medexUID}`
                            )
                          }
                        >
                          {customerDetails?.appUserDisplayId
                            ? customerDetails?.appUserDisplayId
                            : customerDetails?.uhid}
                        </button>
                      </dd>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Contact Info
                  </dt>
                  <dd className="mt-1 text-sm text-secondary-900">
                    +91 {customerDetails?.phone} |{" "}
                    <span className="lg:break-all">
                      {customerDetails?.email}
                    </span>
                  </dd>
                </div>

                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">Address</dt>
                  <dd className="mt-1 text-sm text-secondary-900">
                    {customerDetails?.address}
                  </dd>
                </div>
              </div>
            </div>
            <div className="border-b border-gray-200 px-4 py-6">
              <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">Status</dt>
                  {creditNoteAPIData?.status ? (

                    <dd className="w-200 bg-openStatus text-green-800 text-sm font-medium  px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize">
                      <a>
                        {creditNoteAPIData?.status ? creditNoteAPIData?.status : null}
                      </a>
                    </dd>

                  ) : null}

                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">Credit Note Id</dt>
                  {creditNoteAPIData?.creditNoteDisplayId ? (

                    <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                      <a>
                        {creditNoteAPIData?.creditNoteDisplayId ? creditNoteAPIData?.creditNoteDisplayId : null}
                      </a>
                    </dd>

                  ) : null}

                </div>

                <div className="sm:col-span-1">
                  <div className="space-x-3 space-y-3">
                    <div
                      className="relative before:z-10 before:absolute before:left-4/5 before:-top-3 before:w-max before:max-w-xs before:-translate-x-4/5 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/4 after:-top-3 after:h-0 after:w-0 after:-translate-x-4/5 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                      data-tip="Customer Dashboard"
                    >
                      <dt className="text-sm font-medium text-gray-500">
                        {" "}
                        Bill No.
                      </dt>
                      <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                        <a>
                          {creditNoteAPIData?.invoiceDisplayId
                            ? creditNoteAPIData?.invoiceDisplayId
                            : "--"}
                        </a>
                      </dd>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Credit For
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.creditFor
                        ? creditNoteAPIData?.creditFor
                        : "--"}
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Credit Amount
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.creditAmount
                        ? creditNoteAPIData?.creditAmount
                        : "--"}
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Total Amount
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex text-lg font-bold">
                    <a>
                      {creditNoteAPIData?.totalAmount
                        ? creditNoteAPIData?.totalAmount
                        : "--"}
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Credit Note Created
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.createdAt
                        ? dateNew(creditNoteAPIData?.createdAt)
                        : "--"}
                    </a>
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-secondary-500">
                    Credit Note
                  </dt>
                  <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                    <a>
                      {creditNoteAPIData?.notes
                        ? creditNoteAPIData?.notes
                        : "--"}
                    </a>
                  </dd>
                </div>

              </div>
            </div>
            <div className="border-b border-gray-200 px-4 py-6">
              <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">
                <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                  <div className="shadow overflow-hidden border-b border-gray-200 ">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-background">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            S.NO
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            PACKAGE NAME
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            ITEM DETAILS
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            RATE CARD
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            ITEM STATUS
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            UNIT PRICE
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            QUANTITY
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            DISCOUNT
                          </th>


                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            GROSS VALUE
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            DISCOUNTED GROSS VALUE
                          </th>


                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            TAX AMOUNT
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            SPONSORED AMOUNT (%)
                          </th>


                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            NET VALUE
                          </th>

                        </tr>
                      </thead>
                      <tbody className="bg-onPrimary divide-y divide-gray-200">
                        {creditNoteAPIData?.lineItems?.[0] ? (
                          creditNoteAPIData?.lineItems.map((contest: any, idx: any) => {
                            console.log("mmm", contest);

                            return (
                              <tr
                                key={idx}>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {idx + 1}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.itemName ? contest?.itemName : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.itemDescription ? contest?.itemDescription : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.rateCardInfo?.rateCardName ? contest?.rateCardInfo?.rateCardName : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.status ? contest?.status : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.unitPrice ? contest?.unitPrice : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.quantity ? contest?.quantity : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.discountInfo?.discount ? contest?.discountInfo?.discount : 0}{"%"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.price ? contest?.price : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.priceAfterDiscount ? contest?.priceAfterDiscount : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.taxAmount ? contest?.taxAmount : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.sponsorshipAmount ? contest?.sponsorshipAmount : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.netValue ? contest?.netValue : 0}
                                </td>

                              </tr>

                            );
                          })
                        ) : null
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
            <div className="w-full border-b border-gray-200 p-4 ">
              <div className="overflow-x-auto sm:-mx-6 lg:-mx-11">

                <div className="align-middle inline-block w-full sm:px-6 lg:px-8">
                  <div className="p-4 bg-surface  font-semibold text-center">Payment Details</div>

                  <div className="shadow overflow-hidden border-b border-gray-200 ">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-background">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            S.NO
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            RECEIPT NO.
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            PAYMENT METHOD
                          </th>

                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            PAYMENT AMOUNT
                          </th>
                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            PAYMENT DATE
                          </th>


                          <th
                            scope="col"
                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                          >
                            PAYMENT STATUS
                          </th>

                        </tr>
                      </thead>
                      <tbody className="bg-onPrimary divide-y divide-gray-200">
                        {paymentDetails ? (
                          paymentDetails?.map((contest: any, idx: any) => {
                            console.log("mmm11111", contest);

                            return (
                              <tr
                                key={idx}>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {idx + 1}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.paymentDisplayId ? contest?.paymentDisplayId : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.paymentMethod ? contest?.paymentMethod : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.paymentAmount ? contest?.paymentAmount/100 : 0}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.paymentDate ? dateNew(contest?.paymentDate) : "--"}
                                </td>
                                <td className=" px-6 py-4 whitespace-nowrap text-sm text-secondary-500">
                                  {contest?.paymentStatus ? contest?.paymentStatus : "--"}
                                </td>
                              </tr>

                            );
                          })
                        ) : null
                        }
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="p-4 bg-surface font-semibold my-5 text-center">Account Details</div>
          <div className="border-b border-gray-200 px-4 py-6">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Account Name
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.accountName
                      ? accountDetails?.accountName
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Account No
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.accountNo
                      ? accountDetails?.accountNo
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  IFSC
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.ifsc
                      ? accountDetails?.ifsc
                      : "--"}
                  </a>
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-secondary-500">
                  Bank Name
                </dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex font-bold">
                  <a>
                    {accountDetails?.bankName
                      ? accountDetails?.bankName
                      : "--"}
                  </a>
                </dd>
              </div>

            </div>
          </div>

        </div>
        <div>
          <div className="p-4 bg-surface  font-semibold my-5 text-center">Enter Refund Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
            <select onChange={(e)=> refundModeDeatils(e)} value={refundMode}>
              <option>Select Refund Mode</option>
             
              <option>LoyaltyPoint</option>
              <option>Patient Deposit</option>
              <option>NEFT</option>
             
            </select>
            <input
              type="number"
              name="refundAmount"
              id="refundAmount"
              value={getRefundAmount}
              maxLength={8}
              onChange={(e) => handleRefundAmount(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Refund Amount"
            />
            <input
              type="text"
              name="transactionID"
              maxLength={34}
              onChange={(e) => handleTransactionId(e)}
              value={transactionId}
              id="transactionID"
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Transaction ID"
            />
          </div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2">
            <input
              type="text"
              name="remark"
              id="remark"
              maxLength={50}
              onChange={(e) => handleRemark(e)}
              value={remark}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Remark"
            />
          </div>
        </div>
        <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
          <button
            type="button"
            className="mb-10 inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-800 hover:bg-green-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
          >
            Submit
          </button>
        </div>
      </form>
      <AlertMesseages open={open} setOpen={setOpen} message={alertMessage} />
    </div>
  );
};
export default RefundModel;
