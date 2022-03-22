import React from "react";
import axios from "axios";
import Link from "next/link";
// import { env } from "process";
import Router from "next/router";
import { Fragment, useEffect, useState } from "react";
import Pagination from "./Pagination";

function OpenBill() {
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [orderDateFromApi, setOrderDateFromApi] = useState();
  const getData = async () => {
    try {
      setLoading(true);

      const GettingAxios = await axios
        .get(
          "https://payments.play.medeintegra.dev/orders/ahll/getOrdersByStatus?status=open"
        )
        .then((response) => {
          const responseData = JSON.parse(JSON.stringify(response.data));
          console.log(responseData, "Response Data in OpenBill");
          console.log(responseData.ahllOrder, "Ahllorder data in OpenBill");
          // const ahllOrdersData = responseData.data.ahllOrder;
          setGettingData(responseData.ahllOrder);
        });

      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  // let orderDateFromApi = null;
  // console.log(gettingData, "gettingData");

  const mapOrderDate = (orderDate: any) => {
    // console.log(`orderDate:${orderDate}`);
    let ts: any = orderDate;

    let ts_ms = ts * 1000;

    let date_ob = new Date(ts_ms);

    let year = date_ob.getFullYear();

    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

    let date = ("0" + date_ob.getDate()).slice(-2);

    let dateg = year + "-" + month + "-" + date;
    return dateg;

    // gettingData.map((orderDate: any) => {
    //   console.log(gettingData?.orderDate, "<====order date");
    //   return setOrderDateFromApi(orderDate?.orderDate);
    // });
  };
  // componentDidMount(){
  //   mapOrderDate();
  // }
  // setTimeout(function () {
  //   mapOrderDate();
  // }, 1000);
  // console.log(orderDateFromApi, "orderDateFromApi");
  useEffect(() => {
    getData();
  }, [setGettingData]);
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPost = gettingData.slice(indexOfFirstPost, indexOfLastPost);
  // console.log(currentPost, "currentpost");
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  return (
    <>
      {/* <ul>
           {gettingData.map((contest,idx)=>{
               return(
                   <div>
               {contest?.visitId}
               </div>
               )
           })}
        </ul> */}
      {/* {currentPost
        ? currentPost.map((contest: any, idx: any) => (
            <div>:{contest[0]?.stauts}</div>
          ))
        : ""} */}
      {loading && <p className="mt-4  bold h-8">Loading...</p>}
      {/* <div className="card  mt-4 p-4">
        <p className="">
          Status is{" "}
          <span className="text-green-500 font-semibold">
            {gettingData[0]?.status}
          </span>
        </p>
      </div> */}
      {/* <div>status:{gettingData?.status}</div> */}
      <div className="flex flex-col min-w-full mt-4">
        <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <h3 className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              <b>Open Bill List</b>
            </h3>

            <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      S.No
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderId
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderDate
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Patient Name
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Mobile NO
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      OrderPrice
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Discount Amount
                    </th>
                    {/* <th
                      scope="col"
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                      Status
                    </th> */}

                    <th
                      colSpan={2}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <Link href="../billing/AllComponentViewPage">
                        <a className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                          Add Item
                        </a>
                      </Link>
                    </th>
                  </tr>
                </thead>

                <tbody className="bg-white divide-y divide-gray-200">
                  {currentPost
                    ? currentPost.map((contest: any, idx: any) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.orderId}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {mapOrderDate(contest?.orderDate)}
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.patientDetails[0]?.patientName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.patientDetails[0]?.mobileNo}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                            {contest?.orderTotalPrice}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                            {contest?.discountAmount}
                          </td>
                          {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {contest?.status}
                          </td> */}
                          <td
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/AllComponentViewPage",
                                query: { orderId: contest?.orderId },
                              });
                            }}
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              Edit
                            </a>
                          </td>
                          <td
                            className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium"
                            onClick={() => {
                              Router.push({
                                pathname: "/billing/viewBills",
                                query: { orderId: contest?.orderId },
                              });
                            }}
                          >
                            <a
                              href="#"
                              className="text-indigo-600 hover:text-indigo-900"
                            >
                              View
                            </a>
                          </td>
                        </tr>
                      ))
                    : null}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <Pagination
        postPerPage={postPerPage}
        totalPosts={gettingData.length}
        paginate={paginate}
      />
    </>
  );
}

export default OpenBill;
