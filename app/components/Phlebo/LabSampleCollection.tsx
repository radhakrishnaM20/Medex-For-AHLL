import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import PatientDetails from "./PatientsDetails";
import  OrderDetails from "./OrderDetails";
import phleboservice from "../../services/phlebo.service";
import { nanoid, customAlphabet } from "nanoid";
import slices from "../../redux/slices";

function LabSampleCollection() {
  const [selectedTests, setSelectedTests] = useState<any>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [getOrders, setGetOrders] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const postPerPage = 150;
  const [orderDataByFilter, setOrderDataByFilter] = useState([]);
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();
  let orderDisplayId = router?.query?.orderDisplayId;

  const AllDeposits = async () => {
    let filter: any = {};
    filter["orderDisplayId"] = orderDisplayId;
    console.log(filter, `filter`);
    setLoading(true);
    console.log(filter, `filter`);

    const labSampleCollection: any = await phleboservice.labSampleCollection(
      filter
    );
    console.log(
      labSampleCollection?.data?.sampleCollectionItems,
      `labSampleCollection`
    );
    setGetOrders(labSampleCollection?.data?.sampleCollectionItems);
    setOrderDataByFilter(labSampleCollection?.data?.sampleCollectionItems);
    console.log(
      labSampleCollection?.data?.sampleCollectionItems,
      "getting deposit data"
    );
    setLoading(false);
  };

  const indexOfLastPost = currentPage * postPerPage;
  const indexOfFirstPost = indexOfLastPost - postPerPage;
  const currentPostInPage = orderDataByFilter.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  let checked: boolean;

  const checkAll = (e: any, allSamples: any) => {
    // allSamples.map((items: any) => {
    if (e.target.checked == true) {
      checked = true;
      console.log(e.target.checked, "selectingAll");
      setSelectAll(checked);
      console.log(allSamples, "all samples after checking");
      setSelectedTests(allSamples);
    } else {
      checked = false;
      console.log(e.target.checked, "selectingAll");
      setSelectAll(checked);
      setSelectedTests([]);
    }
    // });
  };
  console.log(selectedTests, "selectedTests");

  const checkOne = (e: any, sample: any) => {
    if (e.target.checked == true) {
      checked = true;
      let tempSelectedTests = [...selectedTests];
      tempSelectedTests.push(sample);
      setSelectedTests(tempSelectedTests);
    } else {
      checked = false;
      console.log(e.target.checked, sample, "samples after checking");
      let tempSelectedTests = [...selectedTests];
      tempSelectedTests.map((fulfillment: any) => {
        if (fulfillment.fulfillmentId == sample.fulfillmentId) {
          let index = tempSelectedTests.indexOf(fulfillment);
          tempSelectedTests.splice(index, 1);

          setSelectedTests(tempSelectedTests);
          console.log(selectedTests, "else condition Selected tests");
        }
      });
    }
  };
  console.log(selectedTests, "selected tests outside function");
  const barcodeId = customAlphabet("0123456789ABCDEGHIJKLMNOQRSTUVWYZ", 12);

  const settingBarcodeId = () => {
    selectedTests?.map((selItems: any, idx: any) => {
      const barcodeExist = currentPostInPage?.filter(
        (orderSample: any) =>
          orderSample?.department === selItems?.department &&
          orderSample?.sampleType === selItems?.sampleType && (orderSample?.sampleId !==null)
      );
      if (barcodeExist?.length > 0) {
        console.log(barcodeExist[0]?.sampleId, "barcodeExist12");
        if (
          barcodeExist[0]?.sampleId === null ||
          barcodeExist[0]?.sampleId === undefined
        ) {
          if (selItems?.department === "Clinical Pathology") {
            const nanoId = barcodeId(6);
            selItems.sampleId = selItems?.facilityInfo?.facilityName
              ?.slice(0, 3)
              ?.concat(nanoId);
          } else {
            const nanoId = barcodeId(7);
            selItems.sampleId = selItems?.facilityInfo?.facilityName
              ?.slice(0, 3)
              ?.concat(nanoId);
          }
        } else {
          selItems.sampleId = barcodeExist[0]?.sampleId;
        }
        console.log(barcodeExist, "barcodeExist");
        // selItems.sampleId=barcodeExist[0]?.sampleId;
        // for(let j=0;j<barcodeExist?.length;j++){

        // }
      } else {
        if (selItems?.department === "Clinical Pathology") {
          const nanoId = barcodeId(6);
          selItems.sampleId = selItems?.facilityInfo?.facilityName
            ?.slice(0, 3)
            ?.concat(nanoId);
        } else {
          const nanoId = barcodeId(7);
          selItems.sampleId = selItems?.facilityInfo?.facilityName
            ?.slice(0, 3)
            ?.concat(nanoId);
        }
      }
      setSelectedTests([...selectedTests]);
    });
   
    console.log(selectedTests, "selectedTests");
    setGetOrders([...selectedTests]);
    // const tempTable: any = ([] = [...selectedTests]);
    // tempTable.map((item: any) => {
    //   console.log(item, "itemmmm");
    //   if (item?.department === "Clinical Pathology") {
    //     const nanoId = barcodeId(6);
    //     item.sampleId = item?.facilityInfo?.facilityName
    //       ?.slice(0, 3)
    //       ?.concat(nanoId);
    //   } else {
    //     const nanoId = barcodeId(7);
    //     item.sampleId = item?.facilityInfo?.facilityName
    //       ?.slice(0, 3)
    //       ?.concat(nanoId);
    //   }
    //   setGetOrders(tempTable);
    //   console.log(item.sampleId, "barcodeid map");
    // });

    collectSamples();
     
  };

  const collectSamples = async () => {
    let body: any = [];
    selectedTests.map((contest: any) => {
      body.push({
        sampleCollectionItemId: contest?.sampleCollectionItemId,
        sampleId: contest?.sampleId,
      });
    });

    console.log("body", body);

    await phleboservice
      .collectSample(body)
      .then((response: any) => {
        console.log("next response", response);
      })
      .catch((err) => {
        const message = `Error Updating fulfillment status`;
        console.log(message, err);
        // toast.error(message);
      });
      AllDeposits();
  };

  // const settingBarcodeId = () => {
  //   const tempTable: any = selectedTests;
  //   tempTable.map((allOrders: any) => {
  //     getOrders.filter((item: any) => {
  //       if (
  //         allOrders?.sampleType === item?.sampleType &&
  //         allOrders?.department === item?.department
  //       ) {
  //         // alert(item?.sampleId, `12`)
  //         if (!item.sampleId) {
  //           const nanoId = barcodeId(6);
  //           item.sampleId = item?.facilityInfo?.facilityName
  //             ?.slice(0, 3)
  //             ?.concat(nanoId);
  //           allOrders.sampleId = item?.sampleId;
  //         } else {
  //           item.sampleId = allOrders?.sampleId;
  //         }

  //         console.log(allOrders, `allOrders`);
  //       } else if (
  //         allOrders?.sampleType !== item?.sampleType &&
  //         allOrders?.department !== item?.department
  //       ) {
  //         const nanoId = barcodeId(6);
  //         item.sampleId = item?.facilityInfo?.facilityName
  //           ?.slice(0, 3)
  //           ?.concat(nanoId);
  //       }
  //       // if (item?.department === "Clinical Pathology") {
  //       //   if (
  //       //     allOrders?.sampleType === item?.sampleType &&
  //       //     allOrders?.department === item?.department
  //       //   ) {

  //       //   }
  //       // } else {
  //       //   if (
  //       //     allOrders?.sampleType === item?.sampleType &&
  //       //     allOrders?.department === item?.department
  //       //   ) {
  //       //     const nanoId = barcodeId(7);
  //       //     item.sampleId = item?.facilityInfo?.facilityName
  //       //       ?.slice(0, 3)
  //       //       ?.concat(nanoId);
  //       //   }
  //       // }
  //     });
  //   });
  //   console.log(tempTable, `getOrders12`);
  // };

  useEffect(() => {
    AllDeposits();
  }, [orderDisplayId]);
  console.log(currentPostInPage, `currentPostInPage121`);
  return (
    <>
      <div className="w-full px-4 sm:px-8 lg:px-8">
        <PatientDetails getOrders={getOrders} />
        <OrderDetails getOrders={getOrders} />

        {console.log(getOrders, "getOrders")}
        <div className="bg-surface">
          <div className="border-b border-gray-200 px-4 py-4">
            <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-4">
              <div className="sm:col-span-1">
                <h1 className="text-lg  p-2  font-semibold text-gray-900">
                  Lab Sample Collection
                </h1>
              </div>

              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500"></dt>
                <dd className="mt-1 mr-4 text-sm text-gray-900 inline-flex"></dd>
              </div>

              {selectedTests.length > 0 ? (
                <div className="sm:col-span-1">
                  <button
                    onClick={() => settingBarcodeId()}
                    type="button"
                    // onClick={createOrder}
                    className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Generate Barcode
                  </button>
                </div>
              ) : null}

              <div className="sm:col-span-1">
                <button
                  type="button"
                  // onClick={createOrder}
                  className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                >
                  Print Barcodes
                </button>
              </div>
            </div>
          </div>
          {/* <PaginationAndFilter
            getOrders={getOrders}
            orderDataByFilter={orderDataByFilter}
            setOrderDataByFilter={setOrderDataByFilter}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            postPerPage={postPerPage}
          /> */}
        </div>
        {loading && <Loader />}
        <div className="flex flex-col  max-h-[48.5rem]  overflow-y-auto">
          <div>
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "76vh" }}
            >
              <div className="inline-block min-w-full py-2 align-middle md:px-1">
                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          <input
                            id=""
                            type="checkbox"
                            value=""
                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                            onChange={(e: any) => checkAll(e, getOrders)}
                          />
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Test Name
                        </th>

                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider "
                        >
                          Sample Type
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Department
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Id
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Print
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                            <tr key={idx}>
                              <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId ? (
                                  <input
                                    id="default-checkbox"
                                    type="checkbox"
                                    value=""
                                    className="w-4 h-4 text-gray-300 bg-gray-100 border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    onChange={(e: any) => checkOne(e, contest)}
                                    disabled={true}
                                    defaultChecked={true}
                                    // checked={selectAll}
                                    // defaultChecked={selectAll}
                                  />
                                ) : (
                                  <input
                                    id="default-checkbox"
                                    type="checkbox"
                                    value=""
                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                    onChange={(e: any) => checkOne(e, contest)}
                                    // disabled={selectedTests?.sampleId}
                                    // defaultChecked={selectedTests?.sampleId}
                                    // checked={selectAll}
                                    defaultChecked={selectAll}
                                  />
                                )}
                              </td>
                              <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                {(currentPage - 1) * postPerPage + (idx + 1)}
                              </td>

                              <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.testName}
                              </td>
                              <td className="whitespace-nowrap  text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleType}
                              </td>
                              {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                              <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.department}
                              </td>
                              <td
                                className={
                                  contest?.status === "sample collected"
                                    ? " text-green-900 text-sm font-medium p-2 m-2 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                    : contest?.status === "pending"
                                    ? " text-yellow-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                    : contest?.status === "sampled transferred"
                                    ? " text-blue-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-900 capitalize"
                                    : contest?.status === "cancelled"
                                    ? " text-red-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                    : " text-purple-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                }
                              >
                                {contest?.status}
                              </td>
                              <td className="whitespace-nowrap text-left px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId}
                              </td>
                              <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                                Print
                                {/* {contest?.skus?.[0]?.quantity} */}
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
        </div>
      </div>
    </>
  );
}
export default LabSampleCollection;
