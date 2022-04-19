import React, { useRef } from "react";
import { render } from "nprogress";
import Image from "next/image";
// import { useReactToPrint } from "react-to-print";
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import style from "./Billing.module.css";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import * as commonSafeFn from "../../utilities/commonSafeFn";

function BillReciept() {
  const router = useRouter();
  // const { orderId } = router.query;
  // const Order: any = orderId;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  // console.log(orderId, "hello order id details");

  const [billRecieptData, setBillRecieptData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");

  const getData = async () => {
    // console.log(objOrderId, "order id from query");
    try {
      let GettingAxios;
      let objOrderId: any = router.query.orderId;
      // console.log(objOrderId, "order id from query");
      console.log(
        loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        "facility id from query"
      );
      GettingAxios = await AHLLBilling.getOrdersByOrderId(
        objOrderId,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      ).then((response: any) => {
        const responseData = JSON.parse(
          JSON.stringify(response.data.ahllPaymentsV2)
        );
        //   console.log(responseData?.ahllOrder, "response data")
        setBillRecieptData(responseData);
      });
    } catch (error: any) {
      console.log(error.message);
    }
  };

  useEffect(() => {
    getData();
  }, [loggedInUser]);
  // console.log(billRecieptData, "pateint name");
  //   const safeArrayValue = (value: any) => value?.length && !!value;
  // console.log(billRecieptData, Order, "billrecieptdata");
  const a = [
    "",
    "one ",
    "two ",
    "three ",
    "four ",
    "five ",
    "six ",
    "seven ",
    "eight ",
    "nine ",
    "ten ",
    "eleven ",
    "twelve ",
    "thirteen ",
    "fourteen ",
    "fifteen ",
    "sixteen ",
    "seventeen ",
    "eighteen ",
    "nineteen ",
  ];
  const b = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
  ];

  function amountInWords(num: any) {
    if ((num = num?.toString())?.length > 9) return "overflow";
    let n: any = ("000000000" + num)
      .substr(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return;
    var str = "";
    str +=
      n[1] != 0
        ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "crore "
        : "";
    str +=
      n[2] != 0
        ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "lakh "
        : "";
    str +=
      n[3] != 0
        ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "thousand "
        : "";
    str +=
      n[4] != 0
        ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "hundred "
        : "";
    str +=
      n[5] != 0
        ? (str != "" ? "and " : "") +
          (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) +
          "only "
        : "";
    return str;
  }
  // console.log(billRecieptData, "order total price");

  return (
    <div className="mb-8">
      <div className="flex justify-end mr-5">
        <Image
          src="/../public/images/apollo-logo-for-bill-reciept.png"
          width="350"
          height="100"
        ></Image>
      </div>
      <div>
        <div className="flex justify-center border-t-4 border-gray-300">
          <h1 className="justify-center my-5 font-bold  pb-10 text-4xl">
            Bill Of Supply
          </h1>
        </div>
        <div className="p-3">
          <div className="grid grid-cols-12 gap-6">
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Name </p>:
                    <b>
                      {commonSafeFn.safeArrayValue(
                        billRecieptData?.patientDetails
                      ) && billRecieptData?.patientDetails[0]?.patientName}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Age/gender </p>:
                    <b> 30 Y F</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> Mobile No. </p>:
                    <b>
                      {" "}
                      {commonSafeFn.safeArrayValue(
                        billRecieptData?.patientDetails
                      ) && billRecieptData?.patientDetails[0]?.mobileNo}
                    </b>
                  </li>
                  {/* <li className={style.container_li}>
                    <p className={style.container_b}>Email Id</p>:
                    <b>
                      {safeArrayValue(billRecieptData?.patientDetails) &&
                        billRecieptData?.patientDetails[0]?.emailId}
                    </b>
                  </li> */}
                  <li className={style.container_li}>
                    <p className={style.container_b}>Address</p>:
                    <b>
                      {" "}
                      {commonSafeFn.safeArrayValue(
                        billRecieptData?.patientDetails
                      ) && billRecieptData?.patientDetails[0]?.address}{" "}
                    </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>UHID</p>:
                    <b>RKON.0000040384 </b>
                  </li>
                  <br />
                </ul>
              </div>
            </div>
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Bill No </p>:
                    <b> RKON-OCS-208691</b>
                  </li>

                  <li className={style.container_li}>
                    <p className={style.container_b}>Bill/Reg Date </p>:
                    <b> 17.11.2021 19:37</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Referred by</p>:
                    <b> Dr. V PADMINI SILPA </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Center</p>:
                    <b> Cradle Kondapur </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Emp No/Auth Code</p>:
                    <b> NaN </b>
                  </li>
                  <br />
                </ul>
              </div>
            </div>
          </div>
        </div>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="mt-8 flex flex-col">
            <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="inline-block min-w-full py-2 align-middle md:px-1 lg:px-0">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-300">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          scope="col"
                          className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                        >
                          #
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Department
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Description Of Service
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          SAC Code
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Qty
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Rate
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Gross Value
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Discount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                        >
                          Net Value
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      <tr>
                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">
                          1
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          OP Consultation
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          Dr. V PADMINI SILPA
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {" "}
                          999312
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          1
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {billRecieptData?.paymentsv2TotalPrice}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {billRecieptData?.paymentsv2TotalPrice}
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          0.00
                        </td>
                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                          {billRecieptData?.paymentsv2TotalPrice}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 ">
        <div className="col-span-3">
          <div className=" sm:px-6 lg:px-8">
            <div className="mt-8 flex flex-col">
              <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-1">
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                          >
                            Payments
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Receipt No
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Mode
                          </th>
                          <th
                            scope="col"
                            className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
                          >
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        <tr>
                          <td className="whitespace-nowrap px-6 py-4  text-sm text-gray-500">
                            17-11-2021
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            RKONRCA162562
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            Debit Card
                          </td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                            {billRecieptData?.paymentsv2TotalPrice}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 mt-5 m-auto">
          <div className="m-auto">
            <div className="my-3 font-bold">Bill Amount</div>
            <div className="my-3 font-bold ">Total Discount</div>
            <div className="my-3 font-bold">Patient Payment</div>
            <div className="my-3 font-bold">Patient Due</div>
          </div>
          <div className="m-auto">
            <div className="my-3">
              : {billRecieptData?.paymentsv2TotalPrice}
            </div>
            <div className="my-3">: 0.00</div>
            <div className="my-3">
              : {billRecieptData?.paymentsv2TotalPrice}
            </div>
            <div className="my-3">: 0.00</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 mt-5 px-2 border-b-4 py-5 border-gray-300">
        <div className="grid grid-cols-3 ml-2">
          <div>
            <h2 className="font-bold text-lg">Received with thanks</h2>{" "}
          </div>
          <div>
            <p>: {amountInWords(billRecieptData?.paymentsv2TotalPrice)}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 ml-2">
          <div>
            <h2 className="font-bold text-lg">Authorized Signature</h2>
          </div>
          <div>
            <p>: (Anjali Singh)</p>
          </div>
        </div>
      </div>

      <div className="grid grid-col-1 mt-5 mx-2">
        <div className="my-4 ml-2">
          <h2 className="font-bold text-gray-900">
            Please log on to AskApollo.com for booking Appointments
          </h2>
        </div>
        <div className="ml-2">
          <h2 className="font-bold text-gray-900">
            Consultation validity is only 7 days from the Date of Bill
            Generation
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-2 mt-12 ml-2 gap-3">
        <div>
          <div className="mb-3 ml-2">
            <h4>
              Visit us:{" "}
              <strong className="text-lg">www.apollocradle.com</strong> || Write
              to us:{" "}
              <strong className="text-lg">contactus@apollocradle.com</strong>
            </h4>
          </div>
          <div className="ml-2">
            <h2 className="text-lg text-gray-900 font-bold mb-1">
              APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED
            </h2>
            <p className="mb-1">
              (Formely Known as Nova Specialty Hospitals Private Limited)
            </p>
            <p className="mb-1">CIN-U85100TG2009PTC099414</p>
            <h4 className="mb-1">
              <strong> Regd .Office: </strong>1-10-60/62, Ashoka Raghupathi
              Chambars , 5th Floor Begumpet , <br /> Hyderabad , 500016 ,
              Telangana.
            </h4>
          </div>
        </div>
        <div>
          <div>
            <h2 className="text-xl font-bold mb-1">GSTIN : 36AADCN1803G1ZU</h2>
            <p className="mb-1">
              <strong>Address : </strong> 1-10-60/62, Ashoka Raghupathi Chambars
              , 5th Floor Begumpet <br /> Hyderabad , Telangana.{" "}
            </p>
          </div>
        </div>
      </div>
      <button
        onClick={() => {
          window.print();
        }}
        className=" bg-blue-500 mt-4 ml-4 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        {/* <a href={window.location.href} download="BillReciept"> */}
        Download
        {/* </a> */}
      </button>
    </div>
  );
}

export default BillReciept;
