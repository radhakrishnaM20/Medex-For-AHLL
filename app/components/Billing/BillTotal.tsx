import react, { Fragment, useState } from "react";
import { useEffect } from "react";

const BillTotal = ({
  tableItemData,
  itemPrice,
  ApiData,
  sponsorToPay,
  netAmountToPay,
  selectedEmployerSettings,
  sponsorToPayInVisit,
  netAmountToPayInVisit,
}: any) => {
  const [totalAmountFromAutoFill, setTotalAmountFromAutoFill] = useState();
  let amount;
  const totalAmountFromTable = () =>
    tableItemData.map(
      (tableData: any) => (amount = tableData?.item?.itemPrice) // setTotalAmountFromAutoFill(tableData?.item?.itemPrice)
    );

  useEffect(() => {
    totalAmountFromTable();
  }, []);

  let calculateNetAmount = ApiData?.employerInfo?.sponsorshipPercent / 100;
  console.log(sponsorToPayInVisit, netAmountToPayInVisit, "calculateNetAmount");
  console.log(tableItemData, itemPrice, "tableItemData in bill total");
  return (
    <div>
      <Fragment>
        <div className="billTotal-main mt-3 ">
          <h4 className="mr-4 text-gray-600 font-bold">Bill Total</h4>
          <div className="billTotal-main__child border p-6">
            <div className="grid grid-cols-12 gap-x-6 gap-y-6">
              <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
              <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
                <p className="text-md text-gray-600 text-md font-normal text-sm">
                  Bill Amount :{" "}
                  {ApiData?.totalAmount ? ApiData?.totalAmount : itemPrice}
                </p>
              </div>
              <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
                <p className="text-md text-gray-600 text-md font-normal text-sm">
                  Billed To Sponsor :{" "}
                  {Math.trunc(
                    ApiData?.totalAmount ? sponsorToPay : sponsorToPayInVisit
                  )}
                </p>
              </div>
              <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
                <p className="text-md text-gray-600 text-md font-normal text-sm">
                  Amount Paid : {"00"}
                </p>
              </div>

              <div className="col-span-3 sm:col-span-6 lg:col-span-2">
                <p className="text-md text-gray-600 text-md font-normal text-sm">
                  Net Amount To Pay:{" "}
                  {/* {ApiData?.totalAmount
                    ? ApiData?.totalAmount
                    : // : tableItemData.reduce(function (
                      //     accumulator: any,
                      //     item: any
                      //   ) {
                      //     return (
                      //       Number(accumulator) +
                      //       Number(item?.unitPrice) *
                      //         item?.quantity *
                      //         calculateNetAmount
                      //     );
                      //   },
                      //   0)
                      itemPrice * calculateNetAmount} */}
                  {Math.trunc(
                    ApiData?.totalAmount
                      ? netAmountToPay
                      : netAmountToPayInVisit
                      ? netAmountToPayInVisit
                      : itemPrice
                  )}
                </p>
              </div>
            </div>
          </div>
          {/* <div className="flex justify-end">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-4"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-8">
              <form action="/action_page.php">
                <div className="flex pt-4 items-center ">
                  <button
                    disabled={disablePost}
                    style={{
                      backgroundColor: disablePost ? "#6B7AA1" : "",
                      pointerEvents: disablePost ? "none" : "initial",
                      color: disablePost ? "lightgrey" : "",
                    }}
                    type="submit"
                    className="inline-flex  justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Print
                  </button>
                  <button
                    disabled={disablePost}
                    style={{
                      backgroundColor: disablePost ? "#6B7AA1" : "",
                      pointerEvents: disablePost ? "none" : "initial",
                      color: disablePost ? "lightgrey" : "",
                    }}
                    type="submit"
                    className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Email
                  </button>
                  <button
                    disabled={disablePost}
                    style={{
                      backgroundColor: disablePost ? "#6B7AA1" : "",
                      pointerEvents: disablePost ? "none" : "initial",
                      color: disablePost ? "lightgrey" : "",
                    }}
                    type="submit"
                    className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Download
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div> */}
        </div>
      </Fragment>
    </div>
  );
};
export default BillTotal;
