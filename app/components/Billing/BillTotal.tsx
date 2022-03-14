import { Fragment } from "react";
import styles from "../../styles/Home.module.css";

const BillTotal = ({ disablePost, billingDataTotal, ApiData }: any) => {
  console.log(disablePost, "boolean value");
  return (
    <Fragment>
      <div className="billTotal-main mt-3 ">
        <h4 className="mr-4 text-gray-600 font-bold">Bill Total</h4>
        <div className="billTotal-main__child border p-6">
          <div className="grid grid-cols-12 gap-x-6 gap-y-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2 ">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Bill Amount : {ApiData?.itemList?.itemDetails?.itemPrice}
              </p>
            </div>
            {/* <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Discount : {ApiData.discountAmount}
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Tax Amount : 0.00
              </p>
            </div> */}
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Net Amount : {ApiData?.itemList?.itemDetails?.itemPrice}
              </p>
            </div>
          </div>

          {/* <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Total Deposit : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Patient Tax : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Patient Payments : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Patient Due : 440.00
              </p>
            </div>
          </div> */}

          {/* <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Sponsor Amount : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Sponsor Tax : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Sponsor Remittances : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Sponsor Payments : 0.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Sponsor Due : 0.00
              </p>
            </div>
          </div> */}
          {/* <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-2"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Billed Amount : 440.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Billed Amount : 440.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Billed Amount : 440.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Billed Amount : 440.00
              </p>
            </div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-2">
              <p className="text-md text-gray-600 text-md font-normal text-sm">
                Billed Amount : 440.00
              </p>
            </div>
          </div> */}
        </div>
        <div className="flex justify-end">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-3 sm:col-span-6 lg:col-span-4"></div>
            <div className="col-span-3 sm:col-span-6 lg:col-span-8">
              <form action="/action_page.php">
                <div className="flex pt-4 items-center ">
                  <select
                    disabled={disablePost}
                    id="country"
                    name="country"
                    autoComplete="country-name"
                    className="focus:ring-indigo-500 mr-2 focus:border-indigo-500 relative block w-50 rounded-md bg-transparent focus:z-10 sm:text-sm border-gray-300"
                  >
                    <option>United States</option>
                    <option>Canada</option>
                    <option>Mexico</option>
                  </select>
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
                <div className=" flex justify-end ">
                  {/* <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5 text-indigo-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 6a3 3 0 013-3h10a1 1 0 01.8 1.6L14.25 8l2.55 3.4A1 1 0 0116 13H6a1 1 0 00-1 1v3a1 1 0 11-2 0V6z"
                      clipRule="evenodd"
                    />
                  </svg> */}
                  {/* <button
                    disabled={disablePost}
                    style={{
                      pointerEvents: disablePost ? "none" : "initial",
                      color: disablePost ? "lightgrey" : "",
                    }}
                  >
                    <a
                      href=""
                      style={{
                        pointerEvents: disablePost ? "none" : "initial",
                        color: disablePost ? "lightgrey" : "",
                      }}
                    >
                    <h3 className="text-sm font-semibold underline hover:text-indigo-600 ">
                      Cancelled
                    </h3>
                    </a>
                  </button> */}
                  {/* <button
                    disabled={disablePost}
                    style={{
                      backgroundColor: disablePost ? "#6B7AA1" : "",
                      pointerEvents: disablePost ? "none" : "initial",
                      color: disablePost ? "lightgrey" : "",
                    }}
                    type="submit"
                    className="inline-flex mr-4 mt-2 justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Save
                  </button> */}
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
