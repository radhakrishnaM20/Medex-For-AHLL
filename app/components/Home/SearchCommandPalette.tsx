/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react/no-unknown-property */
//@ts-nocheck

import { Fragment, useEffect, useState } from "react";
import { Router, useRouter } from "next/router";
import { Combobox, Dialog, Transition } from "@headlessui/react";
import { SearchIcon } from "@heroicons/react/solid";
import { ChevronRightIcon } from "@heroicons/react/solid";
import usersService from "../../services/users.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import AlertMesseages from "../Billing/AlertMesseages";
import moment from "moment";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";

// import MedexUid from "../../pages/customer/[medexUid]";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
export const sendData = ({ usersData, setUsersData }: any) => {
  const [phnNumber, setPhnNumber] = useState();
};
export const SearchCommandPalette = ({
  show,
  setShow,
  setSearchField,
  familyTag,
  setFamilyTag,
  primaryUser,
  displayuserDetails,
}: any) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(true);
  const [sortingData, setSortingData] = useState();
  const [usersData, setUsersData] = useState([]);
  const [DpPhoto, SetDpPhoto] = useState();
  const [SearchMno, setSearchMno] = useState("");
  const [dataFound, setDataFound] = useState(false);
  const [searchedValue, setSearchedValue] = useState("");
  const [noUserDialog, setNoUserDialog] = useState(false);
  const [selectedUhid, setSelectedUhid] = useState("");
  const [phnNumber, setPhnNumber] = useState();
  const [relationship, setRelationship] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [familyMemberData, setFamilyMemberdata] = useState("");
  const [relation, setRelation] = useState("");
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [newRegistrationBtn, setNewRegistrationBtn] = useState(false);
  const [searchByUHID, setSearchByUHID] = useState(false);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const getAhllAppScopes = async () => {

    if (getScopes?.length > 0) {
      let userPreferences = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(userPreferences)
    }

  };
  const router = useRouter();
console.log(oneHubUserPreferences,`onHunf1111`)

  const searchingHandler = async (event) => {
    setQuery(event.target.value);
    setSearchMno(event.target.value);
    setPhnNumber(event.target.value);
    setSearchedValue(event.target.value);

    if (event.target.value.length === 10 && !isNaN(event.target.value)) {
      const users = await usersService.searchUserByPhoneNumber(
        event.target.value
      );
      users.sort(function (a, b) {
        if (a.firstName < b.firstName) {
          return -1;
        }
        if (a.firstName > b.firstName) {
          return 1;
        }
        return 0;
      });

      console.log(users, "isThisTheSortedData");
      setUsersData(users);
      if (users.length >= 1) {
        setDataFound(true);
      }
      if (users.length === 0) {
        setDataFound(false);
      }

      SetDpPhoto(
        users?.data?.user?.appUserInfo?.dp ||
        users?.data?.user?.appUserInfo?.capturePicture ||
        "../images/df.png"
      );

      setSearchByUHID(false);
    } else if (event.target.value.length > 10) {
      const users = await usersService.searchUserByUhid(event.target.value);
      // const prismUhid = await iamService.GetPrismID(event.target.value);
      setUsersData(users);
      if (users.length >= 1) {
        setDataFound(true);
      }
      if (users.length === 0) {
        setDataFound(false);
      }

      SetDpPhoto(
        users?.data?.user?.appUserInfo?.dp ||
        users?.data?.user?.appUserInfo?.capturePicture ||
        "../images/df.png"
      );
      setSearchByUHID(true);
    }
    var regex = /^[0-9]*$/;
    let isValid = regex.test(event.target.value ? event.target.value : null);
    if (isValid === true) {
      setNewRegistrationBtn(false);
    } else {
      getValidUHIDNumber();
    }

    if (event.target.value.length < 10) {
      setUsersData([]);
    }
  };

  const setValueForRelation = (e: any) => {
    console.log("eeeeee", e.target.value)
    setRelation(e.target.value)
  }

  const setPatientJSONData = async (uhid: any) => {
    // setOpen(true);
    // setAlertForSelectRelation();
    const medexUser = await usersService.getUserByUHID(uhid);
    console.log("mmmmmmmmmmmmmmmmmmmmmmmmmmmm", medexUser?.appUserInfo?.dob);
    if (!familyTag) {
      if (medexUser) {
        console.log(noUserDialog, "noUserDialog");
        router.push(`/customer/${medexUser.medexUID}`);
      } else {
        setSelectedUhid(uhid);
        setNoUserDialog(true);
        // console.log("setNoUserDialog", setNoUserDialog);
      }
    } else {
      // console.log("medexUID1111111111111111111111111111", medexUser);
      setFamilyMemberdata(medexUser);

      goBackToDashboard(medexUser);
      if (familyTag) {
        // router.push({
        //   pathname: `/customer/${primaryUser.medexUID}`,
        //   // param: `${primaryUser.medexUID}`
        // }, 'customer');
        router.push(`/customer/${primaryUser?.medexUID}`);
      }
    }
    setShow(false);
  };
  const close = () => {
    // console.log("close------------", false);
    setShow(false);
  };
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const exchangeToken = localStorage.getItem("exchangeToken");


  useEffect(() => {
    if (exchangeToken) {
      getAhllAppScopes();
    }
    relationMapping();
  }, [exchangeToken, getScopes?.length]);

  const relationMapping = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.RELATIONS
    );
    // const salutationsPreference = getScopes?.preferenceInfo.salutations;
    setRelationship(getScopes?.preferenceInfo?.relations);
  };

  const getValidMobileNumber = () => { };
  const getValidUHIDNumber = () => {
    var regex = /^[a-zA-Z0-9.]*$/;
    let isValid = regex.test(phnNumber ? phnNumber : null);
    if (isValid === true) {
      setNewRegistrationBtn(true);
      // setTitleDatavalue(`No Data Found Against ${phnNumber}`)
      // setOpen(true)
    }
  };

  const addnewpatient = async (e: any) => {
    setShow(false);
    setUsersData([]);
    var regex = /^[0-9]*$/;
    let isValid = regex.test(phnNumber ? phnNumber : null);
    if (isValid === true) {
      router.push({
        pathname: "/Registrations/registrationDashboard",
        query: { userPhoneNumber: phnNumber },
      });
    } else {
      getValidUHIDNumber();
    }
  };

  const addnewpatientRelation = async (e: any) => {
    setShow(false);
    setUsersData([]);
    //Router.push(configService.getUsersRegisterAppUrl());
    // router.push({
    //   pathname: "/customer",
    //   param: `${primaryUser.medexUID}`
    // }, 'custom');

    router.push(`/customer/${primaryUser?.medexUID}`);
  };

  const setRelationshipValue = (e: any) => {
    setRelation(e.target.value);
  };

  const goBackToDashboard = async (familyMember: any) => {
    //  setShow(false)
    if (relation.length != 0) {
      if (primaryUser?.medexUID !== familyMember?.medexUID) {
        const memberExist = await iamService.getFamilyTags(primaryUser?.medexUID);
        if (memberExist.data.familyTag === null) {
          const familyTag = [];
          const addFamilyMember = {
            medexUID: familyMember?.medexUID,
            appUserDisplayId: familyMember?.appUserDisplayId,
            fullName:
              (familyMember?.appUserInfo?.title === undefined
                ? " "
                : familyMember?.appUserInfo?.title) +
              " " +
              (familyMember?.appUserInfo?.firstName === undefined
                ? " "
                : familyMember?.appUserInfo?.firstName) +
              " " +
              (familyMember?.appUserInfo?.middleName === undefined
                ? " "
                : familyMember?.appUserInfo?.middleName) +
              " " +
              (familyMember?.appUserInfo?.lastName === undefined
                ? " "
                : familyMember?.appUserInfo?.lastName),
            relation: relation,
          };
          familyTag.push(addFamilyMember);
          let familySchema = {
            medexUID: primaryUser?.medexUID,
            appUserDisplayId: primaryUser?.uhId,
            fullName: primaryUser?.fullName,
            family: familyTag,
          };
          const objfamily = await iamService
            .postFamilyTags({ ...familySchema })
            .then(() => displayuserDetails());
          // console.log("family tagging", objfamily);
          // setAlertMessage("You Added Family Member Successfully"),
          // setAlertMessageStatus(true);
        } else {
          console.log(memberExist.data, "memberExist.family");
          const familyTag = [...memberExist.data.familyTag.family];

          // console.log("familyTag", familyTag);

          const addFamilyMember = {
            medexUID: familyMember?.medexUID,
            appUserDisplayId: familyMember?.appUserDisplayId,
            fullName:
              (familyMember?.appUserInfo?.title === undefined
                ? " "
                : familyMember?.appUserInfo?.title) +
              " " +
              (familyMember?.appUserInfo?.firstName === undefined
                ? " "
                : familyMember?.appUserInfo?.firstName) +
              " " +
              (familyMember?.appUserInfo?.middleName === undefined
                ? " "
                : familyMember?.appUserInfo?.middleName) +
              " " +
              (familyMember?.appUserInfo?.lastName === undefined
                ? " "
                : familyMember?.appUserInfo?.lastName),
            relation: relation,
          };

          let objectExistsInArray = false;

          for (const obj of familyTag) {
            if (
              JSON.stringify(obj?.fullName) ===
              JSON.stringify(addFamilyMember?.fullName)
            ) {
              objectExistsInArray = true;
              break;
            }
          }

          if (objectExistsInArray) {
            setAlertMessage("Family Member Already Exist"),
              setAlertMessageStatus(true);
          } else {
            familyTag.push(addFamilyMember);
            let familySchema = {
              medexUID: primaryUser?.medexUID,
              appUserDisplayId: primaryUser?.uhId,
              fullName: primaryUser?.fullName,
              family: familyTag,
            };

            const objfamily = await iamService
              .postFamilyTags({ ...familySchema })
              .then(() => displayuserDetails());
            // console.log("family tagging", objfamily);
            // setAlertMessage("You Added Family Member Successfully"),
            // setAlertMessageStatus(true);
          }
        }
      } else {
        setAlertMessage("You cannot tag yourself");
        setAlertMessageStatus(true);
      }
      setRelation("")
    } else {
      setAlertMessage("Please select relation");
      setAlertMessageStatus(true)
      return
    }
  };

  // console.log(router,'router')

  const keyPressHandler = (e) => {
    e.preventDefault();

    // if(event.key === 'Enter'){

    // }
    // alert(e);
  };
  const dateFunc = (dob: any) => {
    let date = dob;
    var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
    let unixdata = new Date(dateString).setMinutes(new Date(dateString).getMinutes() + 330);
    let displayDate = new Date(unixdata).toLocaleDateString()
    return displayDate;
  }


  console.log(sortingData, "sortingData")

  return (
    <div>
      <Transition.Root
        show={show}
        as={Fragment}
        afterLeave={() => setQuery("")}
        appear
      >
        <Dialog as="div" className="relative z-10" onClose={() => close()}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-25 transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto p-4 sm:p-6 md:p-20">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="mx-auto max-w-3xl transform divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 transition-all">
                <Combobox>
                  {({ activeOption }) => (
                    <>
                      <div className="relative">
                        <SearchIcon
                          className="pointer-events-none absolute top-3.5 left-4 h-5 w-5 text-gray-400"
                          aria-hidden="true"
                        />
                        <Combobox.Input
                          className="h-12 w-full border-0 bg-transparent pl-11 pr-4 text-gray-800 placeholder-gray-400 focus:ring-0 sm:text-sm"
                          placeholder="Enter Mobile Number or UHID of the Customer"
                          onChange={(event) => searchingHandler(event)}
                        />
                      </div>
                      {
                        (query !== "" || usersData.length > 0) && (
                          oneHubUserPreferences?.preferenceInfo.home.config.isSearchEnable ?
                            <Combobox.Options
                              as="div"
                              static
                              hold
                              className="flex divide-x divide-gray-100 justify-center"
                            >
                              <div className="">
                                <div
                                  className={classNames(
                                    "max-h-65 min-w-0 w-80 ml-2 flex-auto scroll-py-4 overflow-y-auto overscroll-none pr-4 py-4 -ml-10",
                                    activeOption && "sm:h-96"
                                  )}
                                >
                                  {/* {query === '' && (
                            <h2 className="mt-2 mb-4 text-xs font-semibold text-gray-500">Recent searches</h2>
                          )} */}
                                  <div className="mx-2 ml-8 text-sm text-gray-700 ">
                                    {(query === "" ? [] : usersData)?.map(
                                      (person) => (
                                        <Combobox.Option
                                          as="div"
                                          key={person.uhid}
                                          onKeyPress={(e) => keyPressHandler(e)}
                                          value={person}
                                          className={({ active }) =>
                                            classNames(
                                              "flex cursor-default select-none items-center rounded-md p-2",
                                              active &&
                                              "bg-secondary-200 hover:text-base hover:text-black text-secondary-700"
                                            )
                                          }
                                        >
                                          {({ active }) => (
                                            <>
                                              <img
                                                src={
                                                  person?.dp
                                                    ? person?.dp
                                                    : "../images/df.png"
                                                }
                                                width="20px"
                                                height="20px"
                                                alt="22"
                                                className="h-6 w-6 flex-none rounded-full"
                                              />
                                              <span className="ml-3 flex-auto break-all">
                                                {person?.title === "Baby"
                                                  ? person?.fullName ===
                                                    "undefined undefined" ||
                                                    person?.firstName === ""
                                                    ? person?.title +
                                                    " Of " +
                                                    person?.babyOf
                                                    : person?.fullName
                                                      ? person?.title === undefined
                                                        ? person?.fullName
                                                        : person?.title +
                                                        " " +
                                                        person?.fullName
                                                      : person?.middleName ===
                                                        undefined
                                                        ? person?.title === undefined
                                                          ? person?.firstName +
                                                          " " +
                                                          person?.lastName
                                                          : person?.title +
                                                          " " +
                                                          person?.firstName +
                                                          " " +
                                                          person?.lastName
                                                        : person?.title === undefined
                                                          ? person?.firstName +
                                                          " " +
                                                          person?.middleName +
                                                          " " +
                                                          person?.lastName
                                                          : person?.title +
                                                          " " +
                                                          person?.firstName +
                                                          " " +
                                                          person?.middleName +
                                                          " " +
                                                          person?.lastName
                                                  : person?.fullName
                                                    ? person?.title === undefined
                                                      ? person?.fullName
                                                      : person?.title +
                                                      " " +
                                                      person?.fullName
                                                    : person?.middleName === undefined
                                                      ? person?.title === undefined
                                                        ? person?.firstName +
                                                        " " +
                                                        person?.lastName
                                                        : person?.title +
                                                        " " +
                                                        person?.firstName +
                                                        " " +
                                                        person?.lastName
                                                      : person?.title === undefined
                                                        ? person?.firstName +
                                                        " " +
                                                        person?.middleName +
                                                        " " +
                                                        person?.lastName
                                                        : person?.title +
                                                        " " +
                                                        person?.firstName +
                                                        " " +
                                                        person?.middleName +
                                                        " " +
                                                        person?.lastName}
                                              </span>
                                              {active && (
                                                <ChevronRightIcon
                                                  className="ml-3 h-5 w-5 flex-none text-gray-400"
                                                  aria-hidden="true"
                                                />
                                              )}
                                            </>
                                          )}
                                        </Combobox.Option>
                                      )
                                    )}
                                  </div>
                                </div>

                                {usersData?.length > 0 && searchByUHID === false ? (
                                  <>
                                    {familyTag ? (
                                      ""
                                    ) : (
                                      <div className="min-w-10 px-14 mb-5">
                                        {/* <div>
                              <div
                                className="flex items-center justify-center "
                                style={{ minHeight: "55px" }}
                              ></div>
                            </div> */}
                            {oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isRegisterNewPatientEnable ?
                                        <button
                                          type="button"
                                          onClick={addnewpatient}
                                          className="mt-6 inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
                                              fillRule="evenodd"
                                              d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                              clipRule="evenodd"
                                            ></path>
                                          </svg>
                                          Register New Customer
                                        </button>
                                        :null}
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  ""
                                )}

                                {dataFound === false &&
                                  usersData.length == 0 &&
                                  searchedValue.length == 10 ? (
                                  <div>
                                    <div className="bg-white px-2 rounded-lg mb-5 ">
                                      <div className="text-center">
                                        No Details Found With Given Search Criteria
                                        <div className="mt-6">
                                          {familyTag ? (
                                            <select
                                              required
                                              defaultValue=""
                                              onChange={setRelationshipValue}
                                              className="max-w-sm mb-5 focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                            >

                                              <option disabled hidden value="">Relation</option>
                                              {relationship
                                                ?.sort()
                                                ?.map(
                                                  (relation: any, index: any) => (
                                                    <option
                                                      key={index}
                                                      value={relation}
                                                    >
                                                      {relation}
                                                    </option>
                                                  )
                                                )}
                                            </select>
                                          ) : null}
                                          {familyTag ? (
                            oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isRegisterNewPatientEnable ?

                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                router.push({
                                                  pathname:
                                                    "/Registrations/registrationDashboard",
                                                  query: {
                                                    userPhoneNumber: phnNumber,
                                                    relation: relation,
                                                    medexUID: primaryUser.medexUID,
                                                  },
                                                });
                                                addnewpatientRelation;
                                              }}
                                              className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
                                                  fillRule="evenodd"
                                                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                                  clipRule="evenodd"
                                                ></path>
                                              </svg>
                                              Register New Customer
                                            </button>
                                            :null
                                          ) : (
                            oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isRegisterNewPatientEnable ?
                              
                                            <button
                                              type="button"
                                              onClick={addnewpatient}
                                              className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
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
                                                  fillRule="evenodd"
                                                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                                  clipRule="evenodd"
                                                ></path>
                                              </svg>
                                              Register New Customer
                                            </button>
                                            :null
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  ""
                                )}
                              </div>

                              {activeOption && (
                                <div className="hidden text-secondary-700  hover:text-black h-full w-1/2 flex-none flex-col divide-y divide-gray-100 overflow-y-auto sm:flex">
                                  <div className="flex-none p-6 text-center">
                                    <img
                                      src={
                                        activeOption?.dp
                                          ? activeOption?.dp
                                          : "../images/df.png"
                                      }
                                      width="40px"
                                      height="40px"
                                      alt=""
                                      className="mx-auto h-16 w-16 rounded-full"
                                    />{" "}
                                    <applet></applet>
                                    <h2 className="mt-3 font-semibold text-gray-900">
                                      {activeOption?.title === "Baby"
                                        ? activeOption?.fullName ===
                                          "undefined undefined" ||
                                          activeOption?.firstName === ""
                                          ? activeOption?.title +
                                          " Of " +
                                          activeOption?.babyOf
                                          : activeOption?.fullName
                                            ? activeOption?.title === undefined
                                              ? activeOption?.fullName
                                              : activeOption?.title +
                                              " " +
                                              activeOption?.fullName
                                            : activeOption?.middleName === undefined
                                              ? activeOption?.title === undefined
                                                ? activeOption?.firstName +
                                                " " +
                                                activeOption?.lastName
                                                : activeOption?.title +
                                                " " +
                                                activeOption?.firstName +
                                                " " +
                                                activeOption?.lastName
                                              : activeOption?.title === undefined
                                                ? activeOption?.firstName +
                                                " " +
                                                activeOption?.middleName +
                                                " " +
                                                activeOption?.lastName
                                                : activeOption?.title +
                                                " " +
                                                activeOption?.firstName +
                                                " " +
                                                activeOption?.middleName +
                                                " " +
                                                activeOption?.lastName
                                        : activeOption?.fullName
                                          ? activeOption?.title === undefined
                                            ? activeOption?.fullName
                                            : activeOption?.title +
                                            " " +
                                            activeOption?.fullName
                                          : activeOption?.middleName
                                            ? activeOption?.title === undefined
                                              ? activeOption?.firstName +
                                              " " +
                                              activeOption?.lastName
                                              : activeOption?.title +
                                              " " +
                                              activeOption?.firstName +
                                              " " +
                                              activeOption?.lastName
                                            : activeOption?.title === undefined
                                              ? activeOption?.firstName +
                                              " " +
                                              activeOption?.middleName +
                                              " " +
                                              activeOption?.lastName
                                              : activeOption?.title +
                                              " " +
                                              activeOption?.firstName +
                                              " " +
                                              activeOption?.middleName +
                                              " " +
                                              activeOption?.lastName}
                                    </h2>
                                    <p className="text-sm leading-6 text-gray-500">
                                      {activeOption.role}
                                    </p>
                                  </div>
                                  <div className="flex flex-auto flex-col justify-between p-6">
                                    <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-gray-700 lg:mb-20">
                                      <dt className="col-end-1 font-semibold text-gray-900">
                                        D.O.B
                                      </dt>
                                      <dd className="truncate">
                                        {dateFunc(moment(activeOption?.dob).unix())}
                                        {/* {dateNew(moment(activeOption?.dob).unix())} */}
                                      </dd>
                                      <dt className="col-end-1 font-semibold text-gray-900">
                                        Phone
                                      </dt>
                                      <dd>{activeOption?.mobileNumber}</dd>
                                      <dt className="col-end-1 font-semibold text-gray-900">
                                        Email
                                      </dt>
                                      <dd className="truncate">
                                        <a
                                          href={`mailto:${activeOption.appUserInfo?.email}`}
                                          className="text-primary-600 underline"
                                        >
                                          {activeOption?.email}
                                        </a>
                                      </dd>
                                      <dt className="col-end-1 font-semibold text-gray-900">
                                        UHID
                                      </dt>
                                      <dd>{activeOption?.uhid}</dd>
                                      {familyTag ? (
                                        <>
                                          <dt className="col-end-1 font-semibold text-gray-900">
                                            Relation
                                          </dt>
                                          <dd>
                                            <select
                                              required
                                              // defaultValue=""
                                              // id="incomeGroup"
                                              // name="incomeGroup"
                                              // autoComplete="incomeGroup"

                                              //  value={relation}
                                              onChange={setValueForRelation}
                                              className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                                            >
                                              <option >SELECT</option>
                                              {relationship
                                                ?.sort()
                                                ?.map(
                                                  (relation: any, index: any) => (
                                                    <option
                                                      key={index}
                                                      value={relation}
                                                    >
                                                      {relation}
                                                    </option>
                                                  )
                                                )}
                                            </select>
                                          </dd>
                                        </>
                                      ) : null}{" "}
                                    </dl>
                                    {!familyTag ? (
                                      <button
                                        type="button"
                                        className="w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                                        onClick={(e) => {
                                          setPatientJSONData(activeOption?.uhid);
                                          setShow(false);
                                          setUsersData([]);
                                        }}
                                      >
                                        View Profile
                                      </button>
                                    ) : null}
                                    {familyTag ? (
                                      oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isTagFamilyMemberEnable ?
                                      <button
                                        type="button"
                                        className="mt-2 w-full rounded-md border border-transparent bg-primary-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
                                        onClick={(e) => { setPatientJSONData(activeOption?.uhid) }
                                        }
                                      >
                                        Tag Family
                                      </button>
                                      :null
                                    ) : null}
                                  </div>
                                </div>
                              )}
                            </Combobox.Options>
                            : <div>not autorized</div>

                        )}

                      {/* {query !== '' && filteredPeople.length === 0 && (
                      <div className="py-14 px-6 text-center text-sm sm:px-14">
                        <UsersIcon className="mx-auto h-6 w-6 text-gray-400" aria-hidden="true" />
                        <p className="mt-4 font-semibold text-gray-900">No people found</p>
                        <p className="mt-2 text-gray-500">
                          We couldn’t find anything with that term. Please try again.
                        </p>
                      </div>
                    )} */}
                    </>
                  )}
                </Combobox>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
      <Transition.Root show={noUserDialog} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={setNoUserDialog}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
          </Transition.Child>

          <div className="fixed z-10 inset-0 overflow-y-auto">
            <div className="flex items-end sm:items-center justify-center min-h-full p-4 text-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:max-w-sm sm:w-full-96 sm:p-6">
                  <div>
                    <div className="mt-3 text-center ">
                      <Dialog.Title
                        as="h3"
                        className="text-lg leading-6 font-medium text-gray-900"
                      >
                        Patient Details Not Found
                      </Dialog.Title>
                      <div className="mt-2">
                        <p className="text-sm text-gray-500">
                          Patient is not registered in AHLL
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 sm:mt-6">
                  {oneHubUserPreferences?.preferenceInfo.customerDashboard.config.isRegisterNewPatientEnable ?
                    
                    <button
                      type="button"
                      className="inline-flex justify-center w-80 rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:text-sm"
                      onClick={() => {
                        setNoUserDialog(false);
                        localStorage.setItem("UserUhid", selectedUhid);
                        router.push({
                          pathname: "/Registrations/registrationDashboard",
                          query: { userPhoneNumber: phnNumber },
                        });
                      }}
                    >
                      Register New Customer
                    </button>

                    :null}
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
    </div>
  );
};
export default SearchCommandPalette;
