import { Dialog, Transition } from "@headlessui/react";
import axios from "axios";
import { iteratorSymbol } from "immer/dist/internal";
//import { Link } from "heroicons-react";
import Router, { useRouter } from "next/router";
import React, { Fragment, useRef, useState } from "react";
import data from "../../public/data/sample_patients.json";
import iamService from "../../services/iam.service";
import Advancedsearch from "./AdvancedSearch";
import moment from "moment";
import OpRegistration from "./OpRegistration";
import { useAppSelector } from "../../redux/hooks";

export default function SearchPatient() {
  const [open, setOpen] = useState(false);
  const cancelButtonRef = useRef(null);
  const [APIData, setAPIData] = useState(data);
  const [filteredResults, setFilteredResults] = useState([]);
  const [dataFound, setdataFound] = useState("");
  const [SearchMno, setSearchMno] = useState("");
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  console.log(
    "loggedInUser : " + loggedInUser?.decodedTokenInfo?.facility.facilityId
  );
  const searchItems = async (e: any) => {
    e.preventDefault();
    setdataFound("Yes");
    if (e.target.value !== "" && e.target.value.length >= 10) {
      // alert("hi");
      // const searchResult = await iamService.searchUserByPhoneNumber("7337349648");
      const searchResult = await iamService.searchUserByPhoneNumber(
        e.target.value
      );
      setSearchMno(e.target.value);
      const result = JSON.parse(JSON.stringify(searchResult.data.users));
      console.log("result :" + result);
      setFilteredResults(result);
      let searchno = e.target.value;
      if (result.length == 1) setdataFound("Yes");
      if (result.length == 0) setdataFound("No");
    } else {
      setFilteredResults([]);
      // setdataFound("No");
    }
    // alert("dataFound"+dataFound)
  };
  // alert("here"+dataSearched)
  const setPatientJSONData = async (medxid: any, userid: any) => {
    //pdetails: any
    // alert(userid);
    // alert(localStorage.getItem("facilityId"));
    // localStorage.removeItem("pdetails");
    // localStorage.removeItem("appuserid");
    // localStorage.setItem("pdetails", JSON.stringify(pdetails));
    // localStorage.setItem("appuserid", userid);
    //alert("userid : "+userid);
    localStorage.setItem(
      "facilityId",
      loggedInUser?.decodedTokenInfo?.facility.facilityId
    );
    Router.push(`/registration/PatientNewvisit?appuserid=${userid}`);
  };

  const addnewpatient = async (e: any) => {
    Router.push("/registration/OpRegistration?mobileno=" + SearchMno);
  };
  return (
    <>
      <div className="bg-fa h-full">
        <div className="mx-auto py-6 sm:px-6 lg:px-8 h-full">
          <div className="mx-auto h-full">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-3">
              Search Patients
            </h3>
            <div className="bg-white px-4 py-4 shadow rounded-lg mb-4">
              <div className="flex place-items-end">
                {/* <div className="w-full max-w-xs">
                  <label
                    htmlFor="currency"
                    className="block text-base font-medium text-gray-500"
                  >
                    Filter
                  </label>
                  <div className="mt-1.5 relative">
                    <select className="block w-full bg-none bg-white border border-gray-300 rounded-md pl-3 pr-10 py-2 text-base text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                      <option>Today OP Patient's</option>
                    </select>
                  </div>
                </div> */}

                <div className="px-3">
                  <label htmlFor="search" className="sr-only">
                    Search
                  </label>
                  <div className="mt-1 relative rounded-md shadow-sm">
                    <div
                      className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <svg
                        className="mr-3 h-4 w-4 text-gray-400"
                        x-description="Heroicon name: solid/search"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path
                          fill-rule="evenodd"
                          d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                          clip-rule="evenodd"
                        ></path>
                      </svg>
                    </div>
                    <input
                      type="text"
                      onChange={searchItems}
                      name="search"
                      id="search"
                      className="block w-full py-2 px-7 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                      placeholder="Enter Mobile Number"
                      onKeyPress={(event) => {
                        if (!/[0-9]/.test(event.key)) {
                          event.preventDefault();
                        }
                      }}
                      maxLength={12}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="ml-4 flex-shrink-0 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                >
                  Advanced Search
                </button>

                {/* <button
                  onClick={addnewpatient}
                  type="submit"
                  className="ml-4 flex-shrink-0 px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-cyan-600 hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                >
                  Add New patient
                </button> */}
              </div>
            </div>

            {
              <>
                <ul
                  role="list"
                  className="mt-3 grid grid-cols-1 gap-5 sm:gap-6 sm:grid-cols-5 lg:grid-cols-5"
                >
                  {filteredResults.map((item: any, index) => {
                    //dobInEpoch convert into Date
                    const myDate = new Date(item.appUserInfo.dobInEpoch * 1000);
                    const pdate = moment(myDate).utc(true).format("YYYY-MM-DD");
                    console.log(filteredResults[index]);
                    console.log(filteredResults.length);
                    console.log(item.appUserInfo.age);

                    return (
                      <>
                        <li
                          className="col-span-1 bg-white rounded-lg shadow divide-y divide-gray-200"
                          key={item.appId}
                        >
                          <a
                            href="#"
                            onClick={(e) =>
                              setPatientJSONData(item.medexUID, item.appUserId)
                            }
                          >
                            <div className="w-full text-center  p-3 space-x-3">
                              <div className="text-center mb-2">
                                <img
                                  className="w-14 h-14 bg-gray-300 rounded-full flex-shrink-0 m-auto"
                                  src={item.appUserInfo.capturePicture}
                                  onError={(e: any) => {
                                    e.target.onerror = null;
                                    e.target.src = "../images/df.png";
                                  }}
                                  alt=""
                                />
                              </div>

                              <div className="flex-1 truncate">
                                <h3 className="text-gray-900 text-sm font-medium truncate">
                                  {item?.appUserInfo?.fullName ||
                                    item?.appUserInfo?.firstName +
                                      " " +
                                      item?.appUserInfo?.lastName}
                                </h3>

                                <span className="flex-shrink-0 inline-block px-2 py-0.5 text-green-800 text-xs font-medium bg-green-100 rounded-full">
                                  {item.appUserInfo.age +
                                    " " +
                                    item.appUserInfo.gender}
                                </span>
                                <p className="mt-1 text-gray-500 text-sm truncate">
                                  {pdate}
                                </p>
                                <p className="mt-1 text-gray-500 text-sm truncate">
                                  {item.appUserInfo.city}
                                </p>
                                {/* <p className="mt-1 text-gray-500 text-sm truncate">
                                  0 Visits
                                </p> */}
                              </div>
                            </div>
                          </a>
                        </li>
                      </>
                    );
                  })}
                  {filteredResults?.length ? (
                    <li>
                      <div
                        className="bg-white px-2 py-2 shadow rounded-lg flex items-center justify-center"
                        style={{ minHeight: "180px" }}
                      >
                        <button
                          type="button"
                          onClick={addnewpatient}
                          className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          <svg
                            className="-ml-1 mr-2 h-5 w-5"
                            x-description="Heroicon name: solid/plus"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                            aria-hidden="true"
                          >
                            <path
                              fill-rule="evenodd"
                              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                              clip-rule="evenodd"
                            ></path>
                          </svg>
                          Add New Patient
                        </button>
                      </div>
                    </li>
                  ) : (
                    ""
                  )}
                </ul>
                {dataFound === "No" ? (
                  <div>
                    <div className="bg-white px-2 py-4 shadow rounded-lg">
                      <div className="text-center">
                        No Details Found With Given Search Data
                        <div className="mt-6">
                          <button
                            type="button"
                            onClick={addnewpatient}
                            className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                          >
                            <svg
                              className="-ml-1 mr-2 h-5 w-5"
                              x-description="Heroicon name: solid/plus"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fill-rule="evenodd"
                                d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                clip-rule="evenodd"
                              ></path>
                            </svg>
                            Add New Patient
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  ""
                )}
              </>
            }
          </div>
        </div>
      </div>

      <Transition.Root show={open} as={Fragment}>
        <Dialog
          as="div"
          className="fixed z-10 inset-0 overflow-y-auto"
          initialFocus={cancelButtonRef}
          onClose={setOpen}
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

            {/* This element is to trick the browser into centering the modal contents. */}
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
                <Advancedsearch />
              </div>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}
