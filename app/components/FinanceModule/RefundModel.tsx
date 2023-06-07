import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import BillCustomerInfo from "../Billing/BillCustomerInfo";
import creditNoteService from "../../services/creditNote.service";
import { useRouter } from 'next/router';
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import Router from "next/router";

const RefundModel = ({
  apiSchemaData,
  setApiSchemaData,
}: any) => {
  const router = useRouter();
  const { authToken }: any = useRouter().query;
console.log("authToken",authToken)
  const orderId: any = router.query.orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [customerDetails, setCusomerDetails] = useState<any>()


  useEffect(() => {
    const getCreditNodeData = async () => {

      const getCreditNoteData =
        await creditNoteService.creditnoteByOrderId(
          orderId,
        
        );
      setCusomerDetails(getCreditNoteData?.data?.CreditNote?.[0]?.customerInfo)
      // creditNoteData = getCreditNoteData?.data?.CreditNote;
      console.log(getCreditNoteData?.data?.CreditNote[0], "getCreditNoteData");


    }
    getCreditNodeData(); // run it, run it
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
      let age = `${yearAge > 0 ? yearAge + "Yrs" : ""}  ${
        monthAge == -1 ? 11 : monthAge 
      }Mths  ${dateAge > 0 ? dateAge + "Days" : ""} `;
      return age;
    }
  };


  return (
    <div className="w-full  px-5 py-3 space-y-3">
      <form
      //   onSubmit={handleSubmit(reasonHandler)}
      >

        <div>
          <div className="border-b">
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
                  {/* <div className="relative flex items-start grid grid-cols-9 ml-2">
                    {customerType?.map((feedbackType: any) =>
                      customerType.length ?
                        <>
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip={feedbackType?.id}
                          >
                            <img
                              className="h-8 w-auto mt-1"
                              src={feedbackType?.src}
                              alt="AHLL"
                            />
                          </div>
                        </>
                        : null
                    )}
                    <div>
                      {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
                        ?.isCustomerInternational ? (
                        <>
                          <div
                            className="relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="International"
                          >
                            <img
                              className="h-8 w-auto px-1 mt-1"
                              src="/customerType/international.png"
                              alt="AHLL"
                            />
                          </div>
                        </>
                      ) : customerDetails?.customerInfo?.appUserInfo
                        ?.identificationDetails?.isCustomerDomestic ? (
                        <>
                          <div
                            className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                            data-tip="domestic"
                          >
                            <img
                              className="h-8 w-auto px-1"
                              src="/customerType/domestic.png"
                              alt="AHLL"
                            />
                          </div>
                        </>
                      ) : null}
                    </div>

                    {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
                      ?.isCustomerMlc ? (
                      <>
                        <div
                          className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                          data-tip="MLC"
                        >
                          <img
                            className="h-8 w-auto px-1"
                            src="/customerType/mlc.png"
                            alt="AHLL"
                          />
                        </div>
                      </>
                    ) : (
                      ""
                    )}
                    {customerDetails?.customerInfo?.appUserInfo?.identificationDetails
                      ?.isCustomerVip ? (
                      <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="VIP"
                      >
                        <img
                          className="h-8 w-auto px-1"
                          src="/customerType/vip.png"
                          alt="AHLL"
                        />
                      </div>
                    ) : null}
                  </div> */}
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
          </div>
          <div className="p-4 bg-surface font-semibold my-5 text-center">Account Details</div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label>Account Name</label>
              <input
                type="text"
                name="accountName"
                id="accountName"
                // value={refundDetailsBank?.accountName}
                maxLength={60}
                // onChange={(e) => getBankDetails(e)}
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Account Name"
              />
            </div>
            <div>
              <label>Account No</label>
              <input
                type="text"
                name="accountNo"
                maxLength={34}
                // onChange={(e) => getBankDetails(e)}
                // value={refundDetailsBank?.accountNo}
                id="accountNo"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Account No"
              />
            </div>
            <div>
              <label>IFSC</label>
              <input
                type="text"
                name="ifsc"
                maxLength={11}
                // onChange={(e) => getBankDetails(e)}
                // value={refundDetailsBank?.ifsc}
                id="ifsc"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="IFSC"
              />
            </div>
            <div>
              <label>Bank Name</label>
              <input
                type="text"
                name="bankName"
                maxLength={30}
                // onChange={(e) => getBankDetails(e)}
                // value={refundDetailsBank?.bankName}
                id="bankName"
                className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
                placeholder="Bank Name"
              />
            </div>

            {/* <div
              className="sm:col-span-1 mt-3  w-44"
              // onMouseEnter={() => setShowDocuments(true)}
              // onMouseLeave={() => setShowDocuments(false)}
            >
              <p className="text-sm font-medium text-gray-500 -mt-3">
                Upload Documents.
              </p>
              <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex">
                <label className="w-44 flex flex-col items-center  bg-white text-blue rounded-lg shadow-sm tracking-wide uppercase border border-blue cursor-pointer ">
                  <svg
                    className="w-6 h-6"
                    fill="currentColor"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                  >
                    <path d="M16.88 9.1A4 4 0 0 1 16 17H5a5 5 0 0 1-1-9.9V7a3 3 0 0 1 4.52-2.59A4.98 4.98 0 0 1 17 8c0 .38-.04.74-.12 1.1zM11 11h3l-4-4-4 4h3v3h2v-3z" />
                  </svg>
                  <span className="mt-2 text-sm">Select a file</span>
                  <input
                    type="file"
                    className="hidden"
                    // onChange={(e) => fileHandler(e)}
                  />
                </label>
              </dd>
            </div> */}



          </div>

        </div>
        <div>
          <div className="p-4 bg-surface  font-semibold my-5 text-center">Please provide Refund Details</div>
          <div className="md:flex md:flex-row flex-col md:space-x-8 md:space-y-0 space-x-0 space-y-2 mb-7">
            <input
              type="text"
              name="refundAmount"
              id="refundAmount"
              //   value={refundDetailsBank?.accountName}
              maxLength={60}
              //   onChange={(e) => getBankDetails(e)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Refund Amount"
            />
            <input
              type="text"
              name="transactionID"
              maxLength={34}
              //   onChange={(e) => getBankDetails(e)}
              //   value={refundDetailsBank?.accountNo}
              // {creditAt?.accountNo}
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
              //   onChange={(e) => getUpiDetails(e)}
              //   value={refundDetailsUpi?.upiId}
              // {creditAt.details.upiId}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="Remark"
            />
          </div>

        </div>


        <div className="mt-5 bg-white px-4 py-5 sm:rounded-lg sm:p-2 justify-end flex ">
          <button
            type="button"
            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md shadow-sm text-white bg-green-800 hover:bg-green-750 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-800"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};
export default RefundModel;
