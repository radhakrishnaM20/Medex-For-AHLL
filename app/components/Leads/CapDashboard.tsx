import React, { useEffect, useRef, useState } from "react";
import { DatePicker, Button } from "antd";
import moment from "moment";
import { useAppSelector } from "../../redux/hooks";
import { CapStatus } from "../../models/Lead";
import ordersService from "../../services/orders.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import { ArrowCircleRightIcon } from "@heroicons/react/outline";
import Pagination from "../Billing/Pagination";
import Fuse from "fuse.js";
import { capOrdersSchema, ordersSchema } from "../../schemaFiles/orders";
import iamService from "../../services/iam.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import CapViewPopup from "./CapViewPopup";
import { SearchCommandPalette } from "../Home/SearchCommandPalette";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import AlertMesseages from "../Billing/AlertMesseages";
import {
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";
import utilService from "../Utility/util_service";
import 'moment-timezone';
import { Sku_Type } from "../../models/MedexSku";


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

const CapDashboard = () => {
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf('day'),
    moment.tz("Asia/Kolkata").endOf('day')
  ];
  const router = useRouter();
  const [openCalendar, setOpenCalendar] = useState<boolean>(false);
  const [statusFilter, setStatusFilter] = useState<any>(null);
  const [capAppointmentList, setCapAppointmentList] = useState([]);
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
  const [capAppointmentData, setCapAppointmentData] = useState("");
  const [capID, setCapID] = useState();
  const [registrationType, setRegistrationType] = useState("");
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
  let currentPostInPage = capAppointmentList?.slice(
    indexOfFirstPost,
    indexOfLastPost
  );

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
    to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  console.log("dateFiltersdateFilters1", dateFilters)

  const [selectedDateRanges, setSelectedDateRanges] =
    useState<any>(DEFAULT_DATE_RANGE);

  const count = useRef(1);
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
        from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
        to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
      };
      console.log(dateFilters, "DateFilter Calling");

      setDateFilters(dateFilters);
    } else {
      setDateFilters({});
    }
    setOpenCalendar(false);
  };


  const clearFilter = () => {
    setStatusFilter(null);
    // setLeadStatus("")
    setPatientName("");

    // setDateFilters({});
    setDateFilters({
      from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
      to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };

  useEffect(() => {
    list(Constants.FIRSTPAGE);
  }, [dateFilters]);

  const list = async (action: any) => {
    console.log(action, "TheActionsData");
    getRequiredPageNumber(action);
    let filters: any = {
      from: dateFilters?.from * 1,
      to: dateFilters?.to * 1,
    };

    const appointmentsData = await ordersService.appointmentsList(filters);
    setCapAppointmentList(() => appointmentsData?.data?.capOrders);
    setStoreAllData(() => appointmentsData?.data?.capOrders);
    setTotalAppointmentCount(appointmentsData?.data?.capOrders);
  };

  const BillingKeys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "capOrderDisplayId",
    "billedInfo?.customerInfo?.uhid",
  ];

  const FilterOrderByCustomer = (e: any) => {
    // Normalize the search value by trimming whitespace and joining words
    const searchValue = e.target.value.split(' ').map((word: any) => word.trim()).join(' ');
    console.log("FilterOrderByCustomer", statusFilter, searchValue, capAppointmentList);

    // Create a copy of the original data to filter
    let filteredAppointments: any = [];

    // Determine filtering logic based on status and patient name
    if (statusFilter !== null && statusFilter !== "default" && searchValue?.length === 0) {
      // Filter by status only
      filteredAppointments = storeAllData.filter((appointment: any) => appointment.status === statusFilter);
      console.log("Filtered by status only:", filteredAppointments);
    } else if ((!statusFilter || statusFilter === "default") && searchValue?.length > 0) {
      // Filter by patient name only
      filteredAppointments = storeAllData.filter((appointment: any) =>
        appointment?.customerInfo?.uhid.toLowerCase().includes(searchValue.toLowerCase()) ||
        appointment?.capAppointmentDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
        appointment?.customerInfo?.fullName?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
        appointment?.customerInfo?.phone?.toLowerCase().includes(searchValue.toLowerCase()) ||
        appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
        appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase())
      );
      console.log("Filtered by patient name only:", filteredAppointments);
    } else if (statusFilter && statusFilter !== "default" && searchValue?.length > 0) {
      // Filter by both status and patient name
      filteredAppointments = storeAllData.filter((appointment: any) =>
        appointment.status === statusFilter &&
        (
          appointment.customerInfo.uhid.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment.capAppointmentDisplayId.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment.customerInfo.fullName.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
          appointment.customerInfo.phone.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(searchValue.toLowerCase().trim()) ||
          appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase())
        )
      );
      console.log("Filtered by both status and patient name:", filteredAppointments);
    } else {
      // No filters applied, show all data
      filteredAppointments = [...storeAllData];
      console.log("No filters applied, showing all data:", filteredAppointments);
    }

    // // Check if there is a search value and if the status filter is not set or default
    // if (searchValue?.length > 0 && (statusFilter === CapStatus?.DEFAULT || statusFilter==="default" || !statusFilter)) {
    //   alert(`${statusFilter}-${CapStatus?.DEFAULT}`);
    //   filteredAppointments = storeAllData?.filter((appointment: any) =>
    //     appointment?.customerInfo?.phone?.toLowerCase().includes(searchValue) ||
    //     appointment?.customerInfo?.fullName?.toLowerCase().includes(searchValue?.toLowerCase()) ||
    //     appointment?.capAppointmentDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //     appointment?.billedInfo?.orderBillId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //     appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase()))
    // }

    // // If there is no search value but there is a status filter, filter by status only
    // if (searchValue.length === 0 && statusFilter !== CapStatus?.DEFAULT && statusFilter!==null) {
    //   filteredAppointments = storeAllData?.filter((appointment: any) => appointment.status === statusFilter);
    //   console.log("Filtered by status only", filteredAppointments);
    // }

    // if (searchValue.length === 0 && (statusFilter === CapStatus?.DEFAULT || statusFilter===null)) {
    //   filteredAppointments = [...storeAllData];
    //   console.log("Filtered by status only", filteredAppointments);
    // }

    // // If there is both a search value and a status filter, filter by both criteria
    // if (searchValue.length > 0 && statusFilter) {
    //   filteredAppointments = storeAllData?.filter((appointment: any) =>
    //     appointment.status === statusFilter &&
    //     (
    //       appointment?.customerInfo?.fullName?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //       appointment?.billedInfo?.customerInfo?.appUserDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //       appointment?.customerInfo?.phone?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //       appointment?.capAppointmentDisplayId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //       appointment?.billedInfo?.orderBillId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    //       appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(searchValue.toLowerCase())
    //     )
    //   );
    // }

    console.log(filteredAppointments, searchValue, statusFilter, "FilterOrderByCustomer")
    // Update the state with the filtered appointments and reset pagination to page 1
    setPatientName(searchValue);
    setCapAppointmentList(filteredAppointments);
    paginate(1);
  };



  const UpdateDataFromStatus = (e: any) => {
    const statusValue = e.target.value;
    console.log("Status filter value:", statusValue);
    console.log("Initial capAppointmentList:", capAppointmentList);
    console.log("Stored patient name:", patientName);
    console.log("Original storeAllData:", storeAllData);

    // Update the status filter state
    setStatusFilter(statusValue);

    // Initialize the filtered data array
    let tempFilteredData = [];

    // Determine filtering logic based on status and patient name
    if (statusValue && statusValue !== "default" && !patientName) {
      // Filter by status only
      tempFilteredData = storeAllData.filter((appointment: any) => appointment.status === statusValue);
      console.log("Filtered by status only:", tempFilteredData);
    } else if ((!statusValue || statusValue === "default") && patientName) {
      // Filter by patient name only
      tempFilteredData = storeAllData.filter((appointment: any) =>
        appointment.customerInfo.uhid.toLowerCase().includes(patientName.toLowerCase()) ||
        appointment.capAppointmentDisplayId.toLowerCase().includes(patientName.toLowerCase()) ||
        appointment.customerInfo.fullName.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
        appointment.customerInfo.phone.toLowerCase().includes(patientName.toLowerCase()) ||
        appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
        appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase())
      );
      console.log("Filtered by patient name only:", tempFilteredData);
    } else if (statusValue && statusValue !== "default" && patientName) {
      // Filter by both status and patient name
      tempFilteredData = storeAllData.filter((appointment: any) =>
        appointment.status === statusValue &&
        (
          appointment.customerInfo.uhid.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment.capAppointmentDisplayId.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment.customerInfo.fullName.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
          appointment.customerInfo.phone.toLowerCase().includes(patientName.toLowerCase()) ||
          appointment?.billedInfo?.orderBillId?.toLowerCase().trim().includes(patientName.toLowerCase().trim()) ||
          appointment?.billedInfo?.visitDisplayId?.toLowerCase().includes(patientName.toLowerCase())
        )
      );
      console.log("Filtered by both status and patient name:", tempFilteredData);
    } else {
      // No filters applied, show all data
      tempFilteredData = [...storeAllData];
      console.log("No filters applied, showing all data:", tempFilteredData);
    }

    // console.log(tempFilteredData, "UpdateDataFromStatus")
    paginate(1);
    // Update the state with the filtered appointments and reset pagination to page 1
    setCapAppointmentList([...tempFilteredData]);

    // Update pagination state
    setCurrentPage(1);
    setDisablePrevious(true);
    setDisableNext(tempFilteredData.length <= postPerPage);
  };

  console.log(capAppointmentList, "UpdateDataFromStatus")

  useEffect(() => {
    // list();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

  const packageToLineItems = async (appointmentPackages: any) => {
    // lineItemsSchema.
  };
  const getTaxAmount = async (contest: any, taxGroups: any, taxTypes: any) => {
    let taxAmounts: any = []
    const taxGroup = taxGroups.find(
      (group: any) => group?.taxGroupId === contest?.taxGroupInfo?.taxGroupId
    );
    console.log("taxGroup", taxGroup, taxTypes)
    for (const taxType of taxTypes) {
      let taxAmountSchema = {
        taxType: "",
        amount: 0
      }
      console.log("taxType00000", taxType)
      taxGroup?.taxes?.forEach(
        (tax: any) => {
          if (taxType === tax?.taxType) {
            taxAmountSchema.taxType = taxType,
              taxAmountSchema.amount = Number(tax.taxPercentage) * Number(contest?.priceAfterDiscount) / 100
            taxAmounts?.push(taxAmountSchema)
          }
        }
      );
    }
    // contest.taxAmounts = taxAmounts
    let totalTaxPer = 0;
    taxGroup?.taxes?.forEach(
      (tax: any) => (totalTaxPer = totalTaxPer + tax.taxPercentage)
    );
    // console.log("contest", contest, taxAmounts)
    return {
      taxAfterDiscount:
        (contest?.priceAfterDiscount >= 0
          ? contest?.priceAfterDiscount
          : contest?.price) *
        (totalTaxPer / 100),
      taxAmount: contest?.price * (totalTaxPer / 100),

      taxGroup,
      taxAmounts
    };
  };

  const convertToOrder = async (capAppointment: any, customerDetails: any, capAppointmentId: any) => {
    setCapID(capAppointmentId);
    setViewPopupState(false)
    const OrderSchema = JSON.parse(JSON.stringify(capOrdersSchema));

    console.log(`OrderSchema-1111`, customerDetails?.uhid)
    setCapAppointmentData(() => capAppointment);
    try {
      setLoading(true);
      //Patient Info
      if (!customerDetails?.uhid) {
        localStorage.setItem("userPhoneNumber", customerDetails?.phone);
        setShow(true);
        setPhoneNumber(customerDetails?.phone);
        setUserUhid(customerDetails?.phone);
        setRegistrationType("capAppointment");
        setLoading(false);
        return;
      } else {
        const userUhidDetails = await usersService?.searchUserByUhid(
          customerDetails?.uhid
        );
        console.log(`userUhidDetails`, userUhidDetails);

        if (userUhidDetails?.length > 0) {
          setShow(false);
          const userDetails = await usersService?.getUserByUHID(
            customerDetails?.uhid
          );
          console.log(`userDetails`, userDetails);

          if (userDetails) {
            let years = 0; let months = 0; let days = 0
            if (userDetails?.appUserInfo?.dobInEpoch < 0) {
              const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
              const timestamp2 = moment().unix();
              const date2 = moment.unix(timestamp2);
              const duration = moment.duration(date2.diff(timestamp1));
              years = duration.years();
              months = duration?.months();
              days = duration?.days();
            } else {
              const timestamp1 = userDetails?.appUserInfo?.dobInEpoch;
              const timestamp2 = moment().unix();

              const date2 = moment.unix(timestamp2);

              // Calculate the difference in milliseconds
              const duration = moment.duration(date2.diff(timestamp1));
              years = duration.years();
              months = duration?.months();
              days = duration?.days();
            }

            if (years > 125 || (years === 125 && (months > 0 || days > 0))) {
              setAlertMessage('Age should not be more then 125 years.Please check it once again ...!');
              setAlertMessageStatus(() => true);
              return;
            }

            // ||userDetails?.employerInfo?.employeeId===null||userDetails?.employerInfo?.employeeId===undefined ||userDetails?.employerInfo?.employeeId==="undefined"||userDetails?.employerInfo?.employeeId===""
            // ||userDetails?.employerInfo?.employerName===null||userDetails?.employerInfo?.employerName===undefined ||userDetails?.employerInfo?.employerName==="undefined"||userDetails?.employerInfo?.employerName===""||!userDetails?.employerInfo

            if (userDetails?.appUserInfo?.temporaryAddress?.address === undefined || userDetails?.appUserInfo?.temporaryAddress?.address === null || userDetails?.appUserInfo?.temporaryAddress?.address === "undefined"
              || userDetails?.appUserInfo?.temporaryAddress?.address === "" || userDetails?.appUserInfo?.gender === "" || userDetails?.appUserInfo?.gender === "undefined"
              || userDetails?.appUserInfo?.gender === undefined || userDetails?.appUserInfo?.gender === null
              || userDetails?.appUserInfo?.title === null || userDetails?.appUserInfo?.title === undefined || userDetails?.appUserInfo?.title === "undefined"
              || userDetails?.appUserInfo?.title === "" || userDetails?.appUserInfo?.title === "undefined." || userDetails?.appUserInfo?.title === "null."
              || capAppointment?.employerInfo?.employerId === null || capAppointment?.employerInfo?.employerId === undefined || capAppointment?.employerInfo?.employerId === "" || capAppointment?.employerInfo?.employerId === "undefined"
              || capAppointment?.employerInfo?.employerName === null || capAppointment?.employerInfo?.employerName === undefined || capAppointment?.employerInfo?.employerName === "" || capAppointment?.employerInfo?.employerName === "undefined"
            ) {
              setAlertMessage('Please update mandatory fields in registration page and try again...!');
              setAlertMessageStatus(() => true);
              if (userDetails?.appUserDisplayId) {
                router.push({
                  pathname: `/Registrations/registrationDashboard`,
                  query: {
                    prismUHId: userDetails?.appUserDisplayId,
                    editStatus: true,
                    registrationType: 'capAppointment',
                    capID: capAppointment?.capAppointmentId
                  },
                })
              }
              return;
            }

            OrderSchema.customerInfo.appUserInfo = userDetails?.appUserInfo;
            OrderSchema.customerInfo.address =
              userDetails?.appUserInfo?.temporaryAddress?.address;
            OrderSchema.customerInfo.appUserDisplayId =
              userDetails?.appUserDisplayId;
            OrderSchema.customerInfo.appUserId = userDetails?.appUserId;
            OrderSchema.customerInfo.dobInEpoch =
              userDetails?.appUserInfo?.dobInEpoch;
            OrderSchema.customerInfo.email =
              userDetails?.appUserInfo?.communication?.emailId;
            OrderSchema.customerInfo.fullName = utilService.getDisplayName(
              userDetails?.appUserInfo?.title,
              userDetails?.appUserInfo?.fullName,
              userDetails?.appUserInfo?.firstName,
              userDetails?.appUserInfo?.middleName,
              userDetails?.appUserInfo?.lastName,
              userDetails?.appUserInfo.babyOf
            )

            //#region 
            // ((userDetails?.appUserInfo?.title === undefined || userDetails?.appUserInfo?.title === null)
            //   ? " "
            //   : userDetails?.appUserInfo?.title) +
            //   " " +
            //   (userDetails?.appUserInfo?.firstName === undefined || userDetails?.appUserInfo?.firstName === null)
            //   ? " "
            //   : userDetails?.appUserInfo?.firstName +
            //     " " +
            //     (userDetails?.appUserInfo?.middleName === undefined || userDetails?.appUserInfo?.middleName === null)
            //     ? " "
            //     : userDetails?.appUserInfo?.middleName +
            //       " " +
            //       (userDetails?.appUserInfo?.lastName === undefined || userDetails?.appUserInfo?.lastName === null)
            //       ? " "
            //       : userDetails?.appUserInfo?.lastName,
            //#endregion

            OrderSchema.customerInfo.gender = userDetails?.appUserInfo?.gender;
            OrderSchema.customerInfo.medexUID = userDetails?.medexUID;
            OrderSchema.customerInfo.phone =
              userDetails?.appUserInfo?.mobileNumber;
            OrderSchema.facilityInfo.facilityId =
              userDetails?.facilityInfo?.facilityId;
            OrderSchema.facilityInfo.facilityName =
              userDetails?.facilityInfo?.facilityName;
          } else {
            localStorage.setItem("userUhid", customerDetails?.uhid);
            setUserUhid(customerDetails?.uhid);
            setRegistrationType("capAppointment");
            setShow(true);
            setLoading(false);
            return;
          }
        } else {
          localStorage.setItem("userUhid", customerDetails?.uhid);
          setUserUhid(customerDetails?.uhid);
          setRegistrationType("capAppointment");
          setShow(true);
          setLoading(false);
          return;
        }
      }

      OrderSchema.orderId = null;
      OrderSchema.orderBillId = null;
      OrderSchema.orderDisplayId = "";
      OrderSchema.visitDisplayId = null;
      OrderSchema.visitId = "";
      OrderSchema.capAppointmentId = capAppointment?.capAppointmentId
      //Employer Details
      OrderSchema.employerInfo.employeeId =
        capAppointment?.employerInfo?.employeeId;
      OrderSchema.employerInfo.employerId =
        capAppointment?.employerInfo?.employerId;
      OrderSchema.employerInfo.employerName =
        capAppointment?.employerInfo?.employerName;
      let billingObject = {
        patientId: OrderSchema.customerInfo?.appUserId,
        patientDetails: [
          OrderSchema?.customerInfo
        ],
        orderType: "corporate_aggrement",
        employerInfo: OrderSchema.employerInfo,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        // registrationInfo: {
        //   registrationFee: registrationInfo?.registrationFee,
        //   registrationFeeRequired: registrationInfo?.registrationFeeRequired,
        //   registrationFeeStatus: registrationInfo?.registrationFeeStatus,
        // },
        // chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
        // skuGroup : selectedItemData?.data?.sku?.skuGroup,
        // skuSubGroup : selectedItemData?.data?.sku?.skuSubGroup,
      };

      //Aggrement Data
      let allAgreements: any = [];
      allAgreements = await sponsorsService.getAgreementBySponsorId(
        capAppointment?.employerInfo?.employerId
      );
      console.log(`allAgreements`, allAgreements?.data?.agreements?.length, capAppointment?.agreementInfo?.agreementId);

      let agreementDetails = allAgreements?.data?.agreements?.find((res: any) => res?.agreementId === capAppointment?.agreementInfo?.agreementId && res?.agreementName === capAppointment?.agreementInfo?.agreementName)
      console.log(`agreements`, agreementDetails);

      OrderSchema.agreementInfo.agreementId = agreementDetails?.agreementId;
      OrderSchema.agreementInfo.agreementName = agreementDetails?.agreementName;
      OrderSchema.agreementInfo.effectiveFrom = agreementDetails?.effectiveFrom;
      OrderSchema.agreementInfo.effectiveTo = agreementDetails?.effectiveTo;
      OrderSchema.agreementInfo.instructionsForBilling =
        agreementDetails?.instructionsForBilling;
      OrderSchema.agreementInfo.isActive = agreementDetails?.isActive;
      OrderSchema.agreementInfo.sponsorshipPercent =
        agreementDetails?.sponsershipPercentage;
      OrderSchema.agreementInfo.supportingDocuments =
        agreementDetails?.supportingDocuments;
      OrderSchema.facilityInfo.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      OrderSchema.facilityInfo.facilityName = loggedInUser?.decodedTokenInfo?.facility?.facilityName;

      let appointmentPackages: any = [];
      const listPackages = await sponsorsService.getPackagesByAgreementId(
        agreementDetails?.agreementId
      );
      listPackages?.data?.agreement?.map((res: any) => {
        // if (capAppointment?.packages?.some((objCapPacs: any) => objCapPacs?.packageId === res?.packageId && objCapPacs?.aggrementInfo?.agreementId === agreementDetails?.agreementId)) {
        //   appointmentPackages.push({ ...res });
        // }

        capAppointment?.packages?.map((e: any) => {
          if (e?.packageId === res?.package?.skuId) {
            appointmentPackages.push(res);
          }
        });
      });
      if (appointmentPackages?.length) {
        let caplineItems: any = [];
        console.log(`appointmentPackages`, appointmentPackages);
        let targetFacilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        let totalAmount = 0;
        let customerToPay = 0;
        let agreementInfo = {
          aggrementId: OrderSchema?.agreementInfo?.agreementId,
          aggrementName: OrderSchema?.agreementInfo?.agreementName,
        };

        let inclusions: any = [];
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        let localSponshipAmount = 0;

        appointmentPackages?.forEach((skuInclusion: any) => {
          inclusions = [];
          for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
            let objInclusionsSchema: any = {};
            objInclusionsSchema.itemId =
              skuInclusion?.package?.inclusions?.[j]?.skuId;
            objInclusionsSchema.itemName =
              skuInclusion?.package?.inclusions?.[j]?.skuName;
            objInclusionsSchema.itemCode =
              skuInclusion?.package?.inclusions?.[j]?.skuCode;
            (objInclusionsSchema.departmentInfo =
              skuInclusion?.package?.inclusions?.[j]?.departmentInfo),
              (objInclusionsSchema.sampleTypeInfo =
                skuInclusion?.package?.inclusions?.[j]?.sampleTypeInfo);
            objInclusionsSchema.itemDescription =
              skuInclusion?.package?.inclusions?.[j]?.skuDescription;
            objInclusionsSchema.itemType =
              skuInclusion?.package?.inclusions?.[j]?.skuType;
            objInclusionsSchema.isCombinedTest =
              skuInclusion?.package?.inclusions?.[j]?.isCombinedTest;
            objInclusionsSchema.isConsentRequired =
              skuInclusion?.package?.inclusions?.[j]?.isConsentRequired;
            objInclusionsSchema.serviceType =
              skuInclusion?.package?.inclusions?.[j]?.serviceType;
            objInclusionsSchema.status = LineItemStatus.CREATED;
            (objInclusionsSchema.cancelRequestRaised = false),
              (objInclusionsSchema.statusLog = []);
            objInclusionsSchema.unitPrice = Number(
              skuInclusion?.package?.inclusions?.[j]?.skuPrice
            );
            objInclusionsSchema.quantity = skuInclusion?.package?.inclusions?.[
              j
            ]?.quantity
              ? skuInclusion?.package?.inclusions?.[j]?.quantity
              : 1;
            objInclusionsSchema.price =
              skuInclusion?.package?.inclusions?.[j]?.skuPrice * 1;
            objInclusionsSchema.group = {
              groupId:
                skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupId,
              groupName:
                skuInclusion?.package?.inclusions?.[j]?.skuGroup?.skuGroupName,
            };
            objInclusionsSchema.subGroup = {
              subGroupId:
                skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
                  ?.skuSubGroupId,
              subGroupName:
                skuInclusion?.package?.inclusions?.[j]?.skuSubGroup
                  ?.skuSubGroupName,
            };

            (objInclusionsSchema.contrast =
              skuInclusion?.package?.inclusions?.[j]?.contrast),
              (objInclusionsSchema.filmsRequired =
                skuInclusion?.package?.inclusions?.[j]?.filmsRequired),
              (objInclusionsSchema.filmsUsed =
                skuInclusion?.package?.inclusions?.[j]?.filmsUsed),
              (objInclusionsSchema.taxGroupInfo = skuInclusion?.package
                ?.inclusions?.[j].taxGroup
                ? skuInclusion?.package?.inclusions?.[j].taxGroup
                : "");
            inclusions.push({ ...objInclusionsSchema });
          }
          totalAmount = Number(totalAmount) + Number(skuInclusion?.package?.skuPrice);
          // console.log(agreementData,"agreementData-123456")
          let lineItemsSchema = {
            agreementInfo: agreementInfo,
            itemId: skuInclusion?.package?.skuId,
            itemName: skuInclusion?.package?.skuName,
            itemCode: skuInclusion?.package?.skuCode,
            itemDescription: skuInclusion?.package?.skuDescription,
            itemType: skuInclusion?.package?.skuType,
            serviceType: skuInclusion?.package?.serviceType,
            sponsorshipInfo: {
              sponsorship: OrderSchema?.agreementInfo?.sponsorshipPercent,
            },
            chargeHeadInfo: {
              chargeHeadId: skuInclusion?.package?.chargeHeadInfo?.chargeHeadId,
              chargeHeadName:
                skuInclusion?.package?.chargeHeadInfo?.chargeHeadName,
            },
            departmentInfo: skuInclusion?.package?.departmentInfo,
            inclusions: inclusions,
            status: LineItemStatus.CREATED,
            cancelRequestRaised: false,
            statusLog: [],
            unitPrice: Number(skuInclusion?.package?.skuPrice),
            quantity: skuInclusion?.package?.quantity
              ? skuInclusion?.package?.quantity
              : 1,
            price: skuInclusion?.package?.skuPrice * 1,
            group: {
              groupId: skuInclusion?.package?.skuGroup?.skuGroupId,
              groupName: skuInclusion?.package?.skuGroup?.skuGroupName,
              sacNumber: skuInclusion?.package?.skuGroup?.sacNumber,
            },
            subGroup: {
              subGroupId: skuInclusion?.package?.skuSubGroup?.skuSubGroupId,
              subGroupName: skuInclusion?.package?.skuSubGroup?.skuSubGroupName,
            },
            netValue:
              skuInclusion?.package?.skuPrice *
              (skuInclusion?.package?.quantity
                ? skuInclusion?.package?.quantity
                : 1),
            targetFacilityInfo: targetFacilityInfo,
            taxGroupInfo: skuInclusion?.package?.taxGroup,
            totalAfterDiscount: (Number(100 - OrderSchema?.agreementInfo?.sponsorshipPercent) / 100) * (skuInclusion?.package?.skuPrice *
              (skuInclusion?.package?.quantity
                ? skuInclusion?.package?.quantity
                : 1)),
            taxAmounts: [],
            taxGroup: taxGroups,
            taxAfterDiscount: 0,
            taxAmount: 0,
            sponsorshipAmount: 0,
          };
          customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
          caplineItems.push({ ...lineItemsSchema });
        });
        OrderSchema.lineItems = caplineItems;
        OrderSchema.orderType = MedexOrderType.CORPORATE_AGREEMENT;
        OrderSchema.employerToPay = Number(totalAmount) - Number(customerToPay);
        OrderSchema.customerToPay = customerToPay;
        OrderSchema.totalAmount = OrderSchema.totalAfterDiscount = Number(OrderSchema.employerToPay) + Number(OrderSchema.customerToPay);
        OrderSchema.taxAfterDiscount = 0;
        OrderSchema.dueAmount = customerToPay;
        console.log(`appointmentPackagesOrderSchema`, caplineItems, OrderSchema);
        OrderSchema.status = MedexOrderStatus.OPEN;

        try {
          if (caplineItems?.some((objitems: any) => (objitems?.group?.groupId === null || objitems?.group?.groupId === undefined || objitems?.group?.groupId === "" || objitems?.subGroup?.subGroupId === "" || objitems?.subGroup?.subGroupId === null || objitems?.subGroup?.subGroupId === undefined || objitems?.chargeHeadInfo?.chargeHeadId === "" || objitems?.chargeHeadInfo?.chargeHeadId === null || objitems?.chargeHeadInfo?.chargeHeadId === undefined) || (objitems?.itemType === Sku_Type?.PACKAGE && objitems?.inclusions?.length === 0))) {
            setAlertMessage('Please update mandatory fields in sku and try again...!');
            setAlertMessageStatus(() => true);
            return;
          }
          const visitdetails = await ordersService.PatientNewVisit(billingObject);
          OrderSchema.visitId = visitdetails.data.ahllVisitId;
          OrderSchema.visitDisplayId = visitdetails.data.visitDisplayId;
          await ordersService
            .createOrdersData({ ...OrderSchema })
            .then((res: any) => {
              console.log(res?.data, "cap Appointment conversion");
              if (res?.data?.orderId) {
                console.log(`capordersService`, res);
                router.push(
                  `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${res?.data?.orderId}`
                );
              } else {
                setAlertMessage(res?.data?.result);
                setAlertMessageStatus(true);
                setLoading(false);
                return;
              }
            });
        } catch (e: any) {
          setAlertMessage(`something went wrong-${e?.message}`);
          setAlertMessageStatus(true);
          setLoading(false);
          return;
        }
      }
      else {
        setAlertMessage('Agreement and Package details are not matched.Please try again once...!');
        setAlertMessageStatus(true);
        setLoading(false);
        return;
      }
      console.log(`appointmentPackagesa`, appointmentPackages);
    } catch (e: any) {
      setAlertMessage(`something went wrong-${e?.message}`);
      setAlertMessageStatus(true);
      setLoading(false);
      return;

    }
    setLoading(false);

  };

  console.log(capID, "thisCapId")

  const openViewPopup = (res: any) => {
    setViewPopupState(true);
    setCapAppointmentData(() => res)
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
                  Today: [
                    moment().startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                    moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                  ],
                  "Last Week": [
                    moment().subtract(6, "days").startOf("day").set({ hour: 0, minute: 0, second: 0 }),
                    moment().endOf("day").set({ hour: 23, minute: 59, second: 59 })
                  ],
                  "This Month": [
                    moment().startOf("month").set({ hour: 0, minute: 0, second: 0 }),
                    moment().endOf("month").set({ hour: 23, minute: 59, second: 59 })
                  ]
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
                <option value={CapStatus.DEFAULT}>default</option>
                <option value={CapStatus.CREATED}>CREATED</option>
                <option value={CapStatus.CONVERTED}>CONVERTED</option>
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
                onChange={(e) => FilterOrderByCustomer(e)}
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
        <div className="flex justify-between mt-1 mb-1">
          <p className="text-md text-gray-700 lg:ml-4 mr-3 pt-2 pl-2">
            Showing{" "}
            <span className="font-medium">
              {totalAppointmentCount == 0
                ? 0
                : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium">{totalAppointmentCount?.length}</span>{" "}
            of{" "}
            <span className="font-medium">{totalAppointmentCount?.length}</span>{" "}
            results
          </p>
          <div className="flex items-center" aria-label="Pagination">
            <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
              <div className="p-4 mt-89 pb-4">
                {capAppointmentList?.length > postPerPage ? (
                  <div className="items-end">
                    <Pagination
                      postPerPage={postPerPage}
                      totalPosts={capAppointmentList?.length}
                      paginate={paginate}
                      currentPage={currentPage}
                      setCurrentPage={setCurrentPage}
                      disablePrevious={disablePrevious}
                      setDisablePrevious={setDisablePrevious}
                      disableNext={disableNext}
                      setDisableNext={setDisableNext}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <div className="px-2 py-5 sm:px-3 -mt-4">
          <div
            className="-my-2 -mx-3"
            style={{ maxHeight: "800px" }}
          >
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-x-auto h-[42rem] mb-10 border-b border-gray-200 sm:rounded-lg shadow-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-background">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Appointment Id
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Customer Name
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Patient UHID
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Bill No
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Visit Id
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Mobile Number
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sponsor
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Agreement Name
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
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
                          <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                            {(currentPage - 1) * postPerPage + (index + 1)}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.capAppointmentDisplayId}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.fullName}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.billedInfo?.customerInfo?.appUserDisplayId ? res?.billedInfo?.customerInfo?.appUserDisplayId : '--'}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.billedInfo?.orderBillId || '--'}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.billedInfo?.visitDisplayId || '--'}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-3 py-4 text-sm text-gray-500">
                            {res?.employerInfo?.employerName}
                          </td>
                          <td className="text-left px-3 py-4 text-sm text-gray-500">
                            {res?.agreementInfo?.agreementName}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500 items-center">
                            <span
                              className={
                                res?.status === CapStatus.CREATED
                                  ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {res?.status}
                            </span>
                          </td>
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
                            <div className="flex">
                              <div
                                className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                data-tip="Bill Details"
                              >
                                <button
                                  onClick={() => openViewPopup(res)}
                                  className="cursor:alias bg-transparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded w-12"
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
        <CapViewPopup
          open={viewPopupState}
          setOpen={setViewPopupState}
          capAppointmentData={capAppointmentData}
          convertToOrder={convertToOrder}
        />
      </div>
      {phoneNumber || userUhid ? (
        <div>
          <SearchCommandPalette
            show={show}
            setShow={setShow}
            capPhoneNumber={phoneNumber}
            userUhid={userUhid}
            registrationType={registrationType}
            capAppointmentData={capAppointmentData}
            convertToOrder={convertToOrder}
            noUserFound={noUserFound}
            setNoUserFound={setNoUserFound}
            capID={capID}
          />

        </div>
      ) : null}
    </>
  );
};

export default CapDashboard;
