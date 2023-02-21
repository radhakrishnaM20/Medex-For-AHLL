import { useState, useEffect } from "react";
import styled from "styled-components";
import { Fragment } from "react";
import { Dialog, Transition } from "@headlessui/react";
import moment from "moment";
import router, { Router, useRouter } from "next/router";
import { dateNew } from "../Billing/ReUsableFunctions";

const ConsentFormModel = ({
  ApiData,
  show,
  onClose,
  CloseModel,
  children,
  setIsConsentGiven,
  valueTransferItem,
  title,
  consentSample
}: any) => {
  const [isBrowser, setIsBrowser] = useState(false);
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [open, setOpen] = useState(false);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  // console.log(children,"children for view logs")

  const handleCloseClick = (e: any) => {
    e.preventDefault();
    onClose();
    setTitleDatavalue("Consent Captured");
    setOpen(true);
  };
  function refreshPage() {
    window.location.reload();
  }
console.log(consentSample,"sample details in modal")
  // const clickFun = () => {
  //   setIsConsentGiven(true);
  //   setSubmitButtonHide(true);
  //   onClose(true);
  // };

  return (
    <>
      <Transition.Root show={show} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          onClose={setIsBrowser}
        >
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
            </Transition.Child>

            <span
              className="hidden sm:inline-block sm:align-middle sm:h-screen"
              aria-hidden="true"
            >
              &#8203;
            </span>
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enterTo="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 translate-y-0 sm:scale-100"
              leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <div className="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle max-w-5xl sm:w-full sm:p-6">
                <div>
                  <div className="mt-3 text-center sm:mt-5">
                    <div className="mt-2">{children}</div>
                  </div>
                </div>
                <div>
                  {/* <div className="border-b border-gray-200 bg-white px-4 py-5 sm:px-6">
                    <div className="-ml-4 -mt-2 flex flex-wrap items-center justify-between sm:flex-nowrap">
                      <div className="ml-4 mt-2">
                        <div className="relative px-4 sm:px-6 lg:px-8">
                          <div className="p-2 m-2 mx-auto max-w-prose text-lg">
                            <h1>
                              <span className="block text-center text-xl font-semibold text-gray-900">
                                INFORMED CONSENT FOR 
                                <u>  {consentSample?.testName}</u> TEST
                              </span>

                              <span className="block text-center text-lg font-bold leading-8 tracking-tight text-gray-900">
                                Department - {consentSample?.department}
                              </span>
                            </h1>
                          </div>
                        </div>
                      </div>
                      <div className="ml-4 mt-2 flex-shrink-0">
                        <div className="apolloLogo p-2 m-2">
                          <img
                            className="auto w-40 h-30 rounded-lg"
                            src="/images/apollo_clinic_logo.png"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:px-6 lg:grid-flow-col-dense">
                    <div className="">
                      <section>
                        <div className="bg-white shadow sm:rounded-lg">
                          <div className="p-4 m-4 sm:px-6">
                            <h2 className="text-lg font-medium leading-6 text-gray-900">
                              Patient Details
                            </h2>
                          </div>
                          <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                              <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500">
                                  Patient Name
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                  {consentSample?.customerInfo?.fullName}
                                </dd>
                              </div>
                              <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500">
                                  UHID
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                  {consentSample?.customerInfo?.appUserDisplayId}
                                </dd>
                              </div>
                              <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500">
                                  Gender
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                {consentSample?.customerInfo?.gender}
                                </dd>
                              </div>
                              <div className="sm:col-span-1">
                                <dt className="text-sm font-medium text-gray-500">
                                  DoB
                                </dt>
                                <dd className="mt-1 text-sm text-gray-900">
                                  {dateNew(consentSample?.customerInfo?.dobInEpoch)}
                                </dd>
                              </div>
                            </dl>
                          </div>
                        </div>
                      </section>
                    </div>
                  </div>

                  <div>
                    <p className="mx-auto  px-8 m-4 font-light text-black dark:text-black prose max-w-none text-justify">
                      <span className="text-black text-lg p-4 m-2 block text-center font-bold prose max-w-none">
                        {consentSample?.testName} (Sample Type: {consentSample?.sampleType} )
                      </span>
                      {consentSample?.testDescription}
                    </p>

                    <div className="mx-8 p-2">
                      <h2 className="">
                        If your test is positive you may be prescribed
                        additional tests which may include tests to:
                      </h2>
                      <div className="prose max-w-none text-sm">
                        <ul role="list">
                         
                          <li>confirm the result</li>
                          <li>
                            help your physician decide the best treatment for
                            you
                          </li>
                        </ul>
                      </div>
                    </div>

                    <p className="mx-8 p-4 font-light text-black dark:text-black prose max-w-none">
                      “In case of clients sent by companies for Pre-employment/
                      Annual/ Pre-Insurance/Other - I agree that the results of
                      my tests will be sent to the company directly”
                    </p>

                    <p className="mx-8 p-4 font-light text-black dark:text-black prose max-w-none">
                      I have read this form and I agree to being tested for the
                      diagnosis of above mentioned infections.
                    </p>
                  </div> */}
                  {/* 
  <!-- <div className="p-2 m-2 flex justify-end">
    <div className="mb-3 xl:w-96">
      <label
        for="exampleFormControlTextarea1"
        class="form-label inline-block mb-2 text-gray-700"
        >Signature Capture</label
      >
      <textarea
        class="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
        id="exampleFormControlTextarea1"
        rows="3"
        placeholder="Draw your Signature"
      ></textarea>
    </div>
  </div> --> */}
                  {/* <div className="mx-8 p-4">
                    <div className="flex">
                      <div className="w-1/2 p-2">
                        <label
                          // for="exampleFormControlTextarea1"
                          className="form-label inline-block mb-2 text-gray-700"
                        >
                          Signature of Customer
                        </label>
                        <textarea
                          className="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                          id="exampleFormControlTextarea1"
                          // rows="2"
                          placeholder="Customer's Signature"
                        ></textarea>
                      </div>
                      <div className="w-1/2 p-2">
                        <label
                          // for="exampleFormControlTextarea1"
                          className="form-label inline-block mb-2 text-gray-700"
                        >
                          Signature of Legal Guardian
                        </label>
                        <textarea
                          className="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                          id="exampleFormControlTextarea1"
                          // rows="2"
                          placeholder="Guardian's Signature"
                        ></textarea>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="w-1/2 p-2">
                        <label
                          // for="exampleFormControlTextarea1"
                          className="form-label inline-block mb-2 text-gray-700"
                        >
                          Date
                        </label>
                        <textarea
                          className="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                          id="exampleFormControlTextarea1"
                          // rows="2"
                          placeholder="Enter today's Date"
                        ></textarea>
                      </div>
                      <div className="w-1/2 p-2">
                        <label
                          // for="exampleFormControlTextarea1"
                          className="form-label inline-block mb-2 text-gray-700"
                        >
                          Relationship with customer{" "}
                        </label>
                        <textarea
                          className="form-control block w-full px-3 py-1.5 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                          id="exampleFormControlTextarea1"
                          // rows="2"
                          placeholder="Your relationship with customer"
                        ></textarea>
                      </div>
                    </div>
                  </div> */}
                </div>

                <div className="flex flex-row justify-end">
                  <div className="p-2 m-2 mt-5 sm:mt-6">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      onClick={() => CloseModel(true)}
                    >
                      Close
                    </button>
                  </div>
                  <div className="p-2 m-2 mt-5 sm:mt-6">
                    <button
                      type="button"
                      className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                      //   onClick={() => refreshPage()}
                      //onClick={()=> onClose(true)}
                      // onClick={() => clickFun()}
                      onClick={() => onClose(true)}
                    >
                      Accept
                    </button>
                  </div>
                </div>
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
};

const StyledModalBody = styled.div`
  padding-top: 10px;
`;

const StyledModalHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  font-size: 25px;
`;

const StyledModal = styled.div`
  background: white;
  width: 100%;
  height: 100%;
`;
const StyledModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;

export default ConsentFormModel;
