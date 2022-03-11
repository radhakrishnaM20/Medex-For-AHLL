import Modal from "../Billing/Modal";
import AddItems from "../Billing/AddItems";
import EditItems from "../Billing/EditItems";

import { Router, useRouter } from "next/router";
import Link from "next/link";
import axios from "axios";
import { useState, useEffect } from "react";
import EditModal from "./EditModal";

const ItemsList = ({ disablePost, ApiData }: any) => {
  // const tableData = [
  //   {
  //     date: "10/02/2021",
  //     orderId: "52541",
  //     head: "superBowl",
  //     // checked: true,
  //   },
  //   {
  //     date: "10/02/2021",
  //     orderId: "52542",
  //     head: "superBowl",
  //     // checked: false,
  //   },
  // ];
  const [selectedList, setSelectedList] = useState([]);
  const [masterChecked, setMasterChecked] = useState(false);
  // const [data, setData] = useState(tableData);
  const [showModal, setShowModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [open, setOpen] = useState(false);
  var ts = ApiData?.orderDate;

var ts_ms = ts * 1000;

var date_ob = new Date(ts_ms);

var year = date_ob.getFullYear();

var month = ("0" + (date_ob.getMonth() + 1)).slice(-2);

var date = ("0" + date_ob.getDate()).slice(-2);


var datei = ( date + "-"+ month + "-" +year )
  const editmodal = async () => {
    setEditModal(true);
  };
  const openmodal = async () => {
    setShowModal(true);
  };
  // const onMasterChecked = (e: any) => {
  //   let tempList = data;
  //   tempList.map((item) => (item.checked = e.target.checked));
  //   setMasterChecked(e.target.checked);
  //   setData(tempList);
  //   const tempSelectedList = data.filter((e) => e.checked);
  //   setSelectedList(tempSelectedList);
  // };
  // const onItemChecked = (e, item) => {
  //   let tempList = data;
  //   tempList.map((order) => {
  //     if (order.orderId === item.orderId) {
  //       order.checked = e.target.checked;
  //     }
  //     return order;
  //   });
  //   const totalItems = data.length;
  //   const totalCheckedItems = tempList.filter((e) => e.checked).length;
  //   setMasterChecked(totalItems === totalCheckedItems);
  //   setData(tempList);
  //   setSelectedList(data.filter((e) => e.checked));
  //   console.log(item, "data of item from itemChecked");
  // };

  return (
    <>
      <div className="flex flex-col mt-5">
        <div className="my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 ">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-200">
                  <tr>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      {/* <input
                        type="checkbox"
                        onChange={(e) => onMasterChecked(e)}
                        checked={masterChecked}
                      /> */}
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Ord£
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Head
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Code
                    </th> */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Description
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Details
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Rate
                    </th> */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Qty
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Disc
                    </th> */}
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Amt
                    </th>
                    {/* <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sponsor
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Sponsor Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Patient
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Patient Tax
                    </th>
                    <th
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Prior Auth No
                    </th> */}
                    <th
                      colSpan={3}
                      scope="col"
                      className="px-2 py-3 text-left text-xs font-medium text-gray-600  tracking-wider"
                    >
                      Actions
                    </th>
                    {/* <th scope="col" className="relative px-6 py-3">
                      <span className="sr-only">Edit</span>
                    </th> */}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  <tr>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {/* <input
                            type="checkbox"
                            name="childCheckBox"
                            checked={item.checked}
                            onChange={(e) => {
                              Boolean(item.checked);
                              onItemChecked(e, item);
                            }}
                          /> */}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {datei}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.orderId}
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.itemList?.itemDetails?.itemName}
                    </td>
                    {/* <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0
                        </td> */}
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      Dr.DEVI PRASAD
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      NON
                    </td>
                    {/* <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0.00
                        </td> */}
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.itemList?.itemDetails?.itemQty}
                    </td>
                    {/* <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          {ApiData.discountAmount}
                        </td> */}
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      {ApiData?.itemList?.itemDetails?.itemPrice}
                    </td>
                    {/*
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0.00
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          45.00
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0.00
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0.00
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          0.00
                        </td>
                        <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                          NON
                        </td> */}
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600">
                      <button
                        onClick={editmodal}
                        // to="#"

                        // to="#"
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-green-500"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
                            <path
                              fillRule="evenodd"
                              d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                        <EditModal
                          title="AddItem"
                          onClose={() => setEditModal(false)}
                          ApiData={ApiData}
                          show={editModal}
                        ></EditModal>
                      </button>
                    </td>
                    <td className="px-2 py-3 whitespace-nowrap text-sm text-gray-600 ">
                      <button
                        style={{
                          // backgroundColor: disablePost ? "#6B7AA1" : "",
                          pointerEvents: disablePost ? "none" : "initial",
                        }}
                      >
                        <a href="#">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            viewBox="0 0 20 20"
                            fill="#E83A14"
                          >
                            <path
                              fillRule="evenodd"
                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      </button>
                    </td>
                    <td>
                      <button
                        onClick={openmodal}
                        className="mr-3"
                        disabled={disablePost}
                      >
                        <a>
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6 text-indigo-600"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </a>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            {/* <div className="flex justify-between items-center">
              <div className="grid grid-cols-12">
                <div className="col-span-3 sm:col-span-6 lg:col-span-12">
                  <form action="">
                    <div className="flex my-3">
                      <div className="flex items-center gap-2">
                        <label htmlFor="email">Service Sub Group : </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2 ">
                        <label htmlFor="email" className="ml-2">
                          Disc. on selected items :{" "}
                        </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <label htmlFor="email" className="ml-2">
                          Disc Auth :{" "}
                        </label>
                        <select
                          disabled={disablePost}
                          id="country"
                          name="country"
                          autoComplete="country-name"
                          className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                        >
                          <option>United States</option>
                          <option>Canada</option>
                          <option>Mexico</option>
                        </select>
                      </div>
                      <div className="flex items-center">
                        <button
                          disabled={disablePost}
                          style={{
                            backgroundColor: disablePost ? "#6B7AA1" : "",
                            color: disablePost ? "lightgrey" : "",
                          }}
                          type="submit"
                          className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Apply
                        </button>
                        <button
                          disabled={disablePost}
                          style={{
                            backgroundColor: disablePost ? "#6B7AA1" : "",
                            color: disablePost ? "lightgrey" : "",
                          }}
                          type="submit"
                          className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Add
                        </button>
                        <label htmlFor="" className="mx-3 text-gray-600" />
                        Round Off :{" "}
                        <input
                          disabled={disablePost}
                          id="comments"
                          name="comments"
                          type="checkbox"
                          className="focus:ring-indigo-500 mx-2 h-4 w-4 text-indigo-600 border-gray-300 rounded"
                        />
                      </div>
                    </div>
                  </form>
                </div>
              </div>
              <div className="flex  items-center">
                <a onClick={openmodal} className="mr-3">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-indigo-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                      clipRule="evenodd"
                    />
                  </svg>
                </a>

              
              </div>
            </div> */}
            <Modal
              title="AddItem"
              onClose={() => setShowModal(false)}
              show={showModal}
            ></Modal>
          </div>
        </div>
      </div>
    </>
  );
};
export default ItemsList;
