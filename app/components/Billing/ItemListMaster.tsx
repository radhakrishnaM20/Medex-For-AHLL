import React from "react";
import Link from "next/link";
import Router from "next/router";
import { useState, useEffect } from "react";
import Pagination from "./Pagination";
import conetnt from "../../services/content.service";

function ItemListMaster() {
  const [disablePost, setDisablePost] = useState(false);
  const [itemData, setItemData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [postPerPage, setPostPerPage] = useState(10);
  const [filter, setFilter] = useState("");
  const getData = async () => {
    try {
      const GettingAxios = await conetnt.getItemsData();
      console.log(GettingAxios.data.ahllItems, "Item Master Data");
      setItemData(GettingAxios.data.ahllItems);
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    getData();
  }, []);

  const router = () => {
    setDisablePost(true);
  };
  const paginationOrder = (e: any) => {
    let val = e.target.value;
    setPostPerPage(val);
  };
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPost = itemData.slice(indexOfFirstPost, indexOfLastPost);
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);
  return (
    <div>
      <div className="flex flex-col min-w-full mt-4">
        <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
            <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      SL NO.
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Service Type
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Item Details
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Item Code
                    </th>

                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Location
                    </th>
                    <th
                      scope="col"
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Price
                    </th>

                    <th
                      colSpan={2}
                      className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      <Link href="/itemmaster">
                        <a className="inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                          {" "}
                          Add Item{" "}
                        </a>
                      </Link>
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentPost
                    ? currentPost.map((item: any, idx: any) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (idx + 1)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.serviceType?.serviceTypeName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.itemDetails?.itemDetailsName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.itemCode}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item?.location?.locationName}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.price}
                          </td>

                          <td
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                            onClick={() => {
                              console.log("Data Query", item?.itemCode);
                              Router.push({
                                pathname: "/edititems",
                                  query: { ItemId: item?.itemId },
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
                            className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                            onClick={() => {
                              Router.push({
                                pathname: "/viewItem",
                                query: { ItemId: item?.itemId },
                              });
                            }}
                          >
                            <a
                              className="text-indigo-600 hover:text-indigo-900"
                              href="#"
                            >
                              View
                            </a>
                          </td>
                        </tr>
                      ))
                    : ""}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-center ">
        <Pagination
          postPerPage={postPerPage}
          totalPosts={itemData.length}
          paginate={paginate}
        />
        {itemData.length >= 15 ? (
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
    </div>
  );
}

export default ItemListMaster;
