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
import { v4 as uuidv4 } from "uuid";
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
  const addStatusFilter = async (e: any) => {
    setOrderStatus(e?.target?.value);
    //=======Calling API for Status Filter Starts===========//
    let filters: any = {
      status: e.target.value,
      from: dateFilters?.from * 1,
      to: dateFilters?.to * 1,
    };
    if (e.target.value === "default")
      filters = {
        from: dateFilters?.from * 1,
        to: dateFilters?.to * 1,
      };
    // const bookAppointments = await bookappointment.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);

    // setBookAppointmentList(bookAppointments?.data?.capOrders);
    // setStoreAllData(bookAppointments?.data?.capOrders);
    // setOrderDataByFilter(bookAppointments?.data?.capOrders);

    //=======Calling API for Status Filter Ends===========//
  };

  const clearFilter = () => {
    setStatusFilter(null);
    // setLeadStatus("")
    setPatientName("");

    // setDateFilters({});
    setDateFilters({
      from: DEFAULT_DATE_RANGE[0].unix(),
      to: DEFAULT_DATE_RANGE[1].unix(),
    });
    setSelectedDateRanges(DEFAULT_DATE_RANGE);
  };

  const convertToOrder = async (bookAppointmentData: any, customerDetails: any, bookAppointmentId: any) => {

    if (consultationDoctorData?.length === 0 || !consultationDoctorData?.[0]?.typeOfVisit) {
      setAlertMessage('Please select visit type before converting to order...!');
      setAlertMessageStatus(() => true);
      setViewPopupState(() => true);
      return;
    }

    setCapID(bookAppointmentId);
    setViewPopupState(false)
    const OrderSchema = JSON.parse(JSON.stringify(bookOrdersSchema));

    //  JSON.parse(JSON.stringify(OrderSchema))
    console.log(`OrderSchema-1111`, bookAppointmentData, OrderSchema)
    setBookAppointmentData(() => bookAppointmentData);
    try {
      setLoading(true);
      //Patient Info
      if (!customerDetails?.uhid) {
        localStorage.setItem("userPhoneNumber", customerDetails?.phone);
        setShow(true);
        setPhoneNumber(customerDetails?.phone);
        setUserUhid(customerDetails?.phone);
        setRegistrationType("newBookAppointment");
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
            OrderSchema.customerInfo.fullName = (userDetails?.appUserInfo?.title === undefined
              ? " "
              : userDetails?.appUserInfo?.title) +
              " " +
              (userDetails?.appUserInfo?.firstName === undefined
                ? " "
                : userDetails?.appUserInfo?.firstName) +
              " " +
              (userDetails?.appUserInfo?.middleName === undefined
                ? " "
                : userDetails?.appUserInfo?.middleName) +
              " " +
              (userDetails?.appUserInfo?.lastName === undefined
                ? " "
                : userDetails?.appUserInfo?.lastName),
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
            setRegistrationType("newBookAppointment");
            setShow(true);
            setLoading(false);
            return;
          }
        } else {
          localStorage.setItem("userUhid", customerDetails?.uhid);
          setUserUhid(customerDetails?.uhid);
          setRegistrationType("newBookAppointment");
          setShow(true);
          setLoading(false);
          return;
        }
      }
      const medexUserData = await usersService.getMedexUser(OrderSchema.customerInfo.medexUID);

      let selectedItemData: any
      if (getScopes?.length > 0) {
        let preferneces = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.USER_REGISTRATION_FEE)
        console.log("prefernecespreferneces", preferneces?.preferenceInfo)
        selectedItemData = await skuservice.getRegistrationFeeInfo(preferneces?.preferenceInfo?.skuDisplayId)
      }

      OrderSchema.orderId = null;
      OrderSchema.orderBillId = null;
      OrderSchema.orderDisplayId = "";
      OrderSchema.visitDisplayId = null;
      OrderSchema.visitId = "";
      OrderSchema.bookAppointmentId = bookAppointmentData?.bookAppointmentId
      //Employer Details
      OrderSchema.employerInfo.employeeId =
        bookAppointmentData?.employerInfo?.employeeId;
      OrderSchema.employerInfo.employerId =
        bookAppointmentData?.employerInfo?.employerId;
      OrderSchema.employerInfo.employerName =
        bookAppointmentData?.employerInfo?.employerName;
      let billingObject = {
        patientId: OrderSchema.customerInfo?.appUserId,
        patientDetails: [
          {
            patientName: "",
            mobileNo: OrderSchema?.customerInfo?.phone,
            emailId: OrderSchema?.customerInfo?.email,
            dobInEpoch: OrderSchema?.customerInfo?.dobInEpoch,
            gender: OrderSchema?.customerInfo?.gender,
            address: OrderSchema?.customerInfo?.address,
            medexUID: OrderSchema.customerInfo.medexUID,
            appUserId: OrderSchema.customerInfo.appUserId,
            appUserDisplayId: OrderSchema.customerInfo.appUserdisplayId,
            appUserInfo: OrderSchema.customerInfo.appUserInfo,
          },
        ],
        orderType: MedexOrderType?.RETAIL,
        employerInfo: OrderSchema.employerInfo,
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        registrationInfo: {
          registrationFee: Number(medexUserData?.registrationInfo?.registrationFee),
          registrationFeeRequired: medexUserData?.registrationInfo?.registrationFeeRequired,
          registrationFeeStatus: medexUserData?.registrationInfo?.registrationFeeStatus,
        },
        chargeHeadInfo: selectedItemData?.data?.sku?.chargeHeadInfo,
        skuGroup: selectedItemData?.data?.sku?.skuGroup,
        skuSubGroup: selectedItemData?.data?.sku?.skuSubGroup,
      };
      billingObject.patientDetails.map((details: any) => {
        if (details?.title === "Baby" && (details?.firstName === "" || details?.firstName)) {
          details.patientName = `Baby of ${medexUserData?.appUserInfo?.babyOf}}`
        }
        else {
          details.patientName = medexUserData?.appUserInfo?.middleName ? (medexUserData?.appUserInfo?.title + " " + medexUserData?.appUserInfo?.firstName + " " + medexUserData?.appUserInfo?.middleName + " " + medexUserData?.appUserInfo?.lastName) : medexUserData?.appUserInfo?.title + " " + medexUserData?.appUserInfo?.firstName + " " + medexUserData?.appUserInfo?.lastName
        }
      });
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      OrderSchema.visitId = visitdetails.data.ahllVisitId

      OrderSchema.facilityInfo.facilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
      OrderSchema.facilityInfo.facilityName = loggedInUser?.decodedTokenInfo?.facility?.facilityName;


      let targetFacilityInfo = {
        facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
      };
      let totalAmount = 0;
      let customerToPay = 0;

      const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
      let localSponshipAmount = 0;

      const booklineItems: any = []

      let taxTypes = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
      )?.preferenceInfo?.taxTypes;


      const careProviderInfo = {
        careProviderId: bookAppointmentData?.doctorInfo?.resourceId,
        careProviderName: bookAppointmentData?.doctorInfo?.doctorName,
        specialityInfo: {
          specialityId: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityId,
          specialityName: bookAppointmentData?.doctorInfo?.specialityInfo?.specialityName
        },
        visitType: consultationDoctorData?.[0]?.typeOfVisit,
      };

      console.log(bookAppointmentData, "bookAppointmentData-1111")
      totalAmount = Number(totalAmount);

      let lineItemsSchema = {
        agreementInfo: {},
        itemId: bookAppointmentData?.doctorInfo?.doctorId,
        itemName: bookAppointmentData?.doctorInfo?.doctorName,
        itemCode: bookAppointmentData?.doctorInfo?.doctorCode,
        itemDescription: bookAppointmentData?.doctorInfo?.description,
        itemType: Sku_Type?.CONSULTATION,
        serviceType: consultationDoctorData?.[0]?.serviceType,
        rateCardInfo: bookAppointmentData?.rateCardInfo,
        chargeHeadInfo: {
          chargeHeadId: bookAppointmentData?.selectedDoctorDetails?.chargeHeadInfo?.chargeHeadId,
          chargeHeadName:
            bookAppointmentData?.selectedDoctorDetails?.chargeHeadInfo?.chargeHeadName,
        },
        departmentInfo: consultationDoctorData?.[0]?.departmentInfo,
        inclusions: [],
        status: LineItemStatus.CREATED,
        cancelRequestRaised: false,
        // statusLog: [],
        unitPrice: Number(consultationDoctorData?.[0]?.visitCharge),
        quantity: 1,
        price: consultationDoctorData?.[0]?.visitCharge,
        group: {
          groupId: consultationDoctorData?.[0]?.skuGroup?.skuGroupId,
          groupName: consultationDoctorData?.[0]?.skuGroup?.skuGroupName,
          sacNumber: consultationDoctorData?.[0]?.skuGroup?.sacNumber,
        },
        subGroup: {
          subGroupId: consultationDoctorData?.[0]?.skuSubGroup?.skuSubGroupId,
          subGroupName: consultationDoctorData?.[0]?.skuSubGroup?.skuSubGroupName,
        },
        netValue:
          consultationDoctorData?.[0]?.visitCharge,
        targetFacilityInfo: targetFacilityInfo,

        totalAfterDiscount: consultationDoctorData?.[0]?.visitCharge,
        isDiscountApplicable: consultationDoctorData?.[0]?.isDiscountApplicable,
        taxAmounts: [],
        taxGroup: taxGroups,
        taxAfterDiscount: 0,
        taxAmount: 0,
        sponsorshipAmount: 0,
        priceAfterDiscount: Number(consultationDoctorData?.[0]?.visitCharge),
        careProviderInfo: careProviderInfo,
        discountInfo: {},
        taxGroupInfo: []
      };

      if (consultationDoctorData?.[0]?.isDiscountApplicable) {
        let objDiscountInfo = {
          isDiscountApplicable: true,
          discountType: DiscountType?.PERCENTAGE,
          discount: 0
        }
        lineItemsSchema.discountInfo = objDiscountInfo;
      }

      console.log("taxTypes", taxTypes)
      const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
        await getTaxAmount(lineItemsSchema, taxGroups, taxTypes);
      lineItemsSchema.taxAmounts = taxAmounts;

      const netValue = Number(
        (taxAfterDiscount
          ? taxAfterDiscount
          : taxAmount
            ? taxAmount
            : 0) + (consultationDoctorData?.[0]?.visitCharge ? consultationDoctorData?.[0]?.visitCharge : 0)
      );
      const netValueAfterDiscount =
        Number(taxAfterDiscount ? taxAfterDiscount : 0) + (consultationDoctorData?.[0]?.visitCharge === null ? 0 :
          Number(consultationDoctorData?.[0]?.visitCharge >= 0
            ? consultationDoctorData?.[0]?.visitCharge : 0));
      lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
      lineItemsSchema.taxAfterDiscount = taxAfterDiscount
        ? Number(taxAfterDiscount?.toFixed(2))
        : 0;
      lineItemsSchema.netValue = Number(netValue?.toFixed(2));
      lineItemsSchema.taxGroup = taxGroup;
      lineItemsSchema.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
      lineItemsSchema.taxGroupInfo = taxGroup;
      customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
      booklineItems.push({ ...lineItemsSchema });

      if (
        medexUserData?.registrationInfo?.registrationFeeRequired &&
        medexUserData?.registrationInfo?.registrationFeeStatus === "PENDING_PAYMENT"
      ) {
        lineItemsSchema.cancelRequestRaised = false,
          lineItemsSchema.group = {
            groupId: medexUserData?.skuGroup?.skuGroupId ? medexUserData?.skuGroup?.skuGroupId
              : selectedItemData?.data?.sku?.skuGroup?.skuGroupId ? selectedItemData?.data?.sku?.skuGroup?.skuGroupId : "",
            groupName: medexUserData?.skuGroup?.skuGroupName ? medexUserData?.skuGroup?.skuGroupName : selectedItemData?.data?.sku?.skuGroup?.skuGroupName ? selectedItemData?.data?.sku?.skuGroup?.skuGroupName : "",
            sacNumber: ""
          };
        lineItemsSchema.inclusions = [];
        lineItemsSchema.itemCode = "";
        lineItemsSchema.itemDescription = "Registration",
          lineItemsSchema.itemId = `regFee|${uuidv4()}`,
          lineItemsSchema.itemName = "Registration_Fee",
          lineItemsSchema.itemType = "Registration",

          lineItemsSchema.netValue = Number(
            medexUserData?.registrationInfo?.registrationFee
          );

        lineItemsSchema.price = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.quantity = 1;
        lineItemsSchema.rateCardInfo = {
          rateCardId: "",
          rateCardName: "",
        };

        lineItemsSchema.status = LineItemStatus.CREATED,

          lineItemsSchema.subGroup = {
            subGroupId: medexUserData?.skuSubGroup?.skuSubGroupId ? medexUserData?.skuSubGroup?.skuSubGroupId : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupId : "",
            subGroupName: medexUserData?.skuSubGroup?.skuSubGroupName ? medexUserData?.skuSubGroup?.skuSubGroupName : selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName ? selectedItemData?.data?.sku?.skuSubGroup?.skuSubGroupName : "",
          };
        lineItemsSchema.targetFacilityInfo = {
          facilityId: "",
          facilityName: "",
        };
        lineItemsSchema.taxAfterDiscount = 0;
        lineItemsSchema.taxAmount = 0;

        lineItemsSchema.totalAfterDiscount = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.unitPrice = Number(
          medexUserData?.registrationInfo?.registrationFee
        );
        lineItemsSchema.chargeHeadInfo = {
          chargeHeadId: medexUserData?.chargeHeadInfo?.chargeHeadId ? medexUserData?.chargeHeadInfo?.chargeHeadId : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadId : "",
          chargeHeadName: medexUserData?.chargeHeadInfo?.chargeHeadName ? medexUserData?.chargeHeadInfo?.chargeHeadName : selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName ? selectedItemData?.data?.sku?.chargeHeadInfo?.chargeHeadName : "",
        };
        lineItemsSchema.discountInfo = {},
          lineItemsSchema.taxGroupInfo = []

        console.log("lineItemsSchema333", lineItemsSchema)

        const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          await getTaxAmount(lineItemsSchema, taxGroups, taxTypes);
        lineItemsSchema.taxAmounts = taxAmounts;

        const netValue = Number(
          (taxAfterDiscount
            ? taxAfterDiscount
            : taxAmount
              ? taxAmount
              : 0) + (consultationDoctorData?.[0]?.visitCharge ? consultationDoctorData?.[0]?.visitCharge : 0)
        );
        const netValueAfterDiscount =
          Number(taxAfterDiscount ? taxAfterDiscount : 0) + (consultationDoctorData?.[0]?.visitCharge === null ? 0 :
            Number(consultationDoctorData?.[0]?.visitCharge >= 0
              ? consultationDoctorData?.[0]?.visitCharge : 0));
        lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
        lineItemsSchema.taxAfterDiscount = taxAfterDiscount
          ? Number(taxAfterDiscount?.toFixed(2))
          : 0;
        lineItemsSchema.netValue = Number(netValue?.toFixed(2));
        lineItemsSchema.taxGroup = taxGroup;
        lineItemsSchema.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
        customerToPay = Number(customerToPay) + Number(lineItemsSchema?.totalAfterDiscount);
        lineItemsSchema.taxGroupInfo = taxGroup;
        booklineItems.push({ ...lineItemsSchema });
      }

      let changeLog = {
        status: ordersSchema?.status,
        updatedBy: loggedInUser?.appuserId,
        emailId: loggedInUser?.email,
        updatedAt: moment(new Date()).unix(),
      }
      OrderSchema.changelog = [changeLog];
      OrderSchema.lineItems = booklineItems;
      OrderSchema.orderType = MedexOrderType.RETAIL;
      OrderSchema.employerToPay = 0;
      OrderSchema.customerToPay = customerToPay;
      OrderSchema.totalAmount = OrderSchema.totalAfterDiscount = Number(OrderSchema?.employerToPay) + Number(OrderSchema?.customerToPay);
      OrderSchema.taxAfterDiscount = 0;
      OrderSchema.dueAmount = customerToPay;
      console.log(`appointmentPackagesOrderSchema`, booklineItems, OrderSchema);
      OrderSchema.status = MedexOrderStatus.OPEN;

      try {
        await ordersService
          .createOrdersData({ ...OrderSchema })
          .then((res: any) => {
            console.log(`capordersService`, res);
            router.push(
              `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}//billing/retailBill?orderId=${res?.data?.orderId}`
            );
          });
      } catch (e) {
        alert(`something went wrong`);
      }
    } catch (e) {
      return e;
    }
    setLoading(false);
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

  useEffect(() => {
    list(Constants.FIRSTPAGE);
  }, [statusFilter, , dateFilters]);

  const list = async (action: any) => {
    console.log(action, "TheActionsData");
    getRequiredPageNumber(action);
    let filters: any = {
      from: dateFilters?.from * 1,
      to: dateFilters?.to * 1,
    };

    const bookAppointments = await bookappointment.getBookAppointmentDetailsBybookAppointmentId(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    console.log("bookAppointmentsbookAppointmentsbookAppointments", bookAppointments?.data?.appointmentDetails)
    setBookAppointmentList(bookAppointments?.data?.appointmentDetails);
    setStoreAllData(bookAppointments?.data?.appointmentDetails);
    setTotalAppointmentCount(bookAppointments?.data?.appointmentDetails);
  };

  const BillingKeys = [
    "customerInfo.fullName",
    "customerInfo.phone",
    "capOrderDisplayId",
    "customerInfo?.uhid",
  ];

  const filterOrderByAppointmentId = (e: any) => {
    let filterSearchKeys = BillingKeys;

    let tempOrdersArray = storeAllData;
    if (orderStatus.length === 0) {
      if (orderStatus.length !== 0) {
        tempOrdersArray = storeAllData?.filter((item: any) => {
          if (item.status == orderStatus) {
            return item;
          }
        });
      } else {
        tempOrdersArray = storeAllData;
      }
    }

    if (BillingKeys?.length) {
      filterSearchKeys = BillingKeys;
    }
    setPatientName(e.target.value);

    const usingFuse = new Fuse(tempOrdersArray, {
      // useExtendedSearch: true,
      keys: filterSearchKeys,
      includeMatches: true,
      shouldSort: true,
      includeScore: true,
      threshold: 0.6,
      location: 0,
      distance: 100,
      //  maxPatternLength: 32,
      minMatchCharLength: 4,
    });

    let result: any = usingFuse
      .search(`^${e.target.value}`)
      .map((search) => search.item);
    paginate(1);
    setBookAppointmentList(
      result.length ? result : storeAllData.length ? storeAllData : null
    );
    setOrderDataByFilter(
      result.length ? result : storeAllData.length ? storeAllData : null
    );
  };

  useEffect(() => {
    // list();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  console.log(capID, "thisCapId")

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
      <div className="flex flex-col h-screen overflow-scroll pb-16">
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
                onChange={(e: any) => addStatusFilter(e)}
                value={statusFilter}
                className="max-w-sm ml-2 h-10 lg:w-48 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
              >
                {" "}
                <option value={CapStatus.DEFAULT}>Filter By Status</option>
                <option value={CapStatus.CREATED}>Created</option>
                <option value={CapStatus.CONVERTED}>Converted</option>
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
                onChange={(e) => filterOrderByAppointmentId(e)}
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
            </div>
          </div>
        </div>
        <div className="px-2 py-5 sm:px-3 -mt-4">
          <div
            className="-my-2 -mx-3 overflow-x-auto"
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
                            {res?.bookAppointmentdisplayId ? res?.bookAppointmentdisplayId :res?.bookAppointmentDisplayId ? res?.bookAppointmentDisplayId : res?.bookAppointmentId ? res?.bookAppointmentId : "--"}
                          </td>
                          <td className="text-center px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.title + " " + res?.customerInfo?.firstName + " " + res?.customerInfo?.middleName + " " + res?.customerInfo?.lastName}
                          </td>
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
                            }
                          </td>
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

                              {/* <div
                                className="space-x-3 space-y-3"
                                onClick={() => {
                                  convertToOrder(res,res?.customerInfo);
                                }}
                              >
                                <div
                                  className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                  data-tip="Bill Details"
                                >
                                  <a
                                    href="#"
                                    className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                    title="Bill Details"
                                  >
                                    <svg
                                      xmlns="http://www.w3.org/2000/svg"
                                      className="h-6 w-6 hover:fill-slate-300 "
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                  </a>
                                </div>
                              </div> */}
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
          convertToOrder={convertToOrder}
          list={list}
        />
      </div>
      {phoneNumber || userUhid ? (
        <div>
          <SearchCommandPalette
            show={show}
            setShow={setShow}
            bookPhoneNumber={phoneNumber}
            userUhid={userUhid}
            registrationType={registrationType}
            bookAppointmentData={bookAppointmentData}
            convertToOrder={convertToOrder}
            noUserFound={noUserFound}
            setNoUserFound={setNoUserFound}
            capID={capID}
          />

        </div>
      ) : null}
    </>
  );

}
export default AppointmentDashboard;