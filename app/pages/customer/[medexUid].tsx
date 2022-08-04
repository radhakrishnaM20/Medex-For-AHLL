//@ts-nocheck
import { Dialog, Transition, Listbox } from "@headlessui/react";
import {
  CheckIcon,
  ChevronDownIcon,
  PaperClipIcon,
} from "@heroicons/react/outline";

import Router, { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";
import userinfo from "../../services/getAppUserId.service";
import OPOrdersInfo from "../../services/OPordersinfo.service";
import moment from "moment";
import { useForm } from "react-hook-form";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";

import { MedexOrderType } from "../../models/MedexOrder";
import Openorders from "../registration/Openorders";
import { useAppSelector } from "../../redux/hooks";
import Wallet from "../../components/wallet/wallet";
import DepositPanel from "../../components/Deposits/DepositPanel";


export default function MedexUid({ color }: any, e: any) {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  let facilityId =loggedInUser?.decodedTokenInfo?.facility?.facilityId; //localStorage.getItem("facilityId");
  console.log(facilityId,"facility id in medex page")
  const { register, handleSubmit, formState, setValue } = useForm();
  const { errors } = formState;
  const [Otype, SetOtype] = useState("");

  const [selectedCheckout, setSelectedCheckout] = useState({});
  // const loggedInUser: any = useAppSelector(
  //   (state: any) => state.loggedInUserInfo
  // );
  //router check
  // const routerNew = useRouter();
  // routerNew.query?.showPackage;
  // corporate

  const [Corpempupload, setCorpempupload] = useState<any>([]);
  const [getPatientData, setGetPatientData] = useState([]);
  console.log(getPatientData, "PatientData In Dynamic File")
  //******Get Corporate Data API**********//
  const router = useRouter();
  const displayuserDetails = async () => {
    const { medexUid } = router.query;
    const userInfo = await userinfo.getMedexUser(medexUid);
    setGetPatientData(userInfo?.data?.user);

    if (userInfo?.data?.user?.employerInfo) {
      SetOtype(MedexOrderType.CORPORATE_AGREEMENT);
      setSelectedCheckout({
        title: "Corporate",
        disabled: true,
        value: null,
      });
    } else {
      SetOtype(MedexOrderType.RETAIL);
      setSelectedCheckout({
        title: "Retail",
        disabled: true,
        value: null,
      });
    }
  };
  console.log("patient dataaaaaaaa", getPatientData);

  useEffect(() => {
    displayuserDetails();
  }, [router]);

  const Placeorder = async (e: any) => {
    let flowName = e.value;
    // let flowName = e.target.value;
    console.log(flowName, "values of flow");
    let employerInfo: any = null;
    if (flowName === "corporate_agreement") {
      employerInfo = {
        employeeId: getPatientData?.employerInfo?.employeeId,
        employerName: getPatientData?.employerInfo?.employerName,
        //employerType: Corpemptype,
        employerAddress: "",
        employeeIdentityDocuments: getPatientData?.employerInfo?.documents,
      };
    }
    let billingObject = {
      patientId: getPatientData?.appUserId,
      patientDetails: [
        {
          patientName: getPatientData?.appUserInfo?.fullName,
          mobileNo: getPatientData?.appUserInfo?.mobileNumber,
          emailId: getPatientData?.appUserInfo?.email,
          age: getPatientData?.appUserInfo?.age,
          gender: getPatientData?.appUserInfo?.gender,
          address: getPatientData?.appUserInfo?.address,
          medexUid: getPatientData?.medexUID,
          appUserId: getPatientData?.appUserId,
          appUserDisplayId: getPatientData?.appUserDisplayId,
          //prisamuhid: Prisamuhid,
        },
      ],
      orderType: flowName,
      employerInfo: getPatientData?.employerInfo,
      facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    };

    const visitdetails = await OPOrdersInfo.PatientNewVisit(billingObject);

    if (flowName === "deposit") {
      Router.push({
        pathname: "/Deposits/createDeposit",
        query: { visitId: visitdetails.data.ahllVisitId },
      });
    }

    if (flowName === MedexOrderType.RETAIL) {
      Router.push(
        "../billing/retailBill?visitId=" + visitdetails.data.ahllVisitId
      );
    }
    // alert("AHLL Visit Id : " + flowName);

    if (flowName === MedexOrderType.CORPORATE_AGREEMENT) {
      Router.push(
        "../billing/corporatebill?visitId=" + visitdetails.data.ahllVisitId
      );
    }

    if (flowName === MedexOrderType.CUSTOM) {
      Router.push(
        "../billing/viewCustomPage?visitId=" + visitdetails.data.ahllVisitId
      );
    }
  };

  function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
  }
  let checkoutOptions = [];
  if (Otype === MedexOrderType.CORPORATE_AGREEMENT) {
    checkoutOptions = [
      { title: "Corporate", value: MedexOrderType.CORPORATE_AGREEMENT },
      {
        title: "Retail",
        value: MedexOrderType.RETAIL,
      },
      {
        title: "Custom",
        value: MedexOrderType.CUSTOM,
      },
    ];
  } else {
    checkoutOptions = [
      {
        title: "Retail",
        value: MedexOrderType.RETAIL,
      },
      {
        title: "Custom",
        value: MedexOrderType.CUSTOM,
      },
    ];
  }

  const handleSelectChange = (e: any) => {
    if (e.value) {
      setSelectedCheckout(e);
      Placeorder(e);
    } else {
      e = { value: Otype };
      Placeorder(e);
    }
  };

  const myDate = new Date(getPatientData?.appUserInfo?.dobInEpoch * 1000);
  const pedate = moment(myDate).utc(true).format("YYYY-MM-DD");
  return (
    <>
      <div className="bg-fa h-full">
        <div className="mx-auto py-6 sm:px-6 lg:px-8 h-full">
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-2 py-4 sm:px-6 grid grid-cols-5 gap-4">
              <h3 className="text-lg font-medium text-gray-900 col-start-1">
                Patient Information
              </h3>
              <p className="flex">UHID: {getPatientData?.prismUHID}</p>
              {/* edit patient details */}

              <div className="col-start-7 flex justify-items-end ml-20">
                <button
                  type="button"
                  onClick={() =>
                    router.push({
                      pathname: "https://users.play.medeintegra.app/auth",
                      query: getPatientData?.appUserId,
                    })
                  }
                  className="text-white bg-cyan-500 hover:bg-cyan-800 focus:ring-4 focus:ring-cyan-300 font-medium rounded-full text-sm p-2.5 text-center inline-flex items-center mr-2 dark:bg-cyan-600 dark:hover:bg-cyan-700 dark:focus:ring-cyan-800"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
              </div>
            </div>
            <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
              <dl className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-4">
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">
                    Full name
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {getPatientData?.appUserInfo?.fullName} (
                    {getPatientData?.appUserInfo?.gender})
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">
                    Date Of Birth
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {" "}
                    {moment(pedate).format("DD-MM-YYYY")} ({getPatientData?.appUserInfo?.age} Years)
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">
                    Contact Info
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {getPatientData?.appUserInfo?.mobileNumber} |{" "}
                    {getPatientData?.appUserInfo?.email}
                  </dd>
                </div>
                <div className="sm:col-span-1">
                  <dt className="text-sm font-medium text-gray-500">Address</dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    {getPatientData?.appUserInfo?.address}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {Otype === MedexOrderType.CORPORATE_AGREEMENT ? (
            <div>
              <div className="mt-4 bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Sponsor Information
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm text-gray-500">
                    Customer is associated to a partner for sponsored by his
                    Employer.
                  </p>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                    <div className="sm:col-span-1">
                      <dt className="text-sm font-medium text-gray-500">
                        Employer Name
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {getPatientData?.employerInfo?.employerName}
                      </dd>
                    </div>
                    <div className="sm:col-span-1">
                      <dt className="text-sm font-medium text-gray-500">
                        Employee ID
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {" "}
                        {getPatientData?.employerInfo?.employeeId}
                      </dd>
                    </div>
                    <div className="sm:col-span-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Supporting Documents
                      </dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {getPatientData?.employerInfo?.documents.map((doc) => (
                          <ul
                            role="list"
                            className="border border-gray-200 rounded-md divide-y divide-gray-200"
                          >
                            <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                              <div className="w-0 flex-1 flex items-center">
                                <PaperClipIcon
                                  className="flex-shrink-0 h-5 w-5 text-gray-400"
                                  aria-hidden="true"
                                />
                                <span className="ml-2 flex-1 w-0 truncate">
                                  {doc.name}
                                </span>
                              </div>
                              <div className="ml-4 flex-shrink-0">
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  className="font-medium text-indigo-600 hover:text-indigo-500"
                                >
                                  Open
                                </a>
                              </div>
                            </li>
                          </ul>
                        ))}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          ) : null}

          <div className="bg-white shadow overflow-hidden sm:rounded-lg grid grid-cols-8 gap-6 mt-4 mb-4">
            <div className="col-span-8 sm:col-span-8 lg:col-span-8">
              <div
                className="bg-white shadow rounded-md"
              // style={{
              //   width: `${
              //     routerNew.query?.showPackage === "hide" ? "95.5vw" : "100%"
              //   }`,
              // }}
              >
                {/* =====================   Wallet Section Start ==================== */}
                <div>
                  <Wallet getPatientData={getPatientData} />
                </div>

                {/* =====================   Wallet Section Ends ==================== */}

                <div className="p-2 text-left" style={{ minHeight: "350px" }}>
                  <div>
                    <Tabs>
                      <div className="flex justify-between items-center">
                        <TabList>
                          <Tab>Orders</Tab>
                          {/* <Tab>Closed Orders</Tab> */}
                          <Tab>Appointments</Tab>
                          <Tab>Deposits</Tab>
                        </TabList>
                        <button
                          //  defaultValue={'Create Deposit'}
                          value={"deposit"}
                          onClick={(e) => {
                            Placeorder(e.target);
                          }}
                          className="inline-flex items-center mx-4 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Create Deposit
                        </button>

                        <div>
                          <form className="flex items-center justify-center">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 ">
                                OrderType
                              </label>
                              <Listbox
                                value={selectedCheckout}
                                onChange={handleSelectChange}
                              >
                                {({ open }) => (
                                  <>
                                    <div className="relative ">
                                      <div className="inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                        <div className="cursor-pointer relative z-0 inline-flex shadow-sm rounded-md divide-x divide-indigo-600">
                                          <div
                                            onClick={() =>
                                              handleSelectChange(e)
                                            }
                                            className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent  rounded-l-md shadow-sm text-white"
                                          >
                                            <CheckIcon
                                              className="h-5 w-5"
                                              aria-hidden="true"
                                            />
                                            <p className="ml-2.5 text-sm font-medium">
                                              {selectedCheckout.title}
                                            </p>
                                          </div>
                                          <Listbox.Button className="relative inline-flex items-center bg-indigo-600 p-2 rounded-l-none rounded-r-md text-sm font-medium text-white hover:bg-indigo-600 focus:outline-none focus:z-10 focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-indigo-500">
                                            <ChevronDownIcon
                                              className="h-5 w-5 text-white"
                                              aria-hidden="true"
                                            />
                                          </Listbox.Button>
                                        </div>
                                      </div>

                                      <Transition
                                        show={open}
                                        as={Fragment}
                                        leave="transition ease-in duration-100"
                                        leaveFrom="opacity-100"
                                        leaveTo="opacity-0"
                                      >
                                        <Listbox.Options
                                          className={
                                            Otype !==
                                              MedexOrderType.CORPORATE_AGREEMENT
                                              ? "origin-top-right absolute z-10 right-0 mt-2 w-36 rounded-md shadow-lg overflow-hidden bg-white divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none"
                                              : "origin-top-right absolute z-10 right-0 mt-2 w-44 rounded-md shadow-lg overflow-hidden bg-white divide-y divide-gray-200 ring-1 ring-black ring-opacity-5 focus:outline-none"
                                          }
                                        >
                                          {checkoutOptions.map((option) => (
                                            <Listbox.Option
                                              key={option.title}
                                              //   defaultValue={"Select"}
                                              className={({ active }) =>
                                                classNames(
                                                  active
                                                    ? "text-white bg-indigo-500"
                                                    : "text-gray-900",
                                                  "cursor-default select-none relative p-4 text-sm"
                                                )
                                              }
                                              value={option}
                                            >
                                              {({ selected, active }) => (
                                                <div className="flex flex-col">
                                                  <div className="flex justify-between">
                                                    <p
                                                      className={
                                                        selected
                                                          ? "font-semibold"
                                                          : "font-normal"
                                                      }
                                                    >
                                                      {option.title}
                                                    </p>
                                                    {selected ? (
                                                      <span
                                                        className={
                                                          active
                                                            ? "text-white"
                                                            : "text-indigo-500"
                                                        }
                                                      >
                                                        <CheckIcon
                                                          className="h-5 w-5"
                                                          aria-hidden="true"
                                                        />
                                                      </span>
                                                    ) : null}
                                                  </div>
                                                  <p
                                                    className={classNames(
                                                      active
                                                        ? "text-indigo-200"
                                                        : "text-gray-500",
                                                      "mt-2"
                                                    )}
                                                  >
                                                    {option.description}
                                                  </p>
                                                </div>
                                              )}
                                            </Listbox.Option>
                                          ))}
                                        </Listbox.Options>
                                      </Transition>
                                    </div>
                                  </>
                                )}
                              </Listbox>

                              <div className="invalid-feedback text-red-500 text-sm">
                                {errors.ordertype?.message}
                              </div>
                            </div>

                            {/* <div>
                              {" "}
                              <div>
                                {Otype === MedexOrderType.CORPORATE_AGREEMENT ||
                                Otype === MedexOrderType.RETAIL ||
                                Otype === MedexOrderType.CUSTOM ? (
                                  <button
                                    type="button"
                                    // onClick={() => Placeorder()}
                                    className="ml-2 mt-6 inline-flex items-center px-2 py-1 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                  >
                                    {" "}
                                    {Otype ===
                                    MedexOrderType.CORPORATE_AGREEMENT
                                      ? "New Sponsored Order"
                                      : Otype === MedexOrderType.RETAIL
                                      ? "New Order"
                                      : "Place Order"}
                                  </button>
                                ) : (
                                  ""
                                )}
                              </div>
                            </div> */}
                          </form>
                        </div>
                      </div>

                      <TabPanel>
                        <Openorders
                          patientData={getPatientData}
                        // getFlowType={setGetFlowType}
                        />
                      </TabPanel>
                      {/* <TabPanel>
                        <ClosedOrders />
                      </TabPanel> */}
                      <TabPanel>{/*<PatientAppointments/>*/}</TabPanel>
                      {/* <TabPanel><DepositPanel /></TabPanel> */}
                      <TabPanel>
                        <DepositPanel
                          Mnumber={getPatientData?.appUserInfo?.mobileNumber}
                        />
                      </TabPanel>
                    </Tabs>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
