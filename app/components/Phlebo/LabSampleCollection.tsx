//@ts-noCheck
import React, { useEffect, useState } from "react";
import depositservice from "../../services/deposit.service";
import { useRouter } from "next/router";
import { DepositStatus } from "../../models/MedexOrder";
import Loader from "../Billing/Loader";
import PaginationAndFilter from "../Billing/PaginationAndFilter";
import { useAppSelector } from "../../redux/hooks";
import PatientDetails from "./PatientsDetails";
import OrderDetails from "./OrderDetails";
import phleboservice from "../../services/phlebo.service";
import { nanoid, customAlphabet } from "nanoid";
import slices from "../../redux/slices";
import ConsentFormModel from "./ConsentFormModel";
import Barcode from "react-barcode";
// import {ReactToPrint} from 'react-to-print';

function LabSampleCollection() {
  const [consentForms, setConsentForms] = useState(false);
  const [consentSample, setConsentSample] = useState([]);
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

  const printAll = () => {
    const printContents = document.getElementById("printAllBarcodes").innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    location.reload();
  };
  const printOne = (sampleId) => {
    const printContents = document.getElementById(sampleId).innerHTML;
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContents;
    window.print();
    document.body.innerHTML = originalContents;
    location.reload();
  };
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
      setSelectAll(true);
      console.log(allSamples, "all samples after checking");
      let testSamples;
      testSamples = allSamples.filter((items: any) => items?.sampleId === null);
      testSamples.map((items: any) => (items.checked = true));
      setSelectedTests(testSamples);
      console.log(testSamples, "selectedTests");
    } else {
      checked = false;
      // const check = allSamples.map((items: any) => items.checked = false)
      let testSamples;
      testSamples = allSamples.filter((items: any) => items?.sampleId === null);
      testSamples.map((items: any) => (items.checked = false));
      setSelectedTests(testSamples);
      setSelectedTests([]);
      console.log(e.target.checked, "selectingAll");
      setSelectAll(false);
      // setSelectedTests([]);
    }
    // });
  };

  const checkOne = (e: any, sample: any) => {

    if (e.target.checked == true) {
      checked = true;
      setSelectAll(true);
      getOrders.map((items: any) => {
        if (sample.fulfillmentId === items.fulfillmentId)
          (items.checked = true);
      })
      let tempSelectedTests = [...selectedTests];
      selectedTests.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = true;
        }
      });
      tempSelectedTests.push(sample);
      setSelectedTests(tempSelectedTests);
    } else {
      checked = false;
      selectedTests.map((items: any) => {
        if (items?.fulfillmentId === sample?.sample) {
          items.checked = false;
        }
      });

      console.log(e.target.checked, sample, "samples after unchecking");
      let tempSelectedTests = [...selectedTests];
      getOrders.map((items: any) => {
        if (sample.fulfillmentId === items.fulfillmentId)
          (items.checked = false);
      })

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
      const barcodeExist = selectedTests?.filter(
        (orderSample: any) =>
          orderSample?.department === selItems?.department &&
          orderSample?.sampleType === selItems?.sampleType &&
          orderSample?.sampleId !== null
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
    setSelectedTests([]);
    AllDeposits();
  };

  const consentForm = (sampleInConsent: any) => {
    setConsentForms(true);
    console.log(sampleInConsent, "  sampleInConsent");
    setConsentSample(sampleInConsent);
  };
  console.log(consentSample, "consentSample");

  // const Print = () =>{
  //   //console.log('print');
  //   let printContents = document.getElementById('printbarcode').innerHTML;
  //   let originalContents = document.body.innerHTML;
  //   document.body.innerHTML = printContents;
  //   window.print();
  //  document.body.innerHTML = originalContents;

  // }

  useEffect(() => {
    AllDeposits();
  }, [orderDisplayId]);
  console.log(currentPostInPage, `currentPostInPage121`);
  return (
    <>
      <div className="w-full px-4 sm:px-8 lg:px-8">
        <OrderDetails getOrders={getOrders} />
        <PatientDetails getOrders={getOrders} />

        <ConsentFormModel
          title="ConsentForms"
          onClose={() => setConsentForms(false)}
          show={consentForms}
          // consentItem={consentForms}
          consentSample={consentSample}
        >
          {/* <div className="bg-background shadow overflow-scroll sm:rounded-lg">
          <div className="px-4 py-4">
            <h2 className="text-md leading-6 font-large  text-gray-900">
              Patient Consent Form
            </h2>
          </div>

        </div> */}
        </ConsentFormModel>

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
                <div className="position:fixed; sm:col-span-1">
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

              {selectedTests.sampleId !== "null" ? (
                <div className=" sm:col-span-1">
                  {/* <ReactToPrint
                  trigger = {()=> */}

                  <button
                    type="button"
                    // onClick={createOrder}
                    onClick={printAll}
                    className="float inline-flex ml-70 items-center p-2 m-2 border border-transparent text-white shadow-sm text-sm font-medium rounded-md hover:bg-primary-700 bg-primary-600  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                  >
                    Print Barcodes
                  </button>
                  {/* }
                  content = {()=>componentRef}
                  documentTitle='new doc'
                  pageStyle = "print"
                  /> */}
                </div>
              ) : null}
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
        <div className="flex flex-col  max-h-[51.5rem]  overflow-y-auto">
          <div>
            <div
              className="-my-2 overflow-x-auto"
              style={{ maxHeight: "60vh" }}
            >
              <div className=" min-w-full py-2 align-middle md:px-1">
                <div className=" shadow ring-1 ring-black ring-opacity-5 md:rounded-lg ">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-100">
                      <tr>
                        <th
                          scope="col"
                          className="px-3 py-4 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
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
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Sno
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Test Name
                        </th>

                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider "
                        >
                          Sample Type
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Department
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Status
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Id
                        </th>
                        {/* <th
                          scope="col"
                          className="px-3 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Barcode Img
                        </th> */}
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Print
                        </th>
                        <th
                          scope="col"
                          className="px-3 py-3 text-center text-xs font-bold text-gray-500 uppercase tracking-wider"
                        >
                          Consent Form
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white  ">
                      {currentPostInPage?.length
                        ? currentPostInPage.map((contest: any, idx: any) => (
                          <tr key={idx}>
                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.sampleId ? (
                                <input
                                  id="default-checkbox"
                                  type="checkbox"
                                  value=""
                                  className="w-4 h-4 text-gray-300 bg-gray-100 border-gray-300 rounded focus:ring-gray-500 dark:focus:ring-gray-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600"
                                  onChange={(e: any) => checkOne(e, contest)}
                                  disabled={true}
                                  // defaultChecked={true}
                                  checked={true}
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
                                  checked={contest?.checked}
                                  defaultChecked={contest?.checked}
                                />
                              )}
                            </td>
                            <td className="px-6 py-4 text-center whitespace-nowrap text-sm text-gray-500">
                              {(currentPage - 1) * postPerPage + (idx + 1)}
                            </td>

                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.testName}
                            </td>
                            <td className="whitespace-nowrap  text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.sampleType}
                            </td>
                            {/* <td className="whitespace-nowrap  text- px-3 py-4 text-sm text-gray-500">
                              {contest?.customerInfo?.phone}
                            </td> */}
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.department}
                            </td>
                            <td
                              className={
                                contest?.status === "sample collected"
                                  ? " text-green-900 text-center text-sm font-medium p-2 m-2 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : contest?.status === "pending"
                                    ? " text-yellow-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                    : contest?.status === "sampled transferred"
                                      ? " text-blue-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-900 capitalize"
                                      : contest?.status === "cancelled"
                                        ? " text-red-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                        : " text-purple-900 text-sm text-center font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {contest?.status}
                            </td>
                            <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                              {contest?.sampleId}
                            </td>

                            {/* <td className="whitespace-nowrap  text-left  px-3 py-4 text-sm text-gray-500">
                                {contest?.sampleId !== null ? (
                                  <div id='printbarcode' className="  h-16  scale-50 hover:scale-100 ">
                                    <Barcode
                                      options={"height:50px , width:10 "}
                                      value={contest?.sampleId}
                                    />
                                  </div>
                                ) : (
                                  "--"
                                )}
                              </td> */}
                            {contest?.sampleId !== null ? (
                              <td className="whitespace-nowrap  text-center  px-3 py-4 text-sm text-gray-500">
                                <button
                                  type="button"
                                  onClick={() => printOne(contest?.sampleId)}
                                >
                                  {" "}
                                  Print
                                </button>
                              </td>
                            ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                --
                              </td>
                            )}

                            {contest?.isConsentRequired ? (
                              <td
                                className="whitespace-nowrap text-center px-3 pl-16 py-4 text-sm text-gray-500"
                                onClick={() => consentForm(contest)}
                              >
                                <a
                                  href="#"
                                  className="text-center text-primary-600 hover:text-primary-900"
                                >
                                  <svg
                                    className="h-6 w-6"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                  </svg>
                                </a>

                              </td>
                            ) : (
                              <td className="whitespace-nowrap text-center px-3 py-4 text-sm text-gray-500">
                                N/A
                              </td>
                            )}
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

      <div id="printAllBarcodes" className="hidden">
        {currentPostInPage.map((contest: any) =>
          contest?.sampleId !== null ? (
            <div className="p-16 m-16">
              {console.log(contest, "contesttt")}
              <div id={contest?.sampleId} className="  h-12  scale-75  ">
                <Barcode
                  options={"height:50px , width:10 "}
                  value={contest?.sampleId}
                />
                <div class=" basis-1/2 justify-center">
                  <div class="basis-1/2">
                    <div class="text-xs">{contest?.customerInfo?.appUserDisplayId}</div>
                  </div>
                  <div class="basis-1/2">
                    <div class="text-xs">
                      {contest?.sampleType}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{contest?.department}
                    </div>
                  </div>
                  <div class="basis-1/2">
                    <div class="text-xs">{contest?.customerInfo?.fullName}&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{contest?.customerInfo?.gender}</div>
                  </div>
                </div>
                <br></br>
                <br></br>
                <br></br>
                <br></br>
              </div>
            </div>
          ) : (
            <div></div>
          )
        )}
      </div>
    </>
  );
}
export default LabSampleCollection;
