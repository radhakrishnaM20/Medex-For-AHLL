import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import Router from "next/router";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import phleboservice from "../../services/phlebo.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import { Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import { single } from "rxjs";
import Barcode from "react-barcode";
import AlertModal from "./AlertModal";
import AlertMesseages from "../Billing/AlertMesseages";
// import { ChevronDownIcon } from '@heroicons/react/20/solid'

export const SampleTransfer = () => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }
  console.log("logged in user info", loggedInUser);
  const [getOrders, setGetOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 8;
  const [samplesDataByFilter, setSamplesDataByFilter] = useState([]);
  const [loading, setLoading] = useState(false);
  const [getSamples, setGetSamples] = useState([]);
  const [sampleIdData, setSampleIdData] = useState("");
  const [singleSample, setSingleSample] = useState<any>([]);
  const [alertMessage, setAlertMessage] = useState("Add samples to transfer!");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);

  const [open, setOpen] = useState(false);

  const labSampleCollection = async () => {
    setLoading(true);
    const labSampleCollection: any = await phleboservice.labSampleCollection();
    console.log(labSampleCollection, "labSampleCollectionAPI");
    setGetSamples(labSampleCollection?.data?.sampleCollectionItems);
    setSamplesDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
    console.log(
      labSampleCollection?.data?.sampleCollectionItems,
      "getting lab samples data"
    );
    setLoading(false);
  };

  const labSampleId = async () => {
    
      if (sampleIdData.length > 8 || sampleIdData.length < 11) {
        const labSampleId: any = await phleboservice.labSampleId(sampleIdData);
        console.log(labSampleId?.data?.sampleCollectionItems, "labSampleId");
        // if (
        //   labSampleId?.data?.sampleCollectionItems?.[0]?.status !==
        //   "sample transferred"
        // ) {
          singleSample.push(labSampleId?.data?.sampleCollectionItems[0]);
          console.log(singleSample?.[0]?.status, "labSampleId1");

          setSingleSample([...singleSample]);
        // } 
        // else {
        //   // alert("Sample has been transferred already");
        //   setOpen(true);
        // }
      }

    setSampleIdData("");
  };

  console.log("get orders", getOrders);

  // const routeHandler = (contest: any) => {
  //   Router.push({
  //     pathname: "./labSampleCollection",
  //     // query: {  },
  //   });
  // };

  console.log(singleSample, "transfer samples array");

  const transferSamples = async () => {
    let sampleCollectionItemIds: any = [];
    singleSample.map((contest: any) => {
      sampleCollectionItemIds.push(contest?.sampleCollectionItemId);
    });

    console.log("body", sampleCollectionItemIds);
if(singleSample.length>0){
  await phleboservice
  .transferSample({ sampleCollectionItemIds })
  .then((response: any) => {
    console.log("next response", response);
  })
  .catch((err) => {
    const message = `Error Updating fulfillment status`;
    console.log(message, err);
    // toast.error(message);
  });
setSingleSample([]);
}else{
setAlertMessageStatus(true);
}
    

  };

  useEffect(() => {
    labSampleCollection();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = samplesDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  console.log("hhhhhhhh", currentPostInPage);

  return (
    <div className="flex flex-col max-h-[41.5rem]  overflow-y-auto">
      <div>
        <div className="flex  justify-between p-2 m-2">
          <div className="flex justify-start">
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 font-bold">
              Search By
              <input
                placeholder="Sample Id"
                value={sampleIdData}
                className="w-48 ml-3 focus:ring-indigo-500 cursor-pointer h-10 focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => setSampleIdData(e.target.value)}
                // onKeyPress={labSampleId}
                type="text"
              />
            </div>
            <div>
              <button
                onClick={labSampleId}
                onKeyDown={labSampleId}

                className="bg-transparent hover:bg-blue-500 text-blue-700 font-normal hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded mt-1 ml-3"
              >
                Add
              </button>
            </div>
          </div>

          {/* <div className="p-1">
            <Menu as="div" className="relative inline-block text-left">
              <div>
                <Menu.Button className="inline-flex justify-center w-full px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-100 focus:ring-indigo-500">
                  Options
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 ml-2 -mr-1"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </Menu.Button>
              </div>

              <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
              >
                <Menu.Items className="absolute right-0 w-56 mt-2 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="py-1">
                    <Menu.Item>
                      {({ active }) => (
                        <a
                          href="#"
                          className={classNames(
                            active
                              ? "bg-gray-100 text-gray-900"
                              : "text-gray-700",
                            "block px-4 py-2 text-sm"
                          )}
                        >
                          Manual Transfer
                        </a>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <a
                          href="#"
                          className={classNames(
                            active
                              ? "bg-gray-100 text-gray-900"
                              : "text-gray-700",
                            "block px-4 py-2 text-sm"
                          )}
                        >
                          Automatic Transfer
                        </a>
                      )}
                    </Menu.Item>
                  </div>
                </Menu.Items>
              </Transition>
            </Menu>
          </div> */}
          <div>
            <button
              type="button"
              onClick={() => transferSamples()}
              className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              Transfer Samples
            </button>
          </div>
        </div>
      </div>

      <div className="">
        <PaginationAndFilter
          getOrders={singleSample}
          orderDataByFilter={samplesDataByFilter}
          setOrderDataByFilter={setSamplesDataByFilter}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          postPerPage={postPerPage}
        />
      </div>

      <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
        <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
          <div className=" overflow-hidden border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                    Sample Id
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Customer Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Mobile Number
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Test Name
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    Department
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-large text-gray-500 uppercase tracking-wider">
                    Collected At
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-large text-gray-500 uppercase tracking-wider">
                    Barcode
                  </th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-200">
                {loading && (
                  <tr>
                    <h1 className="m-4"> Loading...</h1>
                    <td>
                      <Loader />
                    </td>
                  </tr>
                )}

                {singleSample.length ? (
                  singleSample.map((contest: any, idx: any) => (
                    <tr key={idx}>
                      {console.log("aaaa", singleSample)}
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {(currentPage - 1) * postPerPage + (idx + 1)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.sampleId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.customerInfo?.fullName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.customerInfo?.phone}
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.testName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {contest?.department}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {dateNew(contest?.collectedAt)}
                      </td>
                      <td className=" px-6  whitespace-nowrap text-sm absolute h-8  w-16  scale-50 text-gray-500">
                        <div className="  h-16  scale-50 hover:scale-100 ">
                          <Barcode
                            options={"height:50px , width:10 "}
                            value={contest?.sampleId}
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <div className="items-center justify-between">
                    <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                      No Samples to transfer
                    </h2>
                  </div>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      {console.log(open, "KonVI8M933")}
      {open ? <AlertModal setOpen={setOpen} open={open} /> : null}

      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
};
