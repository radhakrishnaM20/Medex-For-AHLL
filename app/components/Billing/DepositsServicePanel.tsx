//@ts-nocheck
import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import { useAppSelector } from "../../redux/hooks";


function DepositsServicePanel({medexUser}: any) {
  console.log(medexUser, `mobileNumberMnumber9999`);
  const [depositPanel, setDepositPanel] = useState([]);
  const [convertedOrderSum, setConvertedOrderSum] = useState(0);
  const [loading, setLoading] = useState(false);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const DepositsByPhoneNumber = async () => {
    setLoading(true);
    const getDepositsByPhoneNumber: any = await depositservice.getDepositList(
        medexUser?.appUserId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    setDepositPanel(getDepositsByPhoneNumber?.data?.depositData);
    setLoading(false);

    // alert(JSON.stringify(getDepositsByPhoneNumber?.data?.depositData));
    // getDepositsByPhoneNumber?.data?.depositData?.map((objDepositData: any) => {

    //   objDepositData?.convertedInfo?.map((objOrderData: any) => {
    //     objOrderwiseCount = objOrderwiseCount + objOrderData?.convertedOrder?.length;
    //   })
    //   console.log(objOrderwiseCount, "objOrderwiseCount");
    // })



    console.log(
      getDepositsByPhoneNumber?.data?.depositData,
      "getting deposit data by phone number"
    );
  };
  console.log(depositPanel, `depositPanel`);

  const router = useRouter();



  useEffect(() => {
    DepositsByPhoneNumber();
  }, []);

  return (
    <>
      {loading ? (
        <Loader open={loading} setOpen={setLoading} />
      ) : (
        <div className="overflow-hidden">
          <div className="py-5 -mt-[10px]">
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "800px" }}
            >
              <div className="inline-block min-w-full align-middle">
                <div className="overflow-x-scroll shadow ring-1 ring-black ring-opacity-5">
                  <table className="min-w-full divide-y divide-gray-200 overflow-y-scroll scrollbar-hide">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit ID
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Service Name
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                        >
                          Customer Name
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposited Amount
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Quantity
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Services Used
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Deposit
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Create Order
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {depositPanel
                        ? depositPanel.map((contest: any, idx: any) => (

                          <tr key={idx}>
                            <td className="px-6 py-4  text-left whitespace-nowrap text-sm text-gray-500">

                              {idx + 1}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.depositDisplayId}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.skus?.[0]?.itemName}
                            </td>
                            <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.fullName}
                            </td>
                            {/* <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.serviceAmount}
                            </td>
                            <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                              {contest?.amount}
                            </td>
                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              {contest?.skus?.[0]?.quantity}
                            </td>

                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              {
                                contest?.convertedInfo?.reduce(function (
                                  accumulator: any,
                                  item: any
                                ) {
                                  return accumulator = Number(accumulator) + Number(item?.convertedOrder?.length)
                                },
                                  0)
                              }
                              {/* {contest?.convertedInfo?.length
                                  ? contest?.convertedInfo?.length
                                  : "0"} */}
                            </td>

                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              {/* className={
                                (contest?.depositStatus === DepositStatus.DEPOSITED )
                                ? "inline-flex items-center px-3 py-1.5 border border-transparent text-xs  shadow-sm text-black "
                                : ( contest?.depositStatus === DepositStatus.CONVERTED) 
                                ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-green-200 hover:bg-green-300  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500" 
                                : (contest?.depositStatus === DepositStatus.CANCELLATION_IN_PROGRESS || contest?.depositStatus === DepositStatus.CANCELLED) 
                                ?  "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-red-200 hover:bg-red-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500" 
                                : "inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-black bg-blue-200 hover:bg-blue-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500" 
                                } */}

                              {contest?.depositStatus}
                            </td>

                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              <div
                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Deposits"
                              >
                                <a
                                  href="#"
                                  className="inline-flex items-center text-indigo-600 hover:text-indigo-900"
                                  onClick={() =>
                                    router.push({
                                      pathname: "/Deposits/createDeposit",
                                      query: {
                                        depositId: contest?.depositId,
                                      },
                                    })
                                  }
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 hover:fill-slate-300 "
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                </a>
                              </div>
                            </td>

                            <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                              <button
                                className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-full shadow-sm text-white bg-violet-500 hover:bg-violet-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                type="button"
                                disabled={
                                  //   contest?.skus?.[0]?.quantity <=
                                  //     contest?.convertedInfo?.length ||
                                  contest?.depositStatus ===
                                  DepositStatus.CANCELLATION_IN_PROGRESS ||
                                  contest?.depositStatus ===
                                  DepositStatus.CANCELLED
                                  //     //||
                                  //   // contest?.depositStatus ===
                                  //   //   DepositStatus.CLOSED
                                }
                                onClick={() =>
                                  router.push({
                                    pathname: "/Deposits/depositToOrder",
                                    query: { depositId: contest?.depositId },
                                  })
                                }
                              >
                                Create Order
                              </button>
                            </td>
                          </tr>
                        ))
                        : ""}
                      {depositPanel.length === 0 ? (
                        <tr>
                          {" "}
                          <td
                            className="px-6 py-4 text-sm font-medium text-500 text-left"
                            colSpan={11}
                          >
                            No Deposits Found
                          </td>{" "}
                        </tr>
                      ) : (
                        ""
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default DepositsServicePanel;

// export default DepositsServicePanel