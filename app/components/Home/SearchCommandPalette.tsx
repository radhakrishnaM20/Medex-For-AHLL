/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react/no-unknown-property */
//@ts-nocheck

import { Fragment, useEffect, useState, useCallback } from "react";
import { Router, useRouter } from "next/router";
import { Combobox, Dialog, Transition } from "@headlessui/react";
import { SearchIcon, UserCircleIcon } from "@heroicons/react/solid";
import { ChevronRightIcon } from "@heroicons/react/solid";
import usersService from "../../services/users.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import AlertMesseages from "../Billing/AlertMesseages";
import moment from "moment";
import { dateNewr, dateNewc, dateNew } from "../Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import utilService from "../Utility/util_service";
import { ordersSchema } from "../../schemaFiles/orders";
import sponsorsService from "../../services/sponsors.service";
import GoBackPopUp from "../GoBackUp";
import {
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import appointmentScheduler from "../../services/appointmentScaduler.service";
import DailogBox from "../Billing/DailogBox";
import { Avatar, Button, Divider, Input, List, Modal, Spin } from "antd";
import _ from "lodash";
import {
  ArrowRightIcon,
  PlusIcon,
  UserAddIcon,
  UserIcon,
} from "@heroicons/react/outline";
import dayjs from "dayjs";
import EmptyIcon from "../../public/images/no_data.svg";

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
  phoneNumber,
  noUserFound,
  setNoUserFound,
  registrationType,
  capAppointmentData,
  convertToOrder,
  capID,
  bookAppointmentId,
  bookAppointmentData,
}: any) => {
  let capPhoneNumber = localStorage.getItem("userPhoneNumber");
  const [searchInput, setSearchInput] = useState<string>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [activeCustomer, setActiveCustomer] = useState<any>({});
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(true);
  const [sortingData, setSortingData] = useState();
  const [usersData, setUsersData] = useState(null);
  const [DpPhoto, SetDpPhoto] = useState();
  const [SearchMno, setSearchMno] = useState("");
  const [dataFound, setDataFound] = useState(false);
  const [userDataOnClick, setUserDataOnClick] = useState<any>({});
  const [userDataOnClickState, setUserDataOnClickState] = useState(false);
  const [searchedValue, setSearchedValue] = useState(capPhoneNumber);
  const [noUserDialog, setNoUserDialog] = useState(false);
  const [selectedUhid, setSelectedUhid] = useState("");
  const [phnNumber, setPhnNumber] = useState();
  const [relationship, setRelationship] = useState([]);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [familyMemberData, setFamilyMemberdata] = useState("");
  const [relation, setRelation] = useState("");
  const [titleDataValue, setTitleDatavalue] = useState("");
  const [confirmationForOverrides, setConfirmationForOverrides] =
    useState(false);
  const [newRegistrationBtn, setNewRegistrationBtn] = useState(false);
  // const [userUhid, setUserUhid] = useState(localStorage.getItem('userUhid') || '');
  // const [capPhoneNumber, setCapPhoneNumber] = useState(localStorage.getItem('userPhoneNumber') || '');
  const [searchByUHID, setSearchByUHID] = useState(false);
  const [capRegUhid, setCapRegUhid] = useState();
  const [showLoader, setShowLoader] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);
  const [activeOptionState, setActiveOptionState] = useState();

  const [getBookAppointmentUserData, setBookAppointmentUserData] =
    useState<any>();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const getAhllAppScopes = async () => {
    if (getScopes?.length > 0) {
      let userPreferences = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(userPreferences);
    }
  };
  const OrderSchema = ordersSchema;

  const router = useRouter();

  const userUhid = localStorage.getItem("userUhid");

  // console.log(capPhoneNumber, userDataOnClick, userUhid, "capPhoneNumber");

  let regex1 = /^[a-zA-Z0-9.]*$/;

  useEffect(() => {
    localStorage.removeItem("userPhoneNumber");
  }, [searchedValue]);

  const searchingHandler = async () => {
    // debugger;
    let phoneNumber = searchedValue;
    clearLocalStorage();
    setUserDataOnClick(() => {});
    setUsersData(() => []);
    //localStorage.setItem("userPhoneNumber", event?.target?.value);
    //localStorage.setItem("userUhid", event?.target?.value);
    // Do we really need following...??? refactor later
    setQuery(searchedValue);
    setSearchMno(searchedValue);
    setPhnNumber(searchedValue);
    if ((phoneNumber?.length >= 10 && !isNaN(phoneNumber)) || (phoneNumber?.includes("+"))) {
      const users = await usersService.searchUserByPhoneNumber(phoneNumber?.includes("+") ? encodeURIComponent(phoneNumber) : phoneNumber, loggedInUser?.decodedTokenInfo?.facility?.facilityId);
      users.sort(function (a, b) {
        if (a.firstName < b.firstName) {
          return -1;
        }
        if (a.firstName > b.firstName) {
          return 1;
        }
        return 0;
      });

      setUsersData(() => users);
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
    } else if (searchedValue.length > 9 || regex1.test(searchedValue)) {
      const users = await usersService.searchUserByUhid(
        searchedValue,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      setUsersData(() => users);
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
    var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
    let isValid = regex.test(
      searchedValue ? searchedValue : null
    );
    if (isValid === true) {
      setNewRegistrationBtn(false);
    } else {
      getValidUHIDNumber();
    }

    if (searchedValue?.length < 10) {
      setUsersData([]);
      setAlertMessage("Please enter minimum 10 digits");
      setAlertMessageStatus(true);
      return;
    }
    setShowLoader(false);
  };

  const searchingPhoneNumberByCap = async (capPhoneNumber) => {
    let phoneNumber = capPhoneNumber;
    setQuery(capPhoneNumber);
    setSearchMno(capPhoneNumber);
    setPhnNumber(capPhoneNumber);
    setSearchedValue(capPhoneNumber);
    //clearLocalStorage();

    if (phoneNumber?.length === 10 && !isNaN(phoneNumber)) {
      const users = await usersService.searchUserByPhoneNumber(phoneNumber);
      users.sort(function (a, b) {
        if (a.firstName < b.firstName) {
          return -1;
        }
        if (a.firstName > b.firstName) {
          return 1;
        }
        return 0;
      });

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
    } else if (regex1.test(phoneNumber)) {
      setUsersData(() => []);
      const users = await usersService.searchUserByUhid(
        phoneNumber,
        loggedInUser?.decodedTokenInfo?.facility?.facilityId
      );
      // const prismUhid = await iamService.GetPrismID(event.target.value);
      // setPhnNumber(users?.[0]?.mobileNumber);
      setUsersData(() => users);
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
    let isValid = regex.test(phoneNumber ? phoneNumber : null);
    if (isValid === true) {
      setNewRegistrationBtn(false);
    } else {
      getValidUHIDNumber();
    }
  };

  const keyPressHandler = (event) => {
    if (event.key == "Enter" || event.which == 13) {
      // alert(event.key + "this " + event.which);
      event.preventDefault();
    }
  };

  const setValueForRelation = (e: any) => {
    setRelation(e.target.value);
  };
  // console.log(capAppointmentData,"capAppointmentDatacapAppointmentDatacapAppointmentData")
  const createCapAppointment = async (activeOption: any) => {
    const medexUser = await usersService.getUserByUHID(activeOption?.uhid);
    if (medexUser) {
      // // let objCustomerInfo={
      // //   title:activeOption?.title,
      // //   firstName:activeOption?.firstName,
      // //   middleName:activeOption?.middleName,lastName:activeOption?.lastName,
      // //   age:activeOption?.age,gender:activeOption?.gender,dobInEpoch:activeOption?.dobInEpoch,
      // //   phone:activeOption?.mobileNumber,uhid:activeOption?.uhid,address:activeOption?.address,
      // //   city:activeOption?.city,email:activeOption?.email,state:activeOption?.state,
      // //   fullName:activeOption?.fullName,dp:activeOption?.dp,babyOf:activeOption?.babyOf
      // // }

      // setCapAppointmentData({...capAppointmentData,customerInfo:objCustomerInfo })
      // // capAppointmentData.customerInfo.title=activeOption?.title;

      convertToOrder(capAppointmentData, activeOption);
      setCapRegUhid(activeOption?.uhid);
      setShow(false);
      setUsersData(() => []);
    } else {
      setCapRegUhid(activeOption?.uhid);
      setNoUserFound(true);
      setShow(false);
      setUsersData(() => []);
      clearLocalStorage();
    }
  };

  const createBookAnAppointment = async (activeOption: any) => {
    const medexUser = await usersService.getUserByUHID(activeOption?.uhid);
    if (medexUser) {
      // console.log(activeOption, medexUser, "createBookAnAppointment");
      let customerInfo = {
        appUserDisplayId: medexUser?.appUserDisplayId,
        title: medexUser?.appUserInfo?.title,
        babyOf: medexUser?.appUserInfo?.babyOf,
        firstName: medexUser?.appUserInfo?.firstName,
        firstName: medexUser?.appUserInfo?.firstName,
        middleName: medexUser?.appUserInfo?.middleName,
        lastName: medexUser?.appUserInfo?.lastName,
        age: medexUser?.appUserInfo?.age,
        gender: medexUser?.appUserInfo?.gender,
        dobInEpoch: medexUser?.appUserInfo?.dobInEpoch,
        phone: medexUser?.appUserInfo?.mobileNumber,
        email: medexUser?.appUserInfo?.email,
        uhid: medexUser?.appUserDisplayId,
        temporaryAddress: medexUser?.appUserInfo?.temporaryAddress,
        permanentAddress: medexUser?.appUserInfo?.permanentAddress,
        fullName: medexUser?.appUserInfo?.fullName,
      };
      // console.log(customerInfo, "customerInfocustomerInfocustomerInfo")
      let BookAppointment =
        await appointmentScheduler.updateCustomerDataByBookAppointmentId(
          capID,
          customerInfo
        );
      setTitleDatavalue(
        "your registered user data is updated to booked appointment"
      );
      setConfirmationForOverrides(() => true);
      setShow(() => false);
      clearLocalStorage();
    } else {
      clearLocalStorage();
      setShow(() => false);
    }
  };
  const setPatientJSONData = async (uhid: any) => {
    const medexUser = await usersService.getUserByUHID(uhid);
    if (!familyTag) {
      if (medexUser) {
        setShow(false);
        router.push(`/customer/${medexUser.medexUID}`);
      } else {
        setSelectedUhid(uhid);
        setNoUserDialog(true);
      }
    } else {
      setFamilyMemberdata(() => medexUser);
      goBackToDashboard(() => medexUser);
      if (familyTag) {
        setShow(false);
        router.push(`/customer/${primaryUser?.medexUID}`);
      }
    }
  };

  const clearLocalStorage = useCallback(() => {
    localStorage.removeItem("userPhoneNumber");
    localStorage.removeItem("userUhid");
  }, []);

  const close = () => {
    setSearchedValue("");
    setUsersData(() => []);
    setShowLoader(false);
    setShow(false);
    clearLocalStorage();
  };

  const closeUserDetailBox = () => {
    setNoUserFound(false);
    setQuery(() => "");
  };

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);
  const exchangeToken = localStorage.getItem("exchangeToken");

  useEffect(() => {
    setTimeout(() => {
      relationMapping();
    },1000);
    setUserDataOnClick(() => { });
  }, []);
  useEffect(() => {
    if (exchangeToken) {
      getAhllAppScopes();
    }
    if (userUhid || capPhoneNumber) {
      searchingPhoneNumberByCap(userUhid || capPhoneNumber);
      return;
    }
    setUserDataOnClick(() => {});
  }, [exchangeToken, getScopes?.length, userUhid, capPhoneNumber]);

  const onKeyDownHandler = (event) => {
    if (showLoader === false) {
      capPhoneNumber = searchedValue;
      if (
        ["Enter", "Tab"].includes(event.key) ||
        [13, 9].includes(event.keyCode)
      ) {
        if (event.keyCode === 13) {
          setShowLoader(true);
          const timeout = setTimeout(() => {
            searchingHandler();
          }, 400);
          return () => clearTimeout(timeout);
        }
        event.preventDefault();
      } else if (
        event.key === "Escape" ||
        event.keyCode === 27
      ) {
        usersData?.length && setUsersData([]);
      }
    }
  };

  const dataSearchHandler = (event) => {
    if (searchedValue) {
      capPhoneNumber = searchedValue;
      setUserDataOnClick(() => {});
      setShowLoader(true);
      const timeout = setTimeout(() => {
        searchingHandler();
      }, 400);
      event.preventDefault();
      return () => clearTimeout(timeout);
    }
  };

  const relationMapping = async () => {
    const getScopes = await iamService.getPreferenceByPreferenceType(
      PREFERENCE_TYPES.RELATIONS
    );
    // const salutationsPreference = getScopes?.preferenceInfo.salutations;
    setRelationship(getScopes?.preferenceInfo?.relations);
  };

  const getValidMobileNumber = () => {};
  const getValidUHIDNumber = () => {
    var regex = /^[a-zA-Z0-9.]*$/;
    let isValid = regex.test(phnNumber ? phnNumber : null);
    if (isValid === true) {
      setNewRegistrationBtn(true);
      //setTitleDatavalue(`No Data Found Against ${phnNumber}`)
      //setOpen(true)
    }
  };

  const addnewpatient = async (e: any) => {
    setShow(false);
    setUsersData(() => []);
    var regex = /^\+?[0-9()\-]+(?: [0-9()\-]+)*$/;
    let isValid = regex.test(phnNumber ? phnNumber : capPhoneNumber);
    if (isValid === true) {
      if (registrationType === "newBookAppointment") {
        router.push({
          pathname: "/registrations/user",
          query: {
            userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
            registrationType: registrationType,
            capID: capID,
          },
        });
      } else {
        router.push({
          pathname: "/registrations/user",
          query: {
            userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
            registrationType: registrationType,
            capID: capID,
          },
        });
      }
    } else {
      getValidUHIDNumber();
    }
  };

  const bookAppointments = async (e: any) => {
    setShow(false);
    setUsersData(() => []);
    var regex = /^[0-9]*$/;
    let isValid = regex.test(phnNumber ? phnNumber : capPhoneNumber);
    if (isValid === true) {
      router.push({
        pathname: "/registrations/bookAppointments",
        query: {
          userPhoneNumber: phnNumber ? phnNumber : capPhoneNumber,
          registrationType: "newBookAppointment",
        },
      });
    } else {
      getValidUHIDNumber();
    }
  };

  const bookAppointmentsForExistingUser = async (uhid: any) => {
    const medexUser = await usersService.getUserByUHID(uhid);
    // console.log("medexUsermedexUsermedexUser", medexUser)

    if (medexUser) {
      router.push({
        pathname: "/Registrations/bookAppointments",
        query: {
          uhid: uhid,
          registrationType: "newBookAppointment",
        },
      });
      // router.push(`/customer/${medexUser.medexUID}`);
      setShow(false);
    } else {
      getValidUHIDNumber();
      setShow(false);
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
        const memberExist = await iamService.getFamilyTags(
          primaryUser?.medexUID
        );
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
          // setAlertMessage("You Added Family Member Successfully"),
          // setAlertMessageStatus(true);
        } else {
          const familyTag = [...memberExist.data.familyTag.family];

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
          }
        }
      } else {
        setAlertMessage("You cannot tag yourself");
        setAlertMessageStatus(true);
      }
      setRelation("");
    } else {
      setAlertMessage("Please select relation");
      setAlertMessageStatus(true);
      return;
    }
  };

  function convertToDDMMYYYY(dob: any) {
    const parsedDate = moment(dob, [
      "MMM D, YYYY h:mm A",
      "ddd MMM DD HH:mm:ss z YYYY",
    ]);

    if (parsedDate.isValid()) {
      return parsedDate.format("DD/MM/YYYY");
    } else {
      return dob;
    }
  }

  const UserClickHandler = (activeOption) => {
    setUserDataOnClickState(true);
    setUserDataOnClick(activeOption);
  };

  async function handleSearch() {
    try {
      if (searchInput.length > 8) {
        setLoading(true);
        if (searchInput.length === 9) {
          const users = await usersService.searchUserByUhid(
            searchInput,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
          );
          setUsersData(users);
        } else if (searchInput.length === 10) {
          let users: any = await usersService.searchUserByPhoneNumber(
            searchInput,
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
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
          setUsersData(() => users);
        }
        _.delay(() => setLoading(false), 500);
      }
    } catch (error: any) {
      console.error(error);
      return error;
    }
  }

  useEffect(() => {
    setUsersData(null);
    setNoUserDialog(false);
    setSearchInput(null);
  }, [show]);

  function convertEpochToFormattedDate(epoch: any) {
    return dayjs.unix(epoch).format("DD/MM/YYYY"); // 'A' is for AM/PM
  }

  function renderFooter() {
    return (
      <>
        {usersData && !noUserDialog && (
          <div className="flex items-center justify-end gap-2">
            <Button className="bg-[#FBBF24] font-semibold text-white border-[#FBBF24]">
              Book New Appointment
            </Button>
            <Button className="bg-[#0A91B1] font-semibold text-white border-[#0A91B1]">
              Register New Customer
            </Button>
          </div>
        )}
      </>
    );
  }

  return (
    <Modal
      title="Search for Customer"
      open={show}
      onCancel={() => setShow(false)}
      onClose={() => setShow(false)}
      className="p-0 w-3/5"
      footer={renderFooter}
    >
      <Divider className="w-full mt-0 mb-4" />
      <Input
        allowClear
        suffix={<SearchIcon width={18} height={18} />}
        value={searchInput}
        onChange={(e: any) => setSearchInput(e.target.value)}
        onPressEnter={() => handleSearch()}
        className="rounded-md border-gray-200 w-full h-8 text-sm"
        placeholder="Search for Customer by UHID or Mobile Number"
        maxLength={10}
      />
      {noUserDialog ? (
        <div className="flex flex-col justify-center items-center gap-2">
          <EmptyIcon />
          <div className="flex text-base flex-col">
            <span className="text-gray-900 font-semibold">Patient Details Not Found</span>
            <span className="text-sm text-gray-600">Patient is not registered in AHLL</span>
          </div>
          <Button className="bg-[#0A91B1] text-white border-[#0A91B1]">
            Register New Customer
          </Button>
        </div>
      ) : (
        <>
          {loading ? (
            <Spin className="flex justify-center items-center mt-4" />
          ) : (
            <>
              {usersData ? (
                usersData.length > 0 ? (
                  <div className="grid grid-cols-1 gap-4 mt-4">
                    <div className="flex flex-col gap-2">
                      <List
                        id="customersList"
                        bordered
                        style={{ height: 300, overflow: "auto" }}
                        header={
                          <div className="text-base font-semibold">
                            Customers
                          </div>
                        }
                        footer=""
                        itemLayout="horizontal"
                        dataSource={usersData}
                        renderItem={(userInfo: any) => (
                          <List.Item
                            actions={[
                              <a
                                className="text-blue-400"
                                onClick={() =>
                                  setPatientJSONData(userInfo.uhid)
                                }
                                key="list-loadmore-edit"
                              >
                                View Profile
                              </a>,
                              <a
                                className="text-green-400"
                                key="list-loadmore-more"
                              >
                                Book Appointment
                              </a>,
                            ]}
                            onClick={() => setActiveCustomer(userInfo)}
                          >
                            <List.Item.Meta
                              avatar={
                                userInfo.dp && userInfo.dp.length > 0 ? (
                                  <Avatar
                                    size={48}
                                    className="bg-white"
                                    src={userInfo.dp}
                                  />
                                ) : (
                                  <Avatar
                                    size={48}
                                    className="bg-white"
                                    icon={
                                      <UserCircleIcon
                                        width={48}
                                        height={48}
                                        color="#111827"
                                      />
                                    }
                                  />
                                )
                              }
                              title={
                                <div className="text-base">
                                  {userInfo.fullName
                                    ? userInfo.fullName
                                    : userInfo.firstName +
                                      " " +
                                      userInfo.lastName}
                                </div>
                              }
                              description={`${userInfo.uhid} | ${
                                userInfo.gender
                              } | ${userInfo.email ? userInfo.email : "--"} | ${
                                userInfo.ahllDobInEpoch
                                  ? convertEpochToFormattedDate(
                                      userInfo.ahllDobInEpoch
                                    )
                                  : "--"
                              }`}
                            />
                          </List.Item>
                        )}
                      ></List>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-center items-center">
                    <EmptyIcon />
                    <span>No Users Found</span>
                  </div>
                )
              ) : (
                <></>
              )}
            </>
          )}
        </>
      )}
    </Modal>
  );
};
export default SearchCommandPalette;
