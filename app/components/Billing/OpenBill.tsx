import React from "react";
import axios from "axios";
import Link from "next/link";
// import { env } from "process";
import Router, { useRouter } from "next/router";
import { useEffect, useState } from "react";
import Pagination from "./Pagination";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
function OpenBill() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [gettingData, setGettingData] = useState<any>([]);
  const [facilityID, setFacilityID] = useState("");
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getData = async () => {
    setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    try {
      setLoading(true);

      const GettingAxios = await AHLLBilling.getOrderByStatus(
        "open",
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      ).then((response) => {
        const responseData = JSON.parse(JSON.stringify(response.data));
        // console.log(responseData, "Response Data in OpenBill");
        console.log(responseData.ahllOrder, "Ahllorder data in OpenBill");
        // const ahllOrdersData = responseData.data.ahllOrder;
        setGettingData(responseData.ahllOrder);
      });

      setLoading(false);
    } catch (error: any) {
      console.log(error.message);
    }
  };

  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };

  const mapOrderDate = (orderDate: any) => {
    let ts: any = orderDate;

    let ts_ms = ts * 1000;

    let date_ob = new Date(ts_ms);

    let year = date_ob.getFullYear();

    let month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

    let date = ("0" + date_ob.getDate()).slice(-2);

    let dateg = year + "-" + month + "-" + date;
    return dateg;
  };
  useEffect(() => {
    getData();
  }, [setGettingData]);
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPost = gettingData.slice(indexOfFirstPost, indexOfLastPost);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  const proceedToPay = async (orderId: any) => {
    alert(orderId);
    let packageList: any = [];
    let objPatientId: any = "";
    gettingData.map((orders: any) => {
      if (orders.orderId === orderId) {
        console.log(orders.itemList.length, "itemslength");
        objPatientId = orders.patientId;
        for (let i = 0; i < orders.itemList.length; i++) {
          let objItem = {
            "packageName": orders.itemList[i].itemDetails.itemDetailsName,
            "amountInPaise": (orders.itemList[i].price * orders.itemList[i].quantity) * 100,
            "packageId": orders.itemList[i].itemId
          }
          packageList.push(objItem);
        }

      }
    });
    console.log(`objOrders :${JSON.stringify(packageList)}`);
    const orderSchema = {
      merchantId: "GPuff1BvjdrgN8",
      packageList: packageList,
      redirectUrl: "http://localost:3000/",
      userReferenceId: objPatientId
    }
    // const response = await fetch('https://payments.play.medeintegra.dev/orders/create',{
    //   method: 'POST',     
    //   body:orderSchema,
    //   headers: {
    //     'content-type': 'application/json'
    //   },
    // })
    // const data = await response.json();
    // console.log(`data :${data}`);

    router.push(`https://payments.play.medeintegra.app/?medexOrderId=eeada4ec-f11d-4385-98ae-9245053d79fd&authToken=eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IkIwNXhaUVVacUFRMnBRb3FqYkVfZ2VNaWZOa1RYTFRyQ0tiWHV6NHRkc00ifQ.eyJpc3MiOiJodHRwczovL2lhbS5wbGF5Lm1lZGVpbnRlZ3JhLmRldiIsInN1YiI6IjI2ZjA2Yzg1LTE1YTMtNGVlOC05ZjJmLTljODJiZTY3N2I0YUBjbGllbnQiLCJhdWQiOiJodHRwczovL3BsYXkubWVkZWludGVncmEuZGV2IiwiYXpwIjoiMjZmMDZjODUtMTVhMy00ZWU4LTlmMmYtOWM4MmJlNjc3YjRhIiwiZ3R5IjoiY2xpZW50LWNyZWRlbnRpYWxzIiwiaWF0IjoxNjUxMTMxMTUxLCJleHAiOjE2NTEyMTc1NTF9.Fp8y8idD3FZY76dx4r5dwfXXwW3AxeC7s8yysuvNBmKGjvc4a3ibTokDt-4P3Er8o-qZ7SOYxmkeuYVpI2mcww&theme=dark-theme&phone=9502724296&email=&paymentvialink=true&userReferenceId=medexUID|${objPatientId}`);
  }

  return (
    <>
      {loading && <p className="mt-4  bold h-8">Loading...</p>}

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

                    <th
                      colSpan={3}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <Link href="../billing/AllComponentViewPage">
                        <a className="inline-flex justify-center py-1  px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                          Create Order
                        </a>
                      </Link>
                    </th>
                    <th>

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
                          {contest?.TotalPrice}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium text-gray-900">
                          {contest?.discountAmount}
                        </td>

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
                        <td>
                          <button id="btnSubmit" className="btn btn-primary mt-30 mt-4" onClick={() => proceedToPay(contest?.orderId)}>Proceed To pay</button>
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
      <div className="flex justify-center ">
        <Pagination
          postPerPage={postPerPage}
          totalPosts={gettingData.length}
          paginate={paginate}
        />
        {gettingData.length >= 15 ? (
          <select
            onChange={(e) => {
              paginationOrder(e);
            }}
            className="mt-2 block z-10 dropdown-toggle cursor-pointer bg-indigo-50 ml-8 justify-end  m-2  relative  items-center px-4  border text-sm font-medium pl-3 pr-10 py-2  bor  der-gray-300 focus:outline-none  sm:text-sm rounded-md"
          >
            <option value="10">10</option>
            <option value="15">15</option>
            <option value="20">20</option>
          </select>
        ) : (
          ""
        )}
      </div>
    </>
  );
}

export default OpenBill;
