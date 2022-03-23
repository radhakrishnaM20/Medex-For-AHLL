import react, { Fragment, useEffect, useState } from "react";
import styles from "../../styles/Home.module.css";

const BillTotal = ({
  disablePost,
  billingDataTotal,
  ApiData,
  itemPrice,
}: any) => {
  console.log(disablePost, "boolean value");


  console.log(itemPrice, "<===== itemPRice in billTotal");
  return (
    <Fragment>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Bill Total</h4>
        <div className="billTotal-main__child border p-6">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Bill Amount : {itemPrice}
              
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Net Amount : {itemPrice}
              </p>
            </div>
          </div>

      
        </div>
        <div className="flex justify-end">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-4"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-8">
              <form action="/action_page.php">
                <div className="flex pt-4 items-center ">
                  {/* <select
                    disabled={disablePost}
                    id="country"
                    name="country"
                    autoComplete="country-name"
                    className="focus:ring-indigo-500 mr-2 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>Mexico</option>
                  </select> */}
                  {/* <select
                    disabled={disablePost}
                    id="country"
                    name="country"
                    autoComplete="country-name"
                    className="focus:ring-indigo-500 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>Mexico</option>
                  </select> */}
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
        </div>
      </div>
    </Fragment>
  );
};
export default BillTotal;
