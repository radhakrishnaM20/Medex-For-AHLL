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
import { ordersSchema } from "../../schemaFiles/orders";
import iamService from "../../services/iam.service";
import usersService from "../../services/users.service";
import sponsorsService from "../../services/sponsors.service";
import CapViewPopup from "./CapViewPopup";
import { SearchCommandPalette } from "../Home/SearchCommandPalette";
import { lineItemsSchema } from "../../schemaFiles/orderLineItems";
import {
  LineItemStatus,
  MedexOrderStatus,
  MedexOrderType,
} from "../../models/MedexOrder";
import { useRouter } from "next/router";
import Loader from "../Billing/Loader";
import { PREFERENCE_TYPES } from "../../constants";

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
    moment().startOf("day"),
    moment().endOf("day"),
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
  const [capAppointmentData, setCapAppointmentData] = useState();
  const [registrationType, setRegistrationType] = useState("");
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
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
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
    const capAppointments = await ordersService.appointmentsList(filters);
    setCapAppointmentList(capAppointments?.data?.capOrders);
    setStoreAllData(capAppointments?.data?.capOrders);
    setOrderDataByFilter(capAppointments?.data?.capOrders);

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

    const appointmentsData = await ordersService.appointmentsList(filters);
    setCapAppointmentList(appointmentsData?.data?.capOrders);
    setStoreAllData(appointmentsData?.data?.capOrders);
    setTotalAppointmentCount(appointmentsData?.data?.capOrders);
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
    setCapAppointmentList(
      result.length ? result : storeAllData.length ? storeAllData : null
    );
    setOrderDataByFilter(
      result.length ? result : storeAllData.length ? storeAllData : null
    );
  };

  useEffect(() => {
    // list();
  }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
  const OrderSchema = ordersSchema;
  console.log("ordersSchemaordersSchemaordersSchema", ordersSchema)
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

  const convertToOrder = async (capAppointment: any) => {
    setCapAppointmentData(()=>capAppointment);
    try {
      setLoading(true);
      //Patient Info
      if (
        capAppointment?.customerInfo?.uhid === null ||
        capAppointment?.customerInfo?.uhid === "undefined" ||
        capAppointment?.customerInfo?.uhid === undefined
      ) {
        console.log("coming in if of try", capAppointment?.customerInfo);
        setShow(true);
        setPhoneNumber(capAppointment?.customerInfo?.phone);
        setUserUhid(capAppointment?.customerInfo?.phone);
        setRegistrationType("capAppointment");
        setLoading(false);
        return;
      } else {
        const userUhidDetails = await usersService?.searchUserByUhid(
          capAppointment?.customerInfo?.uhid
        );
        console.log(`userUhidDetails`, userUhidDetails);

        if (userUhidDetails?.length > 0) {
          const userDetails = await usersService?.getUserByUHID(
            capAppointment?.customerInfo?.uhid
          );
          console.log(`userDetails`, userDetails);
          if (userDetails) {
            OrderSchema.customerInfo.address =
              userDetails?.appUserInfo?.temporaryAddress?.address;
            OrderSchema.customerInfo.appUserDisplayId =
              userDetails?.appUserDisplayId;
            OrderSchema.customerInfo.appUserId = userDetails?.appUserId;
            OrderSchema.customerInfo.dobInEpoch =
              userDetails?.appUserInfo?.dobInEpoch;
            OrderSchema.customerInfo.email =
              userDetails?.appUserInfo?.communication?.emailId;
            OrderSchema.customerInfo.fullName =
              userDetails?.appUserInfo?.fullName;
            OrderSchema.customerInfo.gender = userDetails?.appUserInfo?.gender;
            OrderSchema.customerInfo.medexUID = userDetails?.medexUID;
            OrderSchema.customerInfo.phone =
              userDetails?.appUserInfo?.mobileNumber;
            OrderSchema.facilityInfo.facilityId =
              userDetails?.facilityInfo?.facilityId;
            OrderSchema.facilityInfo.facilityName =
              userDetails?.facilityInfo?.facilityName;
          } else {
            // alert(`patient not available in our Db`);
          }
        } else {
          setUserUhid(capAppointment?.customerInfo?.uhid);
          setShow(true);
          setLoading(false);
          return;
        }
      }

      OrderSchema.orderId =null;  
      OrderSchema.orderBillId =null;   
      OrderSchema.orderDisplayId ="";
      OrderSchema.visitDisplayId =null;  
      OrderSchema.visitId ="";    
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
          ordersSchema?.customerInfo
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
      const visitdetails = await ordersService.PatientNewVisit(billingObject);
      OrderSchema.visitId = visitdetails.data.ahllVisitId
      //Aggrement Data
      let allAgreements;
      allAgreements = await sponsorsService.getAgreementBySponsorId(
        capAppointment?.employerInfo?.employerId
      );
      let agreementDetails = allAgreements?.data?.agreements?.find(
        (res: any) =>
          res?.agreementId === capAppointment?.agreementInfo?.agreementId
      );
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

      let appointmentPackages: any = [];
      const listPackages = await sponsorsService.getPackagesByAgreementId(
        agreementDetails?.agreementId
      );
      listPackages?.data?.agreement?.map((res: any) => {
        capAppointment?.packages?.map((e: any) => {
          console.log(`listPackages`, e?.packageId, res?.package?.skuId);

          if (e?.packageId === res?.package?.skuId) {
            // console.log(`listPackages`, appointmentPackages, e?.packageId == res?.packageId)
            appointmentPackages.push(res);
          }
        });
      });

      console.log("OrderSchema.agreementInfo.sponsorshipPercent", OrderSchema.agreementInfo.sponsorshipPercent)
      if (appointmentPackages?.length) {
        let caplineItems: any = [];
        console.log(`appointmentPackages`, appointmentPackages);
        let targetFacilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        };
        let totalAmount = 0;

        let agreementInfo = {
          aggrementId: OrderSchema?.agreementInfo?.agreementId,
          aggrementName: OrderSchema?.agreementInfo?.agreementName,
        };

        let inclusions: any = [];
        const taxGroups = (await iamService.getTaxGroups())?.data?.taxGroups;
        let localSponshipAmount = 0;

        appointmentPackages?.forEach((skuInclusion: any) => {
          for (let j = 0; j < skuInclusion?.package?.inclusions?.length; j++) {
            totalAmount = +Number(skuInclusion?.package?.skuPrice);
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
            inclusions.push(objInclusionsSchema);
          }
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
            totalAfterDiscount:(Number(OrderSchema?.agreementInfo?.sponsorshipPercent)/100)* (skuInclusion?.package?.skuPrice *
            (skuInclusion?.package?.quantity
              ? skuInclusion?.package?.quantity
              : 1)),
              taxAmounts:[],
              taxGroup:taxGroups,
              taxAfterDiscount:0,
              taxAmount:0,
              sponsorshipAmount:0,
          };
          caplineItems.push({...lineItemsSchema});

          //#region 

          // let taxTypes = getScopes?.find(
          //   (AllScopes: any) =>
          //     AllScopes?.preferenceType === PREFERENCE_TYPES?.TAX_TYPES
          // )?.preferenceInfo?.taxTypes;
          // console.log(taxTypes,"taxTypestaxTypestaxTypestaxTypes");
          //   (async () => {
          //     const { taxAmount, taxGroup, taxAfterDiscount, taxAmounts } =
          //       await getTaxAmount(skuInclusion?.package, taxGroups, taxTypes);
          //       console.log(`skuInclusion`, skuInclusion);
          //     const netValue = Number(
          //       (taxAfterDiscount
          //         ? taxAfterDiscount
          //         : taxAmount
          //           ? taxAmount
          //           : 0) + (skuInclusion?.price ? skuInclusion.price : 0)
          //     );
          //     console.log(taxAfterDiscount, skuInclusion?.priceAfterDiscount, skuInclusion?.price, skuInclusion?.quantity, "skuInclusion?.price * skuInclusion?.quantity")
          //     const netValueAfterDiscount =
          //       Number(taxAfterDiscount ? taxAfterDiscount : 0) + (skuInclusion?.priceAfterDiscount === null ? Number(skuInclusion?.price * skuInclusion?.quantity) :
          //         Number(skuInclusion?.priceAfterDiscount >= 0
          //           ? skuInclusion?.priceAfterDiscount : skuInclusion?.price * skuInclusion?.quantity))
          //     // : skuInclusion?.price
          //     //   ? skuInclusion?.price * skuInclusion?.quantity
          //     //   : 0);
          //     if (skuInclusion?.orderType === MedexOrderType.CORPORATE_AGREEMENT) {
          //       localSponshipAmount = skuInclusion?.sponsorshipInfo?.sponsorship
          //         ? netValue * (skuInclusion?.sponsorshipInfo?.sponsorship / 100)
          //         : skuInclusion?.employerToPay
          //           ? skuInclusion?.employerToPay
          //           : 0;
          //           lineItemsSchema.sponsorshipAmount = Number(localSponshipAmount?.toFixed(2))
          //         ? Number(localSponshipAmount?.toFixed(2))
          //         : localSponshipAmount;
          //     }
              
          //     lineItemsSchema.taxAmount = Number(taxAmount?.toFixed(2));
          //     lineItemsSchema.taxAfterDiscount = taxAfterDiscount
          //       ? Number(taxAfterDiscount?.toFixed(2))
          //       : 0;
          //       lineItemsSchema.netValue = Number(netValue?.toFixed(2));
          //     lineItemsSchema.taxGroup = taxGroup;
          //     lineItemsSchema.totalAfterDiscount = Number(netValueAfterDiscount?.toFixed(2));
          //     lineItemsSchema.taxAmounts = taxAmounts
          //     caplineItems.push({...lineItemsSchema});
          //   });

          //#endregion
        });
        OrderSchema.lineItems = caplineItems;
        OrderSchema.orderType = MedexOrderType.CORPORATE_AGREEMENT;
        OrderSchema.employerToPay = totalAmount;
        OrderSchema.totalAmount = totalAmount;

        console.log(`appointmentPackagesOrderSchema`,caplineItems, OrderSchema);
        if (Number(OrderSchema?.agreementInfo?.sponsorshipPercent) === 100) {
          OrderSchema.status = MedexOrderStatus.CLOSED;
        } else {
          OrderSchema.status = MedexOrderStatus.OPEN;
        }
        try {
           await ordersService
              .createOrdersData({...OrderSchema})
              .then((res: any) => {
                console.log(`capordersService`, res);
                router.push(
                  `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/corporatebill?orderId=${res?.data?.orderId}`
                );
              });
        } catch (e) {
          alert(`something went wrong`);
        }

      }
      console.log(`appointmentPackagesa`, appointmentPackages);

      // for ()
    } catch (e) {
      return e;
    }

    setLoading(false);
    // Aggreement = agreements?.filter((aggreement)=> )
  };

  const openViewPopup = (index: any) => {
    setViewIndex(index);
    setViewPopupState(true);
  };

  return (
    <>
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
                {capAppointmentList?.length >= 10 ? (
                  <div className="items-end ">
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
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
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
                        Aggrement Name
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
                            {/* {index +
                            (count.current - 1) * Constants.ITEMS_PER_PAGE +
                            1} */}
                            {(currentPage - 1) * postPerPage + (index + 1)}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.capAppointmentDisplayId}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.fullName}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.uhid}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">
                            {res?.customerInfo?.phone}
                          </td>
                          <td className="text-left px-3 py-4  text-sm text-gray-500">
                            {res?.employerInfo?.employerName}
                          </td>
                          <td className="text-left px-3 py-4  text-sm text-gray-500">
                            {res?.agreementInfo?.agreementName}
                          </td>
                          <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center">
                            <span
                              className={
                                res?.status === CapStatus.CREATED
                                  ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                  : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                              }
                            >
                              {res?.status}
                            </span>
                            <span
                              className="cursor-pointer"
                              onClick={() => openViewPopup(index)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={1.5}
                                stroke="currentColor"
                                className="w-6 h-6"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                                />
                              </svg>
                            </span>
                          </td>
                          {/* <td
                            onClick={() => convertToOrder(res)}
                            className="px-8 py-4 flex-nowrap text-center text-xs font-medium"
                          >
                            <ArrowCircleRightIcon />
                          </td> */}
                          <td className="text-left px-6 py-4 whitespace-nowrap text-left text-sm font-medium"
                          >
                            <div className="flex">

                              <div
                                className="space-x-3 space-y-3"
                                onClick={() => {
                                  convertToOrder(res);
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
          capAppointmentList={capAppointmentList}
          viewIndex={viewIndex}
        />
      </div>
      {phoneNumber || userUhid ? (
        <div>
          <SearchCommandPalette
            show={show}
            setShow={setShow}
            capPhoneNumber={phoneNumber}
            userUhid={userUhid}
            setUserUhid={setUserUhid}
            registrationType={registrationType}
            capAppointmentData={capAppointmentData}
          />
        </div>
      ) : null}
    </>
  );
};

export default CapDashboard;
