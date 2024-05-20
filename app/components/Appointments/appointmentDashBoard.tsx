import React, { useEffect, useRef, useState } from "react";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { BookStatus, CapStatus } from "../../models/Lead";
import ordersService from "../../services/orders.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import Pagination from "../Billing/Pagination";
import Fuse from "fuse.js";
import { bookOrdersSchema, ordersSchema } from "../../schemaFiles/orders";
import iamService from "../../services/iam.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import BookAppointmentPopup from "./BookAppointmentPopup";
import { SearchCommandPalette } from "../Home/SearchCommandPalette";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import AlertMesseages from "../Billing/AlertMesseages";
import skuservice from "../../services/sku.service";

import {
  DiscountType,
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
  ahllServiceTypes,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import bookAppointments from "../../pages/Registrations/bookAppointments";
import bookappointment from "../../services/bookappointment.service";
import { Sku_Type } from "../../models/MedexSku";
import exp from "constants";

const { RangePicker } = DatePicker;

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
class Constants {
  static FIRSTPAGE = "firstPage";
  static NEXTPAGE = "nextPage";
  static PREVIOUSPAGE = "previousPage";
  static LASTPAGE = "lastPage";
  static ITEMS_PER_PAGE = 10;
}
const AppointmentDashboard = () => {
  const DEFAULT_DATE_RANGE: any = [
    moment().startOf("day"),
    moment().endOf("day"),
  ];
  const router = useRouter();
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [bookAppointmentList, setBookAppointmentList] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [viewAppointments, setViewAppointments] = useState<any>();
  const [totalAppointmentCount, setTotalAppointmentCount] = useState<any>(0);
  const [patientName, setPatientName] = useState("");
  const [orderDataByFilter, setOrderDataByFilter] = useState<any>();
  const [disablePrevious, setDisablePrevious] = useState(false);
  const [disableNext, setDisableNext] = useState(false);
  const [storeAllData, setStoreAllData] = useState([]);
  const [orderStatus, setOrderStatus] = useState("");
  const [viewPopupState, setViewPopupState] = useState(false);
  const [viewIndex, setViewIndex] = useState();
  const [show, setShow] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState();
  const [userUhid, setUserUhid] = useState();
  const [loading, setLoading] = useState(false);
  const [noUserFound, setNoUserFound] = useState(false);
  const [bookAppointmentData, setBookAppointmentData] = useState("");
  const [capID, setCapID] = useState();
  const [registrationType, setRegistrationType] = useState("");
  const [consultationDoctorData, setConsultationDoctorData] = useState<any>({});
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber),
      setDisablePrevious(false),
      setDisableNext(false),
      pageNumber * postPerPage >= orderDataByFilter?.length
        ? setDisableNext(true)
        : setDisableNext(false),
      pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
  };
  let getScopes: any = [];
  getScopes = useAppSelector((state: any) => state?.preferences);


  const postPerPage = 10;
  let indexOfLastPost = currentPage * postPerPage;
  let indexOfFirstPost = indexOfLastPost - postPerPage;
  let currentPostInPage = bookAppointmentList?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );
  console.log(currentPostInPage, "currentPostInPagecurrentPostInPagecurrentPostInPage")
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  console.log("loggedInUserloggedInUserloggedInUser", loggedInUser)
  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const count = useRef(1);
  const dateOnly = (dateTimeString: any) => dateTimeString.slice(0, 10);


  function getRequiredPageNumber(action: string) {
    if (action === Constants.FIRSTPAGE) {
      count.current = 1;
    } else if (action === Constants.LASTPAGE) {
      count.current =
        totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
          ? Math.floor(totalAppointmentCount / Constants.ITEMS_PER_PAGE)
          : Math.floor(totalAppointmentCount / Constants.ITEMS_PER_PAGE) + 1;
    } else if (action === Constants.NEXTPAGE) {
      const endPage = Math.floor(
        totalAppointmentCount / Constants.ITEMS_PER_PAGE
      );

      count.current ==
        (totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
          ? endPage
          : endPage + 1)
        ? totalAppointmentCount % Constants.ITEMS_PER_PAGE == 0
          ? endPage
          : endPage + 1
        : (count.current = count.current + 1);
    } else {
      count.current == 1 ? 1 : (count.current = count.current - 1);
    }
  }
  const onDateChange = (dates: any, dateStrings: any) => {
    setSelectedDateRanges(dates);
    // remove filter and close calendar if there were no dates selected
    if (!dates) {
      setOpenCalendar(false);
      setDateFilters({});
    }
  };
  const onDaterangeCancel = () => {
    setOpenCalendar(false);
    // setting api last used date ranges in calendar UI accordingly
    if (!dateFilters.from || !dateFilters.to) {
      setSelectedDateRanges(null);
    } else {
      setSelectedDateRanges([
        moment(dateFilters.from * 1000),
        moment(dateFilters.to * 1000),
      ]);
    }
  };
  const addDateFilter = () => {
    const dates = selectedDateRanges;
    if (dates && dates.length === 2) {
      const dateFilters = {
        from: dates[0].startOf("day").unix(),
        to: dates[1].endOf("day").unix(),
      };

      console.log(dateFilters, "DateFilter Calling");
      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
  };




  const clearFilter = () => {
    setStatusFilter('');
    // setLeadStatus("")
    setPatientName('');

    // setDateFilters({});
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };


  useEffect(() => {
    list(Constants.FIRSTPAGE);
  }, [dateFilters]);

  const list = async (action: any) => {
    setLoading(true);
    console.log(action, "TheActionsData");
    getRequiredPageNumber(action);
    let filters: any = {
      fromDate: dateFilters?.from * 1,
      toDate: dateFilters?.to * 1,
    };

    const bookAppointments = await bookappointment.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, filters);
    console.log("bookAppointmentsbookAppointmentsbookAppointments", bookAppointments?.data?.appointmentDetails)
    setBookAppointmentList(bookAppointments?.data?.appointmentDetails);
    setStoreAllData(bookAppointments?.data?.appointmentDetails);
    setTotalAppointmentCount(bookAppointments?.data?.appointmentDetails);
    setLoading(false)
  };

  // const FilterOrderByAppointmentId = (e: any) => {
  //   let tempOrdersArray = [...storeAllData];
  //   console.log(e.target.value, e.target.value?.length, statusFilter, "FilterOrderByAppointmentId");

  //   if (e.target.value?.length > 0 && statusFilter === 'default' || statusFilter === null || statusFilter === undefined || statusFilter?.length===0) {
  //     tempOrdersArray = tempOrdersArray?.filter((mode: any) =>
  //       mode?.customerInfo?.fullName?.toLowerCase().trim().includes(e.target.value.toLowerCase()) ||
  //       mode?.customerInfo?.uhid?.toLowerCase().includes(e.target.value.toLowerCase()) ||
  //       mode?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase()) ||
  //       mode?.bookAppointmentDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
  //     );
  //   }

  //   if (e.target.value?.length === 0 && statusFilter) {
  //     tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === statusFilter);
  //     console.log("tempOrdersArray13313", tempOrdersArray);
  //   }

  //   if (e.target.value?.length > 0 && statusFilter) {
  //     tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === statusFilter &&
  //       (
  //         mode?.customerInfo?.fullName?.toLowerCase().trim().includes(e.target.value.toLowerCase().trim()) ||
  //         mode?.customerInfo?.uhid?.toLowerCase().includes(e.target.value.toLowerCase()) ||
  //         mode?.customerInfo?.phone?.toLowerCase().includes(e.target.value.toLowerCase()) ||
  //         mode?.bookAppointmentDisplayId?.toLowerCase().includes(e.target.value.toLowerCase())
  //       )
  //     );
  //   }
  //   paginate(1);
  //   setPatientName(() => e.target.value);
  //   setBookAppointmentList(() => tempOrdersArray);

  // };

  // const UpdateDataFromStatus = (e: any) => {
  //   setStatusFilter(e.target.value);
  //   let tempOrdersArray = storeAllData;
  //   console.log("abababab", bookAppointmentList, patientName, e.target.value);

  //   if (e.target.value && e.target.value !== "default" && patientName?.length === 0) {
  //     tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === e.target.value);
  //     console.log("Filtered data:", tempOrdersArray, e.target.value);
  //     console.log("tempOrdersArray", storeAllData, tempOrdersArray, e.target.value);
  //   } else if (patientName?.length > 0 && e.target.value === "default") {
  //     tempOrdersArray = tempOrdersArray?.filter((appointment: any) => (
  //       appointment?.customerInfo?.uhid?.toLowerCase().includes(patientName.toLowerCase()) ||
  //       appointment?.bookAppointmentDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
  //       appointment?.customerInfo?.fullName?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
  //       appointment?.customerInfo?.phone?.toLowerCase().includes(patientName.toLowerCase())
  //     ));
  //     console.log("tempOrdersArraytempOrdersArraytempOrdersArray", tempOrdersArray);
  //   } else if (e.target.value && e.target.value !== "default" && patientName?.length > 0) {
  //     tempOrdersArray = tempOrdersArray?.filter((appointment: any) => (
  //       (appointment?.customerInfo?.uhid?.toLowerCase().includes(patientName.toLowerCase()) ||
  //       appointment?.bookAppointmentDisplayId?.toLowerCase().includes(patientName.toLowerCase()) ||
  //       appointment?.customerInfo?.fullName?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
  //       appointment?.customerInfo?.phone?.toLowerCase().includes(patientName.toLowerCase())) && appointment?.appointmentStatus === e.target.value
  //     ));
  //     console.log("tempOrdersArraytempOrdersArraytempOrdersArray",e.target.value, tempOrdersArray);
  //   } else {
  //     tempOrdersArray = storeAllData;
  //   }
  //   paginate(1);
  //   setBookAppointmentList(tempOrdersArray);
  // };

  const FilterOrderByAppointmentId = (e: any) => {
    let tempOrdersArray = [...storeAllData];
    console.log(e.target.value, e.target.value?.length, statusFilter, "FilterOrderByAppointmentId");

    if (e.target.value?.length > 0 && (statusFilter === 'default' || statusFilter === null || statusFilter === undefined || statusFilter?.length===0)) {
        const regex = new RegExp(e.target.value.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        tempOrdersArray = tempOrdersArray?.filter((mode: any) =>
            regex.test(mode?.customerInfo?.fullName) ||
            regex.test(mode?.customerInfo?.uhid) ||
            regex.test(mode?.customerInfo?.phone) ||
            regex.test(mode?.bookAppointmentDisplayId)
        );
    }

    if (e.target.value?.length === 0 && statusFilter) {
        tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === statusFilter);
        console.log("tempOrdersArray13313", tempOrdersArray);
    }

    if (e.target.value?.length > 0 && statusFilter) {
        const regex = new RegExp(e.target.value.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === statusFilter &&
            (
                regex.test(mode?.customerInfo?.fullName) ||
                regex.test(mode?.customerInfo?.uhid) ||
                regex.test(mode?.customerInfo?.phone) ||
                regex.test(mode?.bookAppointmentDisplayId)
            )
        );
    }
    paginate(1);
    setPatientName(() => e.target.value);
    setBookAppointmentList(() => tempOrdersArray);
};

const UpdateDataFromStatus = (e: any) => {
    setStatusFilter(e.target.value);
    let tempOrdersArray = storeAllData;
    console.log("abababab", bookAppointmentList, patientName, e.target.value);

    if (e.target.value && e.target.value !== "default" && patientName?.length === 0) {
        tempOrdersArray = tempOrdersArray?.filter((mode: any) => mode?.appointmentStatus === e.target.value);
        console.log("Filtered data:", tempOrdersArray, e.target.value);
        console.log("tempOrdersArray", storeAllData, tempOrdersArray, e.target.value);
    } else if (patientName?.length > 0 && e.target.value === "default") {
        const regex = new RegExp(patientName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        tempOrdersArray = tempOrdersArray?.filter((appointment: any) => (
            regex.test(appointment?.customerInfo?.uhid) ||
            regex.test(appointment?.bookAppointmentDisplayId) ||
            regex.test(appointment?.customerInfo?.fullName) ||
            regex.test(appointment?.customerInfo?.phone)
        ));
        console.log("tempOrdersArraytempOrdersArraytempOrdersArray", tempOrdersArray);
    } else if (e.target.value && e.target.value !== "default" && patientName?.length > 0) {
        const regex = new RegExp(patientName.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'i');
        tempOrdersArray = tempOrdersArray?.filter((appointment: any) => (
            (regex.test(appointment?.customerInfo?.uhid) ||
            regex.test(appointment?.bookAppointmentDisplayId) ||
            regex.test(appointment?.customerInfo?.fullName) ||
            regex.test(appointment?.customerInfo?.phone)) && appointment?.appointmentStatus === e.target.value
        ));
        console.log("tempOrdersArraytempOrdersArraytempOrdersArray",e.target.value, tempOrdersArray);
    } else {
        tempOrdersArray = storeAllData;
    }
    paginate(1);
    setBookAppointmentList(tempOrdersArray);
};

  const openViewPopup = (res: any) => {
    setViewPopupState(true);
    setBookAppointmentData(() => res)
  };
  return (
    <>
      <AlertMesseages
        open={alertMessageStatus}
        setOpen={setAlertMessageStatus}
        message={alertMessage}
      />
      <div className="flex flex-col h-screen pb-16">
        <div className="p-2 bg-surface">
          <div className="flex ml-2 mb-2">
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
              <label className="block text-gray-700 text-sm font-bold mb-2">
                Filter By Date
              </label>
              <RangePicker
                className="datepicker relative form-floating mb-3 xl:w-64 flex h-10"
                ranges={{
                  Today: [moment().startOf("day"), moment().endOf("day")],
                  "Last Week": [
                    moment().subtract(6, "d").startOf("day"),
                    moment().endOf("day"),
                  ],
                  "This Month": [
                    moment().startOf("month"),
                    moment().endOf("month"),
                  ],
                }}
                open={openCalendar}
                onChange={onDateChange}
                onOpenChange={(value: boolean) => {
                  console.log({ value });
                  value && setOpenCalendar(true);
                }}
                value={selectedDateRanges}
                renderExtraFooter={() => {
                  return (
                    <>
                      <Button
                        type="primary"
                        size={"small"}
                        className="float-right mt-2"
                        onClick={addDateFilter}
                      >
                        Ok
                      </Button>
                      <Button
                        type="default"
                        size={"small"}
                        className="float-right mt-2 mr-2"
                        onClick={onDaterangeCancel}
                      >
                        Cancel
                      </Button>
                    </>
                  );
                }}
              />
            </div>
            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-5">
              <label className="block text-gray-700 text-sm font-bold mb-2 pl-2">
                Filter By Status
              </label>
              <select
                onChange={(e: any) => UpdateDataFromStatus(e)}
                value={statusFilter}
                className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                {" "}
                <option value={BookStatus.DEFAULT}>Filter By Status</option>
                <option value={BookStatus.BOOKED}>Booked</option>
                <option value={BookStatus.CONFORMED}>Confirmed</option>
                <option value={BookStatus.RESCHADULE}>Rescheduled</option>
              </select>
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
              <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                Filter By Customer
              </label>
              <input
                placeholder="Appointment Id, Name, UHID, Phone No."
                value={patientName}
                className="max-w-sm w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                onChange={(e) => FilterOrderByAppointmentId(e)}
                type="text"
              />
            </div>

            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
              <button
                onClick={clearFilter}
                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
              >
                Reset Filters
              </button>
            </div>
          </div>
        </div>
        <div className="p-4  mt-89 pb-4">
          {bookAppointmentList?.length >= 10 ? (
            <div className="items-end ">
              <Pagination
                postPerPage={postPerPage}
                totalPosts={bookAppointmentList?.length}
                paginate={paginate}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                disablePrevious={disablePrevious}
                setDisablePrevious={setDisablePrevious}
                disableNext={disableNext}
                setDisableNext={setDisableNext}
              />
            </div>
          ) : (
            ""
          )}
        </div>
        <div className="px-2 py-5 sm:px-3 -mt-4">
          <div
            className="-my-2 -mx-3"
            style={{ maxHeight: "800px" }}
          >
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-x-auto h[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-background">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Appointment Id
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Customer Name
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Patient UHID
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Appointment Date
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Appointment Slot
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Doctor Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 bg-white">
                    {loading ? (
                      <Loader />
                    ) : (
                      currentPostInPage?.map((res: any, index: number) => (
                        <tr key={index}>
                          {console.log(res, "capResponse")}
                          <td className="text-center px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {/* {index +
                            (count.current - 1) * Constants.ITEMS_PER_PAGE +
                            1} */}
                            {(currentPage - 1) * postPerPage + (index + 1)}
                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.bookAppointmentDisplayId ? res?.bookAppointmentDisplayId : res?.bookAppointmentId ? res?.bookAppointmentId : "--"}
                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {
                              (res?.customerInfo?.title !== undefined ? res.customerInfo.title + " " : "") +
                              (res?.customerInfo?.babyOf !== undefined ? res.customerInfo.babyOf + " " : "") +
                              (res?.customerInfo?.firstName !== undefined ? res.customerInfo.firstName + " " : "") +
                              (res?.customerInfo?.middleName !== undefined ? res.customerInfo.middleName + " " : "") +
                              (res?.customerInfo?.lastName !== undefined ? res.customerInfo.lastName : "")
                            }                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.uhid ? res?.customerInfo?.uhid : "--"}
                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.phone ? res?.customerInfo?.phone : "--"}
                          </td>
                          <td className="text-center px-3 py-4  text-sm text-gray-500">
                            {
                              res?.appointmentDate
                                ? typeof res.appointmentDate === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(res.appointmentDate)
                                  ? new Date(res.appointmentDate).toISOString().split('T')[0]
                                  : new Date(Number(res.appointmentDate) * 1000).toISOString().split('T')[0]
                                : "--"
                            }    </td>
                          <td className="text-center px-3 py-4  text-sm text-gray-500">
                            {res?.appointmentSlot?.time ? res?.appointmentSlot?.time : res?.appointmentSlot ? res?.appointmentSlot : "--"}
                          </td>
                          <td className="text-center px-3 py-4  text-sm text-gray-500">
                            {res?.doctorInfo?.doctorName ? res?.doctorInfo?.doctorName : "--"}
                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500 items-center">
                            <span
                              className={
                                res?.status === BookStatus.BOOKED
                                  ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {res?.appointmentStatus ? res?.appointmentStatus : "--"}
                            </span>
                            <td className="flex-nowrap text-center text-sm font-medium">
                              {/* <button
                              onClick={() => openViewPopup(res)}
                              className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded w-12"
                            >
                              View
                            </button> */}
                            </td>
                          </td>
                          <td className="text-center px-6 py-4 whitespace-nowrap text-center text-sm font-medium"
                          >
                            <div className="flex">
                              <div className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Appointment  Details" >
                                <button
                                  onClick={() => openViewPopup(res)}
                                  className=" cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded w-12"
                                >
                                  View
                                </button>
                              </div>
                            </div>

                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <BookAppointmentPopup
          viewPopupState={viewPopupState}
          setViewPopupState={setViewPopupState}
          bookAppointmentData={bookAppointmentData}
          consultationDoctorData={consultationDoctorData}
          setConsultationDoctorData={setConsultationDoctorData}
          list={list}
        />
      </div>
    </>
  );

}
export default AppointmentDashboard;