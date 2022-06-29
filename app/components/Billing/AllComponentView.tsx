
// @ts-nocheck

import CustomerInfo from "./CustomerInfo";
import jsPDF from "jspdf";
import Modal from "../Billing/Modal";
import Link from 'next/link';
import { Fragment, useState } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import { CheckIcon } from '@heroicons/react/outline'
import { ExclamationIcon } from '@heroicons/react/outline'



import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { dateHandlerfunction } from "./ReUsableFunctions";
import iamService from "../../services/iam.service";
import Router from "next/router";

import { date } from "yup";
import Reffered from "./Reffered";
import TransactionHistory from "./TransactionHistory";
import { EstimationInvoicePdf, EstimationInvoice } from "../InvoiceTemplates/templates"
import BillInfo from "./BillInfo";
import BillRetail from "./BillRetail";
import BillCoorporate from "./BillCoorporate";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import BillAddItem from "./BillAddItem";
import BillActionCenter from "./BillActionCenter";
import Message from "./Message";
import BillCustomerInfo from "./BillCustomerInfo";
import { ChevronRightIcon } from "@heroicons/react/outline";
import { CreditCardOutline } from "heroicons-react";
const initialValues = {
    clientType: "",
    refundMode: "",
    accountName: "",
    accountNo: "",
    ifsc: "",
  };
const AllComponentView = ({ disablePost, orderId, reOpenStatus }: any) => {
    const isCorporateNames = ["APOLLO", "IBM", "TCS", "HNG"];
    const current = new Date();
    let currentDate1 = ("0" + current.getDate()).slice(-2);
    let currentMonth = ("0" + (current.getMonth() + 1)).slice(-2);
    const currentDate = `${current.getFullYear()}-${currentMonth}-${currentDate1}`;
    const dateStr = currentDate;
    const date = new Date(dateStr);
    const timestampInMs = date.getTime();
    const unixTimestamp = Math.floor(timestampInMs / 1000);
    const router = useRouter();
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    const [blobUrl, setBlobUrl] = useState<any>();

    const [apiData, setApiData] = useState<any>([]);
    const [orderType, setOrderType] = useState<any>([]);
    const [showModal, setShowModal] = useState(false);
    const [open, setOpen] = useState(false);
      const[titleDataValue,setTitleDatavalue]=useState("")
    const [tableItemData, setTableItemData] = useState([]);
    const [getStatus, setGetStatus] = useState();
    const [cancelReason, setCancelReason] = useState("");
    const [patientDetails, setPatientDetails] = useState();
    const [itemPrice, setItemPrice] = useState("00");
    const [itemList, setItemList] = useState([]);
    const [paymentMode, setPaymentMode] = useState("unpaid");
    const [getPlanType, setPlanType] = useState("");
    const [planTypeId, setPlanId] = useState("");
    const [planName, setPlanName] = useState("");
    const [planNameId, setPlanNameId] = useState("");
    const [refferdId, setRefferdId] = useState(101);
    const [refferdName, setRefferdName] = useState("Self");
    const [refferdDoctor, setRefferdDocor] = useState("");
    const [refferdDoctorId, setRefferdDocorId] = useState("");
    const [facilityID, setFacilityID] = useState("");
    const [facilityName, setFacilityName] = useState(loggedInUser?.decodedTokenInfo?.facility?.facilityName);
    const [visitId, setVisitId] = useState();
    const [finalizedDate, setFinalizedDate] = useState("");
    // const [searchValue, setSearchValue] = useState();
    const [rateCardId, setRateCardId] = useState(null);
    const [rateCardName, setRateCardName] = useState("");
    const [userInfo, setUserInfo] = useState();
    const [rateCard, setRateCard] = useState([]);
    const [orderDate, setOrderDate] = useState("");
    const [rateCardData, setRateCardData] = useState();
    const [agreementLineItems, setAgreementLineItems] = useState();
    const [stateForRateCard, setStateForRateCard] = useState(false);
    const [patientId, setPatientId] = useState();
    const [itemsOfSelectedRateCard, setItemsOfSelectedRateCard] = useState("");
    const [employerDetails, setEmployerDetails] = useState();
    const [sponsorToPay, setSponserToPay] = useState(0);
    const [netAmountToPay, setNetAmountToPay] = useState(0);
    const [sponsorToPayInVisit, setSponsorToPayInVisit] = useState(0);
    const [netAmountToPayInVisit, setNetAmountToPayInVisit] = useState(0);
    const [transactionHistoryPayment, setTransactionHistoryPayment] = useState(0);
    const [corporateStatusFlag, setcorporateStatusFlag] = useState<boolean>();
    const [lineItemsSchema, setLineItemsSchema] = useState([])
    const [checkStatus, setCheckStatus] = useState(false)

    const [selectedEmployerDetails, setSelectedEmployerDetails] = useState({
        employeId: null,
        employeName: null,
    });
    const [selectedAgreementDetails, setSelectedAgreementDetails] = useState({
        agreementId: null,
        agreementName: null
    })
    const [refund, setRefund]=useState(0);
    const [isRetail, setIsRetail] = useState(() =>
        apiData?.employerInfo ? false : true
    );
    const [selectedEmployerSettings, setSelectedEmployerSettings] = useState<any>(
        []
    );
    const [selectedItemListAmount,setSelectedItemListAmount] = useState(0)

    const [partialAmount, setpartialAmount] = useState(0);
    // console.log(selectedEmployerDetails, "isCorporateNamesText");
    const itemsDataList: any = [];

    const [toggleReview, setReview] = useState(false)
    const [reason, setReason] = useState('');
    const [creditAt, setCreditAt] = useState(initialValues);
    //**************** Getting Query From The Router Params  ******************/

    const queryId: any = router.query?.visitId;
    let vistId: any;
    let objOrderId: any = router.query.orderId;

    // console.log(apiData, " api data in allview");

    //**************** getting Oder By Id and Visit Id function Starts ******************/
    // console.log(refferdDoctor, refferdName, "reffered doctor name");
    // console.log(objOrderId, loggedInUser?.decodedTokenInfo?.facility?.facilityId, "reffered doctor name");
    const getData = async () => {
        try {
            let medexOrder;

            if (router.query.orderId) {
                // setCheckStatus(false)
                const medexOrder = await AHLLBilling.getOrderByOrderId(
                    objOrderId,
                    loggedInUser?.decodedTokenInfo?.facility?.facilityId
                ).then((res) => res.data?.order);
                localStorage.setItem("orderId",objOrderId);
                setRefferdName(medexOrder?.referralInfo?.referrerType ? medexOrder?.referralInfo?.referrerType :"self")
                setRefferdDocor(medexOrder?.referralInfo?.referrerName ? medexOrder?.referralInfo?.referrerName :"")
                setApiData(medexOrder);
                setOrderType(medexOrder?.orderType);
                console.log(medexOrder,"response From All View(ORDER ID)")

                //===========================setting line items schema =================================//
                let lineItemsArray: any = [];
                for (let lop = 0; lop < medexOrder?.lineItems.length; lop++) {
                    const lineItemsSchema: any = {
                        itemId: medexOrder?.lineItems?.[lop]?.itemId,
                        itemName: medexOrder?.lineItems?.[lop]?.itemName,
                        price: medexOrder?.lineItems?.[lop]?.price,
                        quantity: medexOrder?.lineItems?.[lop]?.quantity,
                        remarks: medexOrder?.lineItems?.[lop]?.remarks,
                        isCancelled: medexOrder?.lineItems?.[lop]?.isCancelled,
                        unitPrice: medexOrder?.lineItems?.[lop]?.unitPrice,
                        group: {
                            groupName: medexOrder?.group?.groupName
                        },
                        subGroup: {
                            subGroupName: medexOrder?.subGroup?.subGroupName
                        }
                    }
                    lineItemsArray.push(lineItemsSchema);
                }
                setLineItemsSchema(lineItemsArray);

                let apiDataItemList = medexOrder?.lineItems;
                let settinSponsorToPay = medexOrder?.agreementInfo
                    ?.sponsorshipPercent
                    ? (medexOrder?.totalAmount *
                        medexOrder?.agreementInfo?.sponsorshipPercent) /
                    100
                    : 0;
                setSponserToPay(Math.round(settinSponsorToPay));
                setcorporateStatusFlag(
                    medexOrder?.agreementInfo?.AgreementId
                        ? true
                        : false
                );
                setRateCardId(medexOrder?.rateCardInfo?.rateCardId);
                setPatientId(medexOrder?.customerInfo?.appUserId);
                setGetStatus(medexOrder?.status);
                // setPlanType(GettingAxios.data.ahllOrder?.planType?.planName);
                // setVisitId(GettingAxios.data.ahllOrder.vistId);

                setPatientDetails(medexOrder?.customerInfo);
                setTableItemData(apiDataItemList ? apiDataItemList : []);

                for (var i = 0; i < tableItemData.length; i++) {
                    itemsDataList.push(tableItemData[i]);
                }

                // //**************** Date Handler Function From reUsble Function Component starts  ******************/
                // const dateHandler = await dateHandlerfunction(
                //     medexOrder?.ahllOrder
                // );
                // setOrderDate(dateHandler[0]);
                // setFinalizedDate(dateHandler[1]);
                //**************** Date Handler Function From reUsble Function Component Ends  ******************/

                let apiDataPtientDetais = medexOrder?.customerInfo;
                setItemList(apiDataItemList);
                setStateForRateCard(true);
                apiDataPtientDetais.map((patientDetails: any, idx: any) => {
                    // console.log(patientDetail, "PatientDetail");
                    setItemPrice(
                        apiDataItemList.reduce(function (accumulator: any, item: any) {
                            return (
                                Number(accumulator) + Number(item?.unitPrice) * item?.quantity
                            );
                        }, 0)
                    );
                });
            }
            if (queryId) {
                vistId = queryId;
                
                medexOrder = await AHLLBilling.getPDetailsByVisit(
                    queryId,
                    loggedInUser?.decodedTokenInfo?.facility?.facilityId
                );
                setOrderType(medexOrder?.data?.ahllVisit?.orderType);
                console.log(medexOrder,"response From All View(VISIT ID)")

                //**************** Date Handler Function From reUsble Function Component starts  ******************/
                const dateHandler = await dateHandlerfunction(
                    medexOrder?.ahllOrder
                );
                setOrderDate(dateHandler[0]);
                // setFinalizedDate(dateHandler[1]);
                //**************** Date Handler Function From reUsble Function Component Ends  ******************/
                setApiData(medexOrder?.data?.ahllVisit);
                setPatientId(medexOrder?.data?.ahllVisit.patientId);
                setGetStatus("open");
                setPlanType(medexOrder?.ahllVisit?.planType?.planName);
                setVisitId(queryId);
                setSelectedEmployerSettings(medexOrder?.data?.ahllVisit)
                let apiDataPtientDetais = medexOrder?.data?.ahllVisit?.patientDetails;
                console.log(apiDataPtientDetais, `apiDataPtientDetais`)
                apiDataPtientDetais.map((patientDetails: any, idx: any) => {
                    setPatientDetails(patientDetails);
                });
                let apiDataItemList = medexOrder?.ahllVisit.itemList;
                setTableItemData(apiDataItemList ? apiDataItemList : []);
                for (var i = 0; i < tableItemData.length; i++) {
                    itemsDataList.push(tableItemData[i]);
                }


                setItemList(apiDataItemList);


                setItemPrice(
                    apiDataItemList.reduce(function (accumulator: any, item: any) {
                        return Number(accumulator) + Number(item?.price * item?.quantity);
                    }, 0)
                );
            }
        } catch (error: any) {
            console.log(error.message);
        }
    };

    //getting transactionHistoyrPayment
    const getTrasactionHistoryPayment = () => {
        let transactionHistory = apiData?.payments
            ? apiData?.payments?.reduce(function (accumulator: any, item: any) {
                return Number(accumulator) + Number(item?.paymentAmount);
            }, 0) / 100
            : 0;
        setTransactionHistoryPayment(transactionHistory);
            let netAmountToPay = apiData?.agreementInfo?.sponsorshipPercent
            ? Number(itemPrice?itemPrice:apiData?.totalAmount) -
            (Number(itemPrice?itemPrice:apiData?.totalAmount) *
                Number(apiData?.agreementInfo?.sponsorshipPercent)) /
            100 -
            Number(transactionHistory)
            : Number(itemPrice?itemPrice:apiData?.totalAmount) - Number(transactionHistory);
        setNetAmountToPay(Math.round(netAmountToPay));
    };

    // console.log(netAmountToPay, "net amount to pay");

    //**************** getting Oder By Id and Visit Id function Ends ******************/

    //**************** getting User Facility ID  function Starts ******************/
    const cardDataHandler = async () => {
        const facilityIdFromLoggedInUser = await iamService.getFacilityByFacilityId(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId
        );

        // console.log(facilityIdFromLoggedInUser?.data, "facilityIdFromLoggedInUser");
        setRateCard(facilityIdFromLoggedInUser?.data?.facility?.rateCards);
    };

    const callEmployerService = async () => {
        const getEmployerDetail = await iamService.getEmployers();
        setEmployerDetails(getEmployerDetail?.data?.employers);
        // console.log(getEmployerDetail, "empllyer service called");
        // setEmployerDetails()
    };
    // console.log(patientDetails?.fullName, "full name in order id");

    //**************** getting User Facility ID  function Ends ******************/

    //**************** getting User App User ID  function Starts ******************/
    //**************** getting User App User ID  function StEndsarts ******************/
    useEffect(() => {
        getData();
        cardDataHandler();
        callEmployerService();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId]);
    // console.log(patientDetails?.appUserId, "patient id all view");
    useEffect(() => {
        setRateCardName(tableItemData[0]?.rateCard?.rateCardName);
    }, [stateForRateCard]);

    useEffect(() => {
        let settingSponsorToPayInVisit = itemPrice
            ? (itemPrice * selectedAgreementDetails?.sponsorshipPercent) / 100
            : 0;
        setSponsorToPayInVisit(
            settingSponsorToPayInVisit ? Math.round(settingSponsorToPayInVisit) : 0
        );
        let settingNetAmountInVisit = sponsorToPayInVisit
            ? itemPrice - sponsorToPayInVisit
            : itemPrice;
        setNetAmountToPayInVisit(Math.round(settingNetAmountInVisit));
    }, [itemPrice, sponsorToPayInVisit]);

    // console.log(itemPrice, "item price in visit");
    useEffect(() => {
        getTrasactionHistoryPayment();
    }, [itemPrice?itemPrice:apiData]);
    const canceRefund = () => {
        Router.push({
            pathname: "creditNote",
            query: { orderId },
        });
    };
    // console.log(lineItemsSchema, "line items schema")
    //**************** Creating Main API Schema for all Comonents  Starts ******************/
    let transactionStatus = false;
    if (visitId && apiData?.status) {
        transactionStatus = true;
    }
    const apiSchema = {
        clientId: loggedInUser?.appId,
        status: getStatus ? getStatus : "open",
        orderId: queryId ? null : router.query?.orderId,
        customerInfo: {
            medexUid: queryId ? apiData?.patientId : apiData?.customerInfo?.medexUid,
            appUserId: queryId
                ? apiData?.patientId
                : apiData?.customerInfo?.appUserId,
            appUserDisplayId: queryId
                ? apiData?.patientId
                : apiData?.customerInfo?.appUserDisplayId,
            fullName: queryId
                ? patientDetails?.patientName
                : apiData?.customerInfo?.fullName,
            age: queryId ? patientDetails?.age : apiData?.customerInfo?.age,
            gender: queryId ? patientDetails?.gender : apiData?.customerInfo?.gender,
            email: queryId ? patientDetails?.emailId : apiData?.customerInfo?.email,
            phone: queryId ? patientDetails?.mobileNo : apiData?.customerInfo?.phone,
            address: queryId
                ? patientDetails?.address
                : apiData?.customerInfo?.address,
            uhid: queryId ? patientDetails?.uhid : apiData?.customerInfo?.uhid,
        },
        facilityInfo: {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
        },
        referralInfo: {
            referrerId: refferdId,
            referrerType:refferdName,
            referrerName: refferdDoctor,
            referrerNameId: refferdDoctorId,
        },
        //patientId: apiData?.patientId,
        employerInfo: {
            employerId: selectedEmployerSettings?.employerInfo?.employerId,
            employerName: selectedEmployerSettings?.employerInfo?.employerName,
            employeeIdentityDocuments: selectedEmployerSettings?.documents ?selectedEmployerSettings?.documents: blobUrl ,
            employerAddress: selectedEmployerSettings?.address,
        },
        rateCardInfo: {
            rateCardId: rateCardId,
            rateCardName: rateCardName,
        },
        agreementInfo: {
            agreementId: selectedAgreementDetails?.agreementId,
            agreementName: selectedAgreementDetails?.agreementName,
            sponsorshipPercent: selectedAgreementDetails?.sponsorshipPercent,

        },
        lineItems: tableItemData,

        referredBy: {
          referredId: refferdId,
          referredby: refferdName,
          referrerDoctorId: refferdDoctorId,
          referrerDoctor: refferdDoctor,
        },
        // planType: {
        //   planTypeId: planTypeId,
        //   planType: getPlanType,
        //   planNameId: planNameId,
        //   planName: planName,
        // },
        totalAmount: (partialAmount || itemPrice) ? itemPrice : apiData?.totalAmount,
        //orderDate: orderDate,
        employerToPay: queryId ? sponsorToPayInVisit : sponsorToPay,
        customerToPay: queryId ? netAmountToPayInVisit : netAmountToPay,
        amountPaid: Number(transactionHistoryPayment) + Number(partialAmount),
        openInfo: {
            openedAt: queryId ? unixTimestamp : apiData?.openInfo?.openedAt,
            openedBy: "",
            description: "",
        },
        closedInfo: {
            closedAt: "",
            closedBy: "",
            description: "",
        },
        cancelInfo: {
            cancelledAt: "",
            cancelledBy: "",
            cancelReason: "",
            description: "",
        },
        supportedDocuments: [],
        orderType: apiData?.orderType
        
        //discountAmount: apiData?.discountAmount ? apiData?.discountAmount : 0,
        //couponDetails: "0",
        // patientDetails: [
        //   {
        //     patientName: patientDetails?.patientName,

        //     mobileNo: patientDetails?.mobileNo,
        //     emailId: patientDetails?.emailId,
        //     address: patientDetails?.address,
        //   },
        // ],

        //cancelReason: "",
        //reOpenReason: "",
        //finalizedDate: finalizedDate,
        //visitId: apiData?.visitId ? apiData?.visitId : queryId,
        // facilityId: facilityID
        //   ? facilityID
        //   : loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        //medexorderId: "",
    };
    console.log(apiSchema, "Main Api Data With All Data ")


    //**************** Creating Main API Schema for all Comonents  Starts ******************/
    const objPackageList: any = [];
    tableItemData?.map((items: any) => {
        const packageschema = {
            packageId: items?.itemId,
            packageName: items?.itemName,
            amountInPaise: items?.price * items?.quantity * 100,
        };
        objPackageList.push(packageschema);
    });
    const comOrderSchema = {
        merchantId: "GPuff1BvjdrgN8",
        packageList: objPackageList,
        redirectUrl: `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/billing/paymentsuccess`,
        userReferenceId: queryId
            ? apiData?.patientId
            : apiData?.customerInfo?.appUserId,
        extraInfo: partialAmount ? partialAmount * 100 : 0,
    };
    //**************** Updating Order Details  status Function  Starts ******************/
    const updateOrderDetails = () => {
        if (getStatus === "open") {
            if (visitId) {
                CreateOrdersData();
                // alert("Created successfully");
                setTitleDatavalue( "Created Successfully");
                setOpen(true);
            } else {
                // UpdateOrdersData();
                updateOpenOrder();
                // alert("Updated successfully");
                setTitleDatavalue("Updated Successfully");
                setOpen(true);
            }
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
          
                            // router.push("./openBill");

           
        }
        if (getStatus == "cancelled") {
            UpdateOrdersData();
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./openBill");
        }
        if (getStatus == "finalized") {
            UpdateOrdersData();
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            router.push("./openBill");        }
        if (getStatus == "closed") {
            createPaymentOrder();
            // alert("Updated successfully");
            setTitleDatavalue("Updated Successfully");
            setOpen(true);
            //router.push("./openBill");
        }
    };
    //**************** Updating Order Details status Function  Ends ******************/
    // console.log(lineItemsSchema, "line items schema in all view  ")
    //**************** Updating Order data by  status Function  starts ******************/
    const CreateOrdersData = () => {
        AHLLBilling.createOrdersData(apiSchema).then((res) => {
            if (res?.data?.status == "Success") {
                apiSchema.orderId = res?.data?.orderId;
                console.log(apiSchema.orderId, "apiSchema.orderId");
                localStorage.setItem("orderId", apiSchema.orderId);
                if (getStatus == "closed") {
                } else if (getStatus == "cancelled") {
                } else if (getStatus == "cancelled") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./openBill");
                } else if (getStatus == "finalized") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./openBill");
                }
            } else {
                // alert("something went wrong");
                setTitleDatavalue("Something went wrong");
                    setOpen(true);
            }
        });
    };
    const updateOpenOrder = () => {
        AHLLBilling.createOrdersData(apiSchema).then((res) => {
            if (res?.data?.status == "Success") {
                apiSchema.orderId = res?.data?.orderId;
                if (getStatus == "closed") {
                } else if (getStatus == "cancelled") {
                } else if (getStatus == "cancelled") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./openBill");
                } else if (getStatus == "finalized") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./openBill");
                }
            } else {
                // alert("something went wrong");
                setTitleDatavalue("Something went wrong");
                    setOpen(true);
            }
        });
    };
    const UpdateOrdersData = () => {
        AHLLBilling.updateOrdersData(apiSchema, apiSchema.orderId).then((res) => {
            if (res?.data?.status == "Success") {
                if (getStatus == "closed") {
                } else if (getStatus == "cancelled") {
                } else if (getStatus == "cancelled") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./cancelledBill");
                } else if (getStatus == "finalized") {
                    // alert("Updated successfully");
                    setTitleDatavalue("Updated Successfully");
                    setOpen(true);
                    router.push("./finalisedBill");
                }
            } else {
                // alert("something went wrong");
                setTitleDatavalue("something went wrong");
                    setOpen(true);
            }
        });
    };
    // console.log(titleData,"title data value")
    //**************** Updating Order data by  status Function  Ends ******************/

    //**************** Creating Payment OrderFunction  Starts ******************/
    const createPaymentOrder = async () => {
        queryId ? CreateOrdersData() : "";
        AHLLBilling.createPaymentsOrder(comOrderSchema).then((res) => {
            if (res?.data?.medexOrderId) {
                apiSchema.medexorderId = res?.data?.medexOrderId;
                localStorage.setItem("orderId", apiSchema?.orderId);
                //UpdateOrdersData();
                if (res?.data?.medexOrderId) {
                    let razorpayLink = AHLLBilling.connectRazorpaygateway(
                        res?.data?.medexOrderId,
                        queryId ? patientDetails?.mobileNo : apiData?.customerInfo?.phone,
                        queryId ? patientDetails?.emailId : apiData?.customerInfo?.email,
                        queryId ? apiData?.patientId : apiData?.customerInfo?.appUserId
                    );
                    // console.log(razorpayLink, "razorpayLink");
                    router.push(razorpayLink);
                }
            }
        });
    };


    //**************** Creating Payment OrderFunction  Ends ******************/
    // console.log(getStatus, "status in open bill");
    const updateHandler = async () => {
        if (getStatus == "cancelled" && cancelReason == "") {
            alert("Please say the reason for cancel");
            return;
        }

        if (queryId && itemPrice === 0) {
            alert("bill amount cant be zero");
            return;
        }
        if (tableItemData !== null && tableItemData.length === 0) {
            alert("Please add Service(s) against the order ...!");
            return;
        }
        if (tableItemData === null) {
            alert("Please add Service(s) against the order ...!");
            return;
        }
        updateOrderDetails();
    };
    const partialPayHandler = async () => {
        createPaymentOrder();
    };
    const partialAmountChange = async (e) => {
        setpartialAmount(e.target.value);
        if (e.target.value > netAmountToPay) {
            alert("you are paying more than the bill amount");

            e.target.value = netAmountToPay || netAmountToPayInVisit;
        }
        //   if (e.target.value > netAmountToPayInVisit) {
        //     alert("you are paying more than the bill amount");
        //     e.target.value = netAmountToPayInVisit;
        //   }
    };
    // console.log(netAmountToPayInVisit, "net amount to pay in visit");

    //**************** Map fuction to render on estimate Invoice Screen******************/
    // console.log(tableItemData, "itemData")
    console.log(apiData, "net amount to pay in visit");

    //**************** Map fuction to render on estimate Invoice Screen******************/


    const itemData = tableItemData.map((itemData: any, idx: any) => (
        `
		
    <tr key=${idx} class="min-height-20 center">
      <td>${idx + 1}</td>
      <td>${itemData.itemName}</td>
      <td>${itemData?.itemDescription}</td>
      <td>${itemData?.itemCode}</td>
      <td>${itemData?.quantity}</td>
      <td>${itemData?.unitPrice}</td>
      <td>${itemData?.price}</td>
      <td>0.00</td>
      <td>0.00</td>
      <td>0.00</td>
      <td> 0.00
           </td>
      <td>0.00</td>
      <td>${itemData?.price}</td>
    </tr>
    
    `
    ))

    console.log(orderDate, `tableItemDAta`)
    console.log(selectedAgreementDetails, `isCorporateNamesId`)
    //**************** Creating Estimate Invoice ******************/
    const invoiceGenerator = () => {

        const itemData = tableItemData.map((itemData: any, idx: any) => (
            `
              <tr key=${idx} style="width:100%; "  >
                <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; overflow: hidden; height:30px; 
                white-space: nowrap;  margin: 0.7em; font-weight:normal; padding-right:5em ">${idx + 1}</td>
                <td style=" font-size:10px; text-align:center; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; padding-right:5em; height:30px;" >${itemData?.group?.groupName}</td> 
                <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal;  margin: overflow: hidden; height:30px;
                 0.7em; padding-right:5em; width:30px; "  >${itemData?.itemName ? itemData?.itemName : ""}</td>
                <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: overflow: hidden; height:30px;
                 0.7em; padding-right:-4em" >${itemData?.unitPrice}</td>
                <td style=" font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; text-align:center; padding-right:4em; height:30px;" >${itemData?.quantity}</td>
                <td style="font-size:10px; font-family: Tahoma, sans-serif; font-weight:normal; margin: 0.7em; padding-right:4em; height:30px;" >${itemData?.price}</td>
              </tr>
            `
        ))


        // console.log(tableItemData, `itemData`)

        const bs64 = btoa(EstimationInvoicePdf(patientDetails, tableItemData, itemData, itemPrice, sponsorToPay, netAmountToPayInVisit));

        const content = atob(bs64);

        let doc = new jsPDF("p", "pt", "a4");
        var img = new Image();
        img.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAALoAAABICAYAAABBVO/jAAAgAElEQVR4nOyddVibWbf2F1J379TdO9Z2pu7u7lN3d8e1OBQnniAJgWARNAQN7u7aQl2nBdp8az9ApzPtzPQ9Z8573u9c/HFfaSF5sp+9f3vte215gAt8CfxRVwVSWMsQwSRbAWxj+8CLHBdozLWE19n3vqws266N5R4Dm+4Hqr2v9oEPj6XQWG6BsoS36eegMeM8vK9zgMa8G9BYzYBfM29CY5k1NNU4Q1O10/+IVFW2UFMnhbD7T2G9Ryjs8lHAyeBEyHn/AVIbmmCdKBZW+kTDqi9ohXc0zPOMhGvyDJAW1YB/QTWwUgrhql8k3AyMgjuoMwHRsNwnFhbxo+FoSBoYJpaBQUIpGOHrdUUenApNhj1iJax0FcEvnjLY6RUKWgkFcFaWAFciUiHs0VMILKsFUUEF7PCJgNlsKRwJjIFtrCA4LAyDZTQ/OI3fvy1QCcsFCljpHfVRywT43d4xYJpcCPcyy2CzJAW2ytJggyQVTuB3Kx6+ghvRObDEIxxW4/sX4/s3iOLAUFkIlsmlYJ5UAlYppbCSr4DbsVmw1z8GbDLLgVNSB8yi+8BACUrvg1/ZfRC1yL/8AXDyKuB8WAocC0+FVXR/2M8Pgd2cINiHnz+M9+WQg9eoegZulU+AhrIqfgomhY9B9PANHJHEw/7gJNgvCIOD/DBY5xMDp6TxwMopg6xf30JQfhnQ04vhVFg6aEelwWq+HHbxpHA9KhuuYD1cj8yEo8EpMN9LAet9Y8EgLgdMlblg8pX6DPJPQf/hngDG2fnDPpoVPA+dDqrQKdAY/APq+99LNqVPQ9wOrXe13l0bK2yg6T4TyGsb6G2g/38D+gwHAYyxC4L9NBt4rVgD7xUr4V3kqt9LsbpdQ8j05Ib0CyaNBLT7rDbQ20D//wv06Q7eFOzj7AJgP5cNTaU2CJEdqMpt4UNZiyoR2Jj18sagEaqG+O2uTQ94wxor7aCx0rYN9DbQ//8BvVXjrIVwVBQEOXVK+PA+BVQfkqjXD6ocaCgyPtYomfiyMWCIqiFk2sOG1CMWjYW6099mXh3YmHUV3j+iIeg320BvA/0/H3Si7+95w3AzTzCODIaHTcWgUmUi6HnQ9CgQGjIvLW1I2OXREDbzfqN4jKrBf6jqXdTa4qa4DfTG/CtHGvLvDGu8z0PQb7SB3gb6fzbolJVxxOhu5QXC+pcgSPIH1UMXeF9ujTbGDJoe8uBN1p1vGxKP7Xibr+fQEL9B3CCbkfdO8q2qMXxOXkPOjTO/5upptIHeBvp/POit8qx+CKs8w6G0whtU+XrQmKs3oyFln+ubXIMfGwv04G2RlUZj2qn2jbVOPRpLzWa/i97AbZRMaHwbt8umodJR/X8WdBu4XyduA70N9P8+6OKHT2GtMAriX9SBqrEIPrxK/qYhbHZVg2RMwzvFwqK3CQcDm2K3nGmsttvWmHJs1Lt8/W5NVTbLGiRjnzblXLvUVOOGUDr/Dwhhr3KAovooCL//uA30NtABLvLFn+maQAIbmaIZMxy8t8xyEq7/E23Qjkvf/EtA1FTmw+cQ9bAaVE0F8D5P71Jj4HBVk3SCqkk8Gl8nqt5Jp6oaQ3560hC/PaCp1umnxjKztQ3y5RmNlbSejdVsTFBZ/6jeY8L7oooLPk/fQFTt/TbQ20AHOCEI+UznhaHq0xyEwX0M2aq+xpw/VYc7rqqRFp5lt9MKFjvXPIHo+gpQ/ars0ajc6dcYOFLVFDwFNVXVJJuMmqhqItOP0ilPmsqslzYl7GA0Zl5a2Zh9Cxqzb/43deN3eo8qqk8F/6cv2kBvA70Z9CPeYZ/pjG+E+lhb/MdtNxXoMFWgzVBR/yavOozmV+rf+LubrqpuhuxardTCJfeqnkBoXQGongp6NybttWmUffeqUTZF9Z6ALh1PAf9ePFL1NmKJ94uEc4ffR8zc8z58BvxX9SF8GnyImAmN8vnQJJ/3UW/D50Hi47o20NtA/w30o96hn+msb7j6RDtvGQW1LlPV0ZD7ZqiNd1kHI+5b8n/QI2Kh2CrQx9c7NFV3A3bNjeSCRcaVTyG8NgtUmcegscjox4bEnZc/hM22bopZk9wYOv3Ze8lo1cvg2bFViuubmnJOLFPlHgZV3kHUoX9RB+FDzi9QVMAHJQKTVFpCKaeqHHZhniGrrYOgZ8/bQG8D/StA10Kgrzqqvnf2j7fIuT9kvINfIWjRmuHW+01q5P/48x6G7JqzyQVL7MufgTKNC6pSE1AlLIcHkb9Aw33nDqr8c8tV0T/HvwmekdGQeXuV6p2k/6sXcsi6nwR5DxL/JRXWKSHzYQ6EVD6GpPJaSGhRVk0dbOZHgLQN9DbQvwb0CXbeweq6LNXPTBn3uDRpq1FyMZlh+WWolRdX43dRHaXf8u/bNFU3A/b9m3HZ65jFTyA8Pw6UWXwQZmdjpeWDtDAOckt4Y1WJmw2V2UGDZQ/KwKe8Cmxzn4JD3uOvlj3KOf8x+FfXg6ISo3l5DULerKyaB7CFH94GehvoXwf6eFvvEHWEWTsyab0gKVPTIyEN6PEpsJPuvbEdgVqX8buo/lE4Asx28Q8Mr3vSMezxW3AreAmcwsf9jLPq52pnv5ppm1s3IzgrZKVNVsVc7cwnM82zaufQ8mp6uObWwNfKGcUqfADimvsQ2QZ6G+j/beuizVR10nJ7u4EnY/rlFMESur9/Dz3GazV99m+2RZfdEt2ZlFfva8rLvaVImxP/9EXvyEdP1cwTssAiIWv4FBt+RjstN1VXfU5DRwPPt10MOA0at10/THfyjTdMzBl8KzoDvkY3UHewIvwqakCCULeB3gb6PwI63KGrRtl4F530j7w6yNKzippt+VIk16Kr+hhzq7f5Rf241D1EbzXN5/Q2hhAuiRXgWVYNJsl5yzrq0l9TnyfWR5uuaq/DeHsqJm+D+5M3QH/w4i/l9uAlOKNY+O+Q+/UQXH0fgqrbInob6P8I6C1Qk2nEO27U1KIamWnRY3/iz1nUVGM3PdYjraiseSs5wbs763FUPS6anehxTAsbTgT5KhWkfFDBbkm8Lon61EiAr6u8ImiutS+BUffyLyF3vf8c+DUPwQ89eQjCHY7wSttAbwP9Hwed2BJd1m9Tin+I5BratHeGypx1+nE5K7rrMp6SkWDYbbtDwy4aw2YXbwgqrwffwhqwSiqY0zplqYkR/XJowqE7UemgFZPxRd2JTocbijTgFFVBcO0DiKqshmhUCP67DfQ20P8HQP8T4e/b36E1XY/N2meSXTp3vJ1P8YHAOF4vM0/VwOvWx4ZeNIFNznwIwkrzza8A89jsxdTogKBrYAe5IIs9flkWB5e+oIvSWEou6fkQitCKEWp5ZQ0oUG2gt4H+7wOdRPjrLqrTssQLvJLqb3sbcytJdB9o4flQA5PVobfsDg84awBbXAVQ/F4FRW8bwDY6fR5lgTApVbvlorokVR6/gfBd/4Lwd2CMET26/iFC/aAN9DbQ/5dAv+mi2i6KMWbmVo0eYuFZCLdcm20NWhLyOvC6zdHvdO6BIL8USpqawD69aO2t8JRD+0RRpru8FRb7fSKtbBNz59xLzAO7LyoXvAvL0Y/XtYHeBvo/AXrYZzrrG4GgC78MOpkxQajX8uWOnlV1Ayc7iJRww/WT1VKmqqsRp2ncLevdcw3s4W5GMRyVKhf2NeLW9TT1eDThnjB3nJ0wH21Owc+2nrdn2nrCH/WTjQcsd/UFxf16CK150AZ6G+j/ZtARcrXbbqrpLgF8i5TigVMdReLmSP6bZ++gx35rmJx3/LobS+OIIxNOhqdMGWTulQu3WjaIUWreEDZA19V+oK4rfKpv9Fyh8/V74JaeB1EP2kBvA/0fAv0YWpU/6hxal0l23lLQYqjINgCyQqpGQEZYJ9n7hu4NjBs21k7o3jpVqN4i4r+HWwvz2EVVg01lcrBMyR820V6YQD5HTUvqt0Cu2zyL842e271Bem7wqfppu8BiFx8IKq+GyPt1baC3gf7PgH5QEPqZTvqEa4yxFUaS5LIZSoQUoR9tw088IIkb+RM9yK4d+Z1eC7jaLZEaLcxqXrBQUnEfmBWPes1mSEPJNl41A3Zz8orX6mnEedXTmIvi/TrakG4xxpAGv4kOfW85gG1CJiQ+eQrhCG0b6G2g/yOgmwZGfCZLSaTaHjfv/XNMacbzzZn6CyxYBius2XrMjMKJmwUR+pokkus2700fcNe9apWDl9FCc6beCmuutlVi3iRRRb3GAm4Ij/LuLZZHA9+7ih5gvYvhd32zm4/2JlcfHS2xYpqOJApadSswEswjk0CG8MoR1DbQ20D/x0BnRCV+Jk5MMmiLguEoywdOckVwjO1HySQ6Y5G6dkuU16ap+pt5PDoUGLd8jRULjjGEoCeWQ+irt7DOI8IcbjirPu5dv+msWu8VrueQmD+9gx7zVXs9xqsu2rRX10OU++6EJcJt1K2wBLgWogRudjHE1D+iIG8DvQ30fwz0pFdvfqfEl68h7c1bSH31Sj3p+fP2ma9ftQt58BgbsgguhafvpqYPdegqTS23ZzNdAjYdDYoDrSA55OBnalUqOBSSdBlu095/hPy6s2ohR+plEp/Tziw2Z16zFWpZMJLGnbgarIQrqDNBMeCQkAXpz55BMtqW5MdPKCU+eaIW9/hJ+9jHTzrE33+gFo+QJz57CnGPH7eLefykY+KDevV0hD2t6j6k4mtx3UPYLogAyd+AvgUBWu8fBxs+V+d1orjBi72jh92Oyu4dUoIdqqgWuGnFOOJEg7YkFvRQF8VxHdf6K4es8Ikbcio8o9f/FOjbgxJgrW8MrMeO2aLua3zjhqwVxQ+2SCvu6Jhd/hnokQj67dg8WCWIhI2i2L4rfeOGbgtMGGiaWKxhm1oO1illYJtW/h8P+m53GdyJy4ObUVlwOzqb/K7XEmHM0K0ByoEmyjxNi8R8MP9KgbCo6nfyK6kBx/SiqZv5YaJV7rLgVTyp7Ko89ZBVaglcjcjYTvacd9RhvLkTk3mQW1wNPqU1YBefCWZpRXArNvOg5m23Xym/TqYbb7mqJjuKogMePusfXPYATBQZS1tB12wG/TgB/TyCw8RIzk3JxcaOhk0eUtiJuQLRVn7ourUeobIVXGmwkSLlqoMyA1ZyJfPXeYYELedIQm6EJNzmZxa3Y6cWAC+9EOxiM2E+UwyhD+r/FPTkt40wzFYII+x8YeS9z7Qdf5c80NwzfbtAbu6eXqjJSCmAuxFJsNVZALtoPrAXtdrFd81QW9/UbywFqcs8IhyNkso/AT3/HwH9TGQGrPeOhH7mHjDMRgDDrCndHGwtTB1q7Z1yJjh5pS4CvT04XX1naEbXLcHpPU9HF3SJf/qr2oEgJQwy5amPsPb2GGTlnTbBQRR9Qpo08nJ4OlxAmG4irMs9IhCk7P9I0NdiJ91M94MdODpvwTrYKVS0X8IJthho4ZU2zt436ag4fvRpZOeU7OsEbgjIbyoEj+xS2C2M1IXLDirKfly0V33nJEoyTyrocSk0dTtcc1YdCYi/WvheBYVNTRCYUwSHPENgPku2sZMu83XzOVNyxtRVNdjCI9cxu2xs1Ou34FNYBabRmUtaz5uqY5J6URJ7/DJCbpNVhCPJS7CKSoXdWGmT7wkBbjhCBy1XgDuulyivj+XZ6hXqdyEoGuCC3X7qZxfvqebSgkIslLmddBXpYIo997AkAaY6+EA4RvYvgZ7d9AHyPnwAI7xXuO4CarrMP+oclYTjfc6jBYqdlFma1th5rgcpYLaxCywwp8NiCzp8f5dxgLqXmy6qqU4BkUbJ5aCfWIoqgVsIwj8B+qmIdDgYEAMnxfEAV+wAtFxIfbiQHaVkhmu3X9zek7Jk6HPXfdAgK4H/AEt+0c8MiZhfeL/LMm4I3p+jOmi5ZZM26WzAbtzkrZi02z8eDvhFwzmRHJbywv5jQV/nrYC1GFgW2XvBPHoQLGRKO068JxQTJtvrM1UbBPIp23wVsNXn6wRZ7z58VAHCG/7wZZ/R1t6JrVOHBNpOuoyG64rMuTqxeeu3+EQ6yOufQezT1+CeXgBSBF0nPHFhf0N2XUe0Nd2N2O8177g1DTDlVWpFZ82yzSyFgPtPIP7ZSxDXPur5Mz2I3V2H/nqGa2CQpLpueEh1HUgJkE+fgqUiBS7K07AHR0B3fQb0NWJBD0PWKTW95t2Te3zk7tdkcQC3nHep6bEayIzOUnawn3VififjmCywQ796Ghvie0ffvwS9AC1W6OMXgFEb2umzoL0h+1OdwGu/J1Oii5hiH5fEHA27+GzQDo4HTMxhqSULMDGHGRacPer6HGpT2w+uQRKj5DLQS0Dvm14JWuHJ/wjoJxF0Yg2ZWaXQ35gNGtpuoKlLtyUjIpny3eOv3HE9OhcG2XgP66jPolanh1sLKixTijuzENZJDn4IOi2BjLA9TdyfbPeJmbBfnARrPULgWoACQQ//jwZ9nYs3LHPgwyZsu6XuYR0mO4iEhMuuxpw3W0mnFUXDLt+vE/hWPfooyYOnYJ9dvgITzg+tizoU7DdcVJsEkVbMvMreng8edZZUPwTXrHKwS0M7E5YMGGm/3+ITfvKoNP74PnH0TtPckn2imrpv9STR8Is4AYzj88C/uvno2y7/mM4recFbDBJzezik5kNEaQUoGxsg/dc34BibDiewMgzjc2GAMQf6GDK/CnSrhPxOJrE54FH1EE6EJFGgY34B0Q1vIePJY9jkGQY7PwE9C1WDsGsloXe76gAdjDh/DXpcFuzHyDrL1R9BZ8NKq89BN8aIfjO2EEIePAeDyDQ4izAfDknuup7uN+God8i0A8KIESZppXAey/BH0Lcj6PO5wdgJ4r/Zy5V8e8ZP/tMaZsCIizHZ7fdi9C3GEfFieBLAJRvQ1KNRoKth+xwMUG4Pf/ke3KqejRprxc+G607k7EC+S+mT7oFPGmGyg6863HZJINO/3Yx5T/cHxA1zza+G9Z6hg3SlMaNWe0b2N8Q62POVoLMR9MsYiM5FZ3bawAoce9wnfOYhd8mkY+L4/qeQA0cEnV35FFi1z8Gz/jW4VL/RuFf5qp30eSNZHYdjEWkdj/vKh5/0kY/Y4h/f9UJIwmegn0TQDeMyYasopudWN+HkNU6CSbsCYnos5YXg/fi5E+vc1QhBFyLofjGwi8D+FQLbpFxKdkTJuWqL2DJ66yrmNLdAaVdj7kvqUIUJt0JLkdbfIasEXDBKE9DvJhQMwaHkLJy2OrlXED7BEe3PMmbQ1oOyeNvdAVHsxa5++idCU6dbJBcCt+QxSOtegiVahkMBcWCXUayxRRCxfYdXiM0mH7nfdmG4YANXevtKZPp0fcyo13uFQx8jJnQ3ZP4N6DI/64ScTu7FNdQj8s6Fp/T7wUl0dLevnLVeGOG/RxhGn8eQnD4UEDv0U9Dz0KuHPXwGP7oFgroO/YugL2aJhZyUPPX9flEwnS6GOexgmEcLgGUWDJh2l7H7U9D10LY45dbiyPUGzGOz1Nfzw8+MvecjH2LKKxpj4Vk7ytIrcxZT6n7QP3rWjcj0j6D7FVbAgYCoEaNs+PfG2wmTRpp5VIyz8qobfJeX9a2Tv2QzP3xb5rNXIK99BBNt+aB+x8W2edaLqTopTVx3Q56+cwZTJu9kiO2EI2pnY96rWZzQ0J2CCO3Bppwu6lq0WGKx0N7UHQyM37bCPcxhiIVn8rc2guxBFnzlMl6w9RGJcsiXQPcva4bdrwV075Ja2CGMPDjZ0S90yF33vDGWng9Hm3uUjLfzVk53CzBxyqv4xvvBa7iGCeQGn8hJizwi/GawQqS3YrLPHgyM2YT5WshYK6/McZb8zBE23vKlbOlxj4LKdp+CflmR1W4bP+w45iJRw0w5JYNNOCWjbAWKZVzZqblMSTAZtboacd9sEUZN2uUXCztFMV8l4GYWUuJlFQIrvWBQL1PeQ9J4PQw5T+m5pd9+7+QX1uwJaaoT4rjd1zCyGCKIbtmVYJKQv6ydTvPelwVMSdAchsRbnXj06y4quOJEnU7qY8yp2+2rOCCsfA6hj95BUE093I7MHIO+S9xVn/krmZWBq07UWVPi6/ub8uo2C+R3tGNy1Hvq06GjLv1U66rrn4Ful5zfUfH8NRil5C/7xtwzswMZjcg1cSQi19fEMvYx4RWdCk7cTpLRvA8qCvYnGNV3Ev97y+WLoC/lyLzPBidq/swUa8xjyyjN5YRoLGdL1Re6inZQwLWAfie+EPjlDyHjTYMGlsmhgzbjPSkfVXckcJB6ueVCHgtSfzkidZXi6XMIQNA9c8qGj7QRpFFWEf3+R5H/k0bFvMcoNvuXBizrMrQccNPZtjWhPxyUsGohLdAVrjg0r2uQhTnSHlj/ve44xvfUde2tqcuIJhMDHQw573qa8J5RuQ3JQaiy0ag8DG1kgGNuVW9uaT2wih+g6sCjsBoEBZXAbxGZqDgYGHu7kxbjHbXt43bzZz+9t5/oEpn40btuW0VR0FXPdSFpT/KeLkacd90NOO8+fif5DLanxi23pmvy1Av57xpBUlAO7tllsIIfZdjujmsT9Vmy01W7uayd8B66mXDfkk5LrMs278hJezBS7/aN+irBGWxoorOo3QL5UTXt5kTnJ2d/f0l1fbtN3pFXqMLhzcxiiIMdi+vRi1WBc0YZGCsRdF3mx20Aato01RALj8hOhmxnTESV0HIt9PgvzVMr5ilfNYG45mHv8XY+UVQl4XXH2Arzh1rxWVPsfXy7G3Nfke9Rw5s8JlFev6tIhk56zFNUw34RdLQX9CA/yf3Hmuzi2il9jTh1VCVq0cgqblwvE57rSFtBDFmsIj/H3OCxfU7ZsuS3DRD58g1kvH0HS3HkQLCgvQG7Vc2g42d63/V88J1LQND3LgEB3ze/UppGEweMtPNJawadpvrOJVCqk1QG0gfPQC8u66RaS331NuY+HntPxJrsIrbAETGyg37zA5+mOPjkhdQ9HnBBkQULmDI7ch9kXWK4nTBhpTBaf51/3K2BlvyADnqstwSqcfa+ifTcqg6THEUkGW0BnaE6Ik7YuNY9bFMvU3fv/mYeT6mTXqbuz3pZCDyHm3LO9zNgdNbQocdRM2BkZRrbY5Q1P66bMcdllBVf2tGA3UAl1HgPVxUZm7xKHwCTrBkU1IAb5gUu6UWoYkq0zJIpXQ3Zr0lZEbTnU13ErluxjWayQ20xOJaR63TUZTRt8wrbNt1FBEMs3edq6LPetR7O6WbI/XW8nYDf2ZDjiNdJ12jZAfudk1/C7ejs/py0fDBTpC7T0KY3kbpQ12U2TbL3kQ6y8rae6ODro6HLeNt6DBNdRgvoXwc5BbpldjlYoJyLatp96xIgp3oq6rwk4XhE/XOwyir+CWF+QwqLX/DCNKNsillaGdinl4GJsmCpZgvo5PebveVGJ8QxGgglnJDEdVvADeVShcPGmk+TCEJrH6mdCUm4QEUsrNzh1t7x9hklI0lyZBGfCTulCbs66DKfkN8NvMt7YhyZ0quXIeswdY0/iehLWBKRT0V9u5/dgvjN0YWmWusbZWeXXtgVoYA9ATGa2FmN8BofSOf6iSEJ108v7aqPftk4CxPBoAToYsgFTf1PQWe/p+AgHYREoVt/0M2WqKjffN9YbxK7rEoIq3/a5Vsnv0QykiDkT27FZGw8EpoE69BLHg5Raiz3CBGoYRmx875f5xV5aq2XAnoYc5UaN5xUg808nt3LLJ5yJTYbZnFDMaeI7DDN2T+DROBhVvx846iUoWNtvD6CroY6EKTcsRsTre+dAwZ8a++bRb53goMo72JkltpcRyHgiKimpstIaN0+jUM/XT86tQupl7PiGGIPfaggpsVQbXYPvqKDdXsdf35TEgNH/Ju9LYGJCHOFg921aR/UcIRcy5bcPY/3tR4t6HFpApyUKi+ReiBB73sbz4tjLd1hqLn7XE0COn5vL0POy+MhiXvPBCpglIMIbHPKh4+2860g7TXE3KN6loto6k2ZEpazpAJqdMC2PiyOMzWJz1DrZMwDQ2UOJvI5x9vrMJpImxDQtyPoe0nZfL9O4Jpbjr24Em7F5czubMh+ThpyqJl7mV1h7Vivpw3gVv2o4yxaUBBpXLIqutwjVOdOfAFYYyJqmpCPoDdHikHmXsXOmaXdDwfiRW+5wjGysJJaPqqLPque/L7/Xff7xpFpQ8dYePgTkDX1GO8PS5PWuWSVwXKODEyi0+Becj4sp3IEV8purOEF751g7bmbemjSH0HXRdCxohZygr0MEwtGdTbi1hPIB5q6V3vWPBxhjYnuZCd/8K6sA2n9q07DrQXFpFHb6zAbtOMKZ7jm1WHiXUvlDsPv+QLCA+3QurRrtS6YF2BEakQ/+LynCfd5j9/0glgAbIA31IIYNvA0mkSipyyAkzLlTwNM3euIdZji5JdpX1gx16G0YppDaeUMelXN5EPBCTqa2swPpNxzmDL6Bq4Mtjh5zjkqidtilZw/31mZ3sshu/j7H12D1v7oKLzbz8zzCSnzYEt+/tXg+GEjrTzIFKMt+V4y6/JLQNyOS+Fp8I0lf0QnA042OdCCI1ghr6Cm+2avMNC446KO9UzNurTXZ73dIJBP/QWTahw9YQs3CHZ4Bp9Ra1npnmkvuL2NIYKNNBGsdvWB2/7hYB0SDeYyRbOkiuHHA6LXWqXkbTEKiR/inpk7bK8sacFiRuCRGa5IPFq0ThjwVnGllyfbCcgsEYLOfkfabrKdd+hOYUSHiwGRsF8YDnSM3hPtvMOpE2q69MdbOOLp9rEZHXuaut8n9dnblHc/uKKmv2FsOlpJLujGZUHph/cdx1rzkwkHXU0QdAGCTiD2+Rvhe8j7gJNXDn6ltbDRW25GRXOMtrNZ0hDnB08nWT54Oc750evhWwKVNq3+Cq2G0igup6sNgm6SWLC0HfGGWLjp9r7eO7zCNNawJTDLyRfWcaSw3Sus6xRbQRT5XDsD1lh3Bq8AACAASURBVFv0+BvGWgsyqSkiI86Tw4KwIafwxvd5y+GsNBG0I9JhtXvYRSpaYiUspAcYTXMQ7qaizpdAx96Pfpmx30e+WF2H8ZIANM3JT3IpLLnbfuztWjHZkI9+PB4t0zy62Ie6P2z0dQLF3oOSRNiH0fywJAn6mnuBOhXRuUTNoOP3/ejiH7pHkjh1kXfs+KXC2MktmrRSFD/2Ryffa2q6zWsCE50CJHMZEphxT7Aeh+VXzWCxGwbc5T3+xtzjyUC0FYPMPR5hh3lNWQgsxw/OfrLLQdHquopUuKTI+HYxV2bb/65H9kAz90ft9ZrvrXVL8xAE/UZo/LBR1i2gk+lF/O5tvrE7zoWmwX6/mBETbYXZpO1G2goLadlV3eeyggFut4COZcTvfrJRGDlmnzgB1nOlME7fGcYbuR0D8ugSvN7PdoLbW2m+sAEhX+cihP0sf6BllAAvv5KaVnTPrwIjZZ7GubDko+PtfUMHmblX9zDmvfzoufEaBPTlLIkWQgz9TLnNoJPzw1Z8zxkufh2WMYNgo7MQVt7zgqFmvFByb2hVHh9zD/pRxy9saGcjzltyD7NoAaHng5WdDwZEwTJuMOzwiYYzwcmaM2liLjXrQqYXMRndjcnoLlHMn2oP9fto2OgVAWCbnAcOqQV9p9r7pFCViw3RAROHXibclz0xu+2FvhkL8GvrfvOueswXevF5K3ildTik5C+jrAt++RwXf84allhzHQ8LJlTAZrQj29xlXWc7+0kp363LfLeaF3pwtI2Qiqy9jHkPdtC8++2m8amKX4FRfSV2ku8dRafI1mAyfbbQzc9yio3XHgr8L1kXjPwbuTK6hSJpBfrDF3Cbrpps7+u71j2000qsxxWeEbANy7LfPxZmuwWwqZEBI+FUJ/9jM+lS+JkmBvLa3dQdNIltMSTTjJyPyegqjlSgG5cLy/wTYW0AWhAicRpsEEbDT+bsrdSsC0aynxgyyQHsNCON6Js66aOPbd7Ihl6T/gYb8w12CGL9fsV7eIHfU6euw3z4raOPR1BuMVyWpx9HK/OuOQGlqzR0mG/Rb9eNsfJUdjBgPyR1PsTSK/9mSPzQUVbEurjZQsvW6a2+cTvOh2XAeVnCiO/sfbPJSDLS1gdBr+4+rwX0dlREJ6Dznmz3jZlwTJYKq9lSGKvnBBOM3E60brr7+R6CTkfQ3XxgtRMf7shTwS2/BpxyKsEZZZ9TNQwjqrLZyjVbT/T4r8dY8/MxmS4gZeqE11nOFmtNvCdoBl0PQdehq0ZYe/NnuUk6znQOgPWuQtiI3zHMnBdGOnIHPebjTY5ePx6lC8d0MeRQo/RcVz/vze6SDps9ZLAvMA62i2JhA1+uOZ8lY5DfE+uy1Tt60m78+S7fL2uPKA72+cfDEDN3mOkaCCCqqodbMVmbcUh/R3lS9GtwzalFzs2vZAaDdAIqgXBVbRHF2HqWPCDz44vbtcw8jLcRhG72CtFAKwHrg7NgjXsobOOHdxtt4ZlIft8Rk5HrocmLJ1oL4kmDdjFgvbFOK5honZIHR6Lz4KBECbY4VG3yCL5FdQxs4KWMwDs/O/rs/KuIvpQtY+8LiJmjrs96QRKlGc7+MZZJ+b0vRqTCsqA00E+vBHHdK5hs7yNrHinoqkvyzE3W6eVgllICNhnlMMTGGxCcL86j05NyNY4GJ8MyvwRYG5QCq/gKWGHFghnm7I/z6NPpEumVyGxYy5UtQ2/+jEAwwcEvZQZTury3ueeyPmYey791C1pxyD9qwR4PyeJN7IA1p/0VEz3yK4Z8Y+ZRTTpsbzOvhz85+eoPNPdcrZVSNIEem9ylvyGLGg2HWgnyr0rjhw23IBH9N9C3iRD08Aw4LVWOmHrPJ5t4dAI6M7e2x0aPT61LM+jbfGImHJUi6CwpjNd3gYnG9BPNT3j4A+jOAriB6Zp1RCKYhynBTp4IazhScxJIyLUW0AMiJlh7HZzGDlsqLK7sfjow9gThpqMuXbWY7n9pyF029DZmfQK6AEEXd5zjEoDXF8ImmvAj6Gpabo9v+EX86CRP7N/FiExGuJIENfFQQEyXzRiRL+U+hm0BSrJC3H6qo6+YtPlvsy5fTjz3YhTHUQ5G2QgArjnAPAxowMyv0lzIlrlSSZY2mSrzTzSIzdC+o0g1vKNIMbyFr4Yx6dprPYL91ciUGUbvQeaeecbKvIEWycVzNFsWlroYcF7cjs+cQib210kzsFdFweWY7LnttJsfWjTYzLPEKTG3x0K3ADcCEVoN1Wa+/MoejLi7QrNgizQJroQnd5lNF8tJdMNh8MPRoJjFw8zc9/5pRMdOt4Ad7O1T9qD3YEvPIgJFB7Qw9tnl88kK3hosx85AJZilFU7oZeJO+d0eRtyHgTVPxuc2vIe0Nw1QgtZmgrM/enTGny8YxWZQCxkr+JGwFCFfYcn83YIRemqxcVIJGCgLRqLNKCfATXbwK9zhqxi4FJ3bzqg8OBuZBSZxWYtm2Hh5/2jjKcKRaPNavnxRB33WG3If05jBDMf8aqDllIFWcjFaufjRgyz4paQcaGnyXLJKBk13CwC4fM+2eZaLRHS0Lliu88GJIzGi55Cp1En2onz9xOL28519oYceTV3jvwD6KozoRpFpwMVITs8sA35+tQYGEDm5r75Yf4z88ul+ZbWgm14Kd9A/7/aPoWaONLCDH5bEnDfNLoXx94Rz1ang+degd9ChP17k6D3dJSZVfYSVII8ECcwnXl+UJUxf6BEKl7IfwhEMNPTc0rF9jDj11AyOMef1DoF84i++Ctjr87l+QY2y9mreMnHLuRl0q+TCEWgjaiiYtGjvT4Ukbs1/8xpSn7+AlOfPIQlfc1+9Ap+iqvHdDXlPqIh/m/bhQljqWtv0kmmarc9gxCg9zJqfiKDPWytJH7JJELF0lJ0wk5oxwQbY5h1mkfT6Ldhklq1pr0WjonE3Q079Op7s4O6wrKGbJQlTfqYH0ahV2Ruuqh9cAlKci2o0uugzjpHKagX9qjQW4KbTx2R0AUMqSqx7on5KHHe7df4ZE8GM/YGxyzYEZw3BEWbuSFt+NDXViUPuQl64nV5ymYYOgmmUWgGrhVHQwZAF7Qz+ZgtAiBIWWLBhKUL+xy0AU50DJE65NZDx6zu11Xy5JwFCA+/7B0eh3+no3O+s6xv6YIdbhg2ZT83t42e2i+I2bvYKX9Bel/krqYshtqJQ/8evhrxWoXPMKBs33k4opGwh1msvE16pd93j7w/JlGrDTLm25PME9B1+cTvOhqXBOvfQUSMtvfLIdb6x8KqZ7SFfOM7Kc2RvfXo7dT2G8l8FfYWDF1raXJDefwJ+lfUQUf9UbQ5DEkHK3lmP+at2Yt7h51jOsFdve05zCzzd14RHzcqROjsjTzVMVqk0F3Bks/Fnfwt6NwPm477arjNM43PghDTRlKzukp+PthEkLXAPmXs+s+6b/ZLE6T84Y3bcchCIRPTt3opJJHLv8f1c270jQUOHBu10ab+BfjpIeYFatMFC9rzrUcsuf9ArqPYRtSc8su4hpdgXCD5Gvp9oQVHUggO+fzFT6mWbVryQsi7YqP3NPX/tYcJrJKB1MeK81NBpWTDB94+14qcGlj8YnvXmHSS+boBdfgojzVuuTa0JbjcjziscYqkITWDtbcKrMUjMnXMuKhPghtNFqnOh/9zuHeF7SRxDlu33wZ3mRaHZbkGyyPuP2yc+fdEFs39/tVstCy/aGL2NuVgO+vvWRZgZzqLIa9E5w85ghD0VmQvX40tgnFMQelkaaOixW3Wq9bTUAkaQn1NCtqY1Rq0beOtzTd1gsSULozoTfjRj/UIllvh93zkHhugnloPkwUtwKar+oReZz6emIGkk+rxC+OowSjVQCyDYkEs8wryciurgXm7FoEHmOAKQ9+J3DrfyrJvh6Fvci6xGt0yVNv8hBvqHyfbeVQcCYqZsE0ZaUe2F8O70i9t1HkFfyJL0G2jmmdqcY1HTvU3DjOjiHjpuPfGz8VQUNOK+3CyMnnhYkgwrMXEeo+MM4wxop1r/sMN0O77WZhomouihlzrwwV6eAJKMXBClZIMMX/d4heo3j/rYvobstz86+pSNteHXNttKWss5YAa1eWyjV+iNOfTA7xHyBlIHQy35wp9cg9Cj+8M6Zx/Y4OILg+/yqBNsGMief6PnNjP61TuQPX4xtr8Jt4gKBtjBMei8HWDhVU9mjFrvmdp7Zchp3CKQT96FEZ1s7fhUhwJjYTCxeNquCDr9N9Cxd9PG3eVljDXlZu71jzbyKK8Fn/IaiHhQD1EIe3BNHXiU3Qfh/WdwXBK/j7x3nLl7BnrnMO3I1F866rM/kBv90V4YfTY4fs9kW2EMFvZNJwO2aoip++OZtCAf54yyycrHZIR4A/Inr4Bbfl/jdHjKkSn2vjHDzD2ekVUvTHzfj7H0rJhLF3uZpJfMuJtSAONMmTDJyn3vOEvPrLF3uVlnA6PN9cMTYKwJex3+LGWMCSd7Lz/c1j4pr2P6y9egr8zpOc5GYIRJU8aAu7xfO2K0GnDX/d0YS6+c5bwQmwuhiUPOyzPhXHQ+XIzJh2PhmTDCTgid9ZmAnbNVpzsZsD6QU1TLWRIft8ScdveUWXBLHA2Lzemw1o4H6+9xYY4Vdy8mY6oOxO65BMj2BiSAV9lDYJXfh71BsSum2Akz1FpXaKmdoC6qnobs11gOOqu4tr9L5VPgPntHZlx+GWTKraM64yUH6r2aOLIu4wW7bfGNtOtARhf8bA9DjmqrMHL6VkHE3fa3yUohU4UJ1069mFyIuP8YzsqUl3vo0F9R0CG4CHpof316T0x04zvgqNvXlPdil1/0xNOhybABk/9JBi4wxYR+kroHHJHn2Avu7KCLYAvNl9pMZSBWQHhmHgSl5kBAcjZYRqV8gx5ZRk1Hktztkj3VyUdbeWWt4QVfG08W0KjVUlfVDLcgy/m0wG87GTDftEffPs5GKJhHk3RcgEnhNro/7GAEwBgLD3l7smJtxH460pg50zQpD9Ia38MdZd6CCTbeGVT0JtH9qjMVMGbRA2OnufoXku3dvU2473b5Rk8+EBBLTTQQ7UMdEydg0hoB3QyZoK7j9nvQrwiCh57khww/xg0awcsq7MwvLAdeXglIqh5A7KPHIMKGu4GR9U5sNhjE57Q7w5cOP406zxcP1Y9IXdO+5RF1vXVpoUvc/OB6WHJPTFYWLRTErN/Kj5htklCgGVL7DOT3n34E3aWwEnxxWLyjSO+92SN43lwP+do57JBVh0Xy78iJGWZZHZAbv4754xWhtOsZvmzEMU/JCPuo5N6sxAw47inpfEYgG3bUXTzKNFTZ1yu7VC0DQb8RlQGYb8DRgKjha/kRS+d5Rq6bzxIvP+qnGGWQVAAnpXHQCvql2ALYidFtrlc4LPWJgqWYK7RoxCJ+5MYZvPBtGC1nBBZUqwnyKsEzuxyuiSJgl4sA9uHwu4MdNHiRd/TmOR7yzXvEiT9vEcViIxWCWVYZnI1IgYvhycMXufodPuKvsD8YFE0/5KfQXcUNXuJcUK3OKqoF54onwHz0BrzRGuz3iZx5UBSpvT8winEsQGG23it8nWlClia/tAqW8EI3HeCJrx3zle/f6h/bfQ3ajzkekVsW8RWbr8gzB5knFIAfttG9xBzNZZ7ypbv54UenOfsf+87Bd/5GQYTmEi/5nLme8i2rfWNWXQhP6XodvfdpaTy1i3Cfd/iIeXzFprmekdtOBcaM0wmOhztYR6bhSbAQo+4ibE97RRLI0nLgrjwJjkuVvdd7hO7f7xN+71BglOsSRuDZPcKIcVbRGbAVI+wOD9nZ7RzxtX0B8d+fCknthvW4drZnxLad/srpZ4PT1U8EJcJRDykc85SSPeaz5nhGbV0hUKzaIYzstRXthuLFr9R+pdPBCcM3sCXH9/nKHfd6h9476Be93zG1oM+58JRJM7jhW1f6RK05K0vuej44BVp1BUe2gwHxZBMgqKE319Sl/R708/xgOOguhX2sAHBLywN+EZkzLaWOrxHQ/Srug3ZcDugn5IFObBYc4gXBfk4AGESR/d9Fi5s9OlPVT58uH3+X3emsJB5muYpgEyaCGz3RVkVng7jqCUQ++A10VwTdvaIeLmF0WcUWw2r/RJjHDYPdWPmmSYXgVnKfAv0cXwynvcRw2EMC+7hBYB2ZBDRlOuznBlI/+4UdCPrYOB5ZJUBAv4mgz2NKMCGJoDburw1Mhp8xgftFGAG38R4+Bf0i6kRULuwMx8Q54vfaHpoO6yWpoJtYBGHlDyGwpA7Cqp+CWUQybLH3gD0I+x6ss+04ImyQpsH5mAK4HFcIc5jBsA/v/zLWzSFxPOzzDIaAknLwqazW9M4tgU0eeH8ZpdTGKacW0NnFtXBEpAB+ThF4lVdq+hWWwTlZImhFpQE9rxTI/nFORDzYx6TBFhw1VvgqsW7TYWtwOlyPIsfJ8rF+68AaR52NAUpwic+CnfxwmO4mhqNhqbBDmgIb0Zfvxfu6FJEGl8OxE4Ylw8XgJDgfkgibgtOo39+Up4NVTAZY4uc3eYaA5k1nwBEJTojk4BSVDBaKFDgYFAdXQ5Ow0+eDsKxS/SR2/M2eoWAkT4X12NbWEQlgGxINZ0NT4RoGkq0y/Dl+/8mIHNCKLYJr8mw4yBMDdlwqwdwckgV7QzPhNEJ6JToXlL824oj4gOypAW0cQXm5xWrcjBxwTSuEezjCX4hMh9XiFNiN7z8jS8ZRrFkXEPTDCHlnjOTQAvl/C3TtmEw4gJDrRqSCW041GCeQLQDNyehAA6Z8uAG90zRrd5jl5g8bJOlfDfoKkRLmckL/UdDX8OWwCjvQl0AnYF5CbUIwlmLyskwU8zstFkbDbI9IuIBwBBbWgCCvCkQI510EnUC+n8hDhpCn4OdjYa1PLKA9gB5Ysf0NmLDTLwqOSBJIxARaWi44ZRaAS1IOHBZFgU1GCbALqoBW8RjYzxqAjfd6yDcS6Fj3tIISanPdCbHyI+hkDtkpJAYsIrGTYXlX+sbDuiCEV5IC1xXZZAcp0LJLQScyBdZguS8GxcJCRhBMcfQjW11hO45aa4OSYFdoGlxsAf0CwnpOooQzUiWsw+usDUqG6+GpYILfqRObBnOx/eCKPfQ05sIZ/0g47SeHK5JYak/5OfyMW2o2sPJLqH3zn4JuHBIHJhIFnCIRNjoPNoqTYTVG8WNhWRToR8VJsJwtgYEmbAxsobBIGAursMxbcUTd5R8HgupHIKh9DJiLwPUABTqLYrBVpsElmRIuhyXBfuxoawISYVsIgo7fcTY4Fc6RiB6SQj1hDu78Bvm/BHocgh5Q+YCyLbrKXNDGiK6DFeWcVYmNV042dX0EfYAhUz7KkNFpmD4NhhmzYbMk7T8W9GvKYpiLFa2m4wLt9WifSV3LjZp/XUALAOeEHLCITqdkr8yBvVhXi+29YAUzCH7EpG6ElScms66Y5dOhpx4D+qAGIyBHELALkZlwNSgaLgVGgVFwHATlloEwoxB80vOBmVMGVvnVwCmshgMIOjMjH+iFXwbdOTgaLNE6bPDHjimMh5WBCDXCeRuj4EnsUPPpQbAI73sZS0Lm2VGu0NeYA0PvusNijwjskKmwJyydAv0SRvPzfwB9NY58F8NS4CbWrzaCjtaT2qdPQD+LoFOwo44ERMN5WTww0Mpwi8qoR6Osdw8BI7RqZN3E6E9APyXPhRMYFEgHXMGRwkBTLpk5I/P80EXLCTqjNG/ZQz8jBtzLq8ARIRluBkbDFcwT1mKCDDcdqY13Yyzc4ZgoEvYGxsMp9OensUMcx38fC0XQhaFUAvovgy5D0KMfPgIm+lPz5CKwTCkCq9RicELIyYauPwN9hCE2NAK0GaPOVrQP/2mgX8YoOAchV9dxxaGO8SV1xQRqGNx0HrGYEdTXNTGXGtKJHJXZsBCvP8iKDyNsBDDahg/j7Lx7amjTh2vq0Ich6F37IuhDTJpBv6TI0tQKjvvxlix2s3lYwqTA3NJ2vllFEJhdAvbJBXAtKApM4xBA7AQW0angkFsMnjmFcDQwDvOXVKAh6Dt8Y8A+Qgmm+P3ng5VwCO0GiciXorPgJA7hi1liWMaWflQ7HFnUdGjQH8swwtwTYfeAubxwKqpfjEjH62bAVQxWpzA6HsPovwatwGHsBJciEuEqdiaM6OoIen8EfQSCPhhBb3emBfaTfiiEyiQ2HcxjU7E8sXAOO7ExBsCjsiRqcclEHPk70NdhPWzDDroEIV+EWsmRdUDQh2D0HdFBh/ZND11X9e66rjgaIqS3HGAyOoIVrj6w2M4Tht25B+N0HKE7Bk9MSGGctRecE4bAcS8pHEUd88K2Rpt2CG3QUe8QDDjOn4KuiaAPQdBHIOh9/xJ0Tn4V2KaWgmNGOTi0iED+d6CjhYHxFh4wCXugTmwOhN5/DvGPXkDWq3f/66BfisqGfhZeoIlAdjRgfUn7NPSYZXDLrQKjpIsLJnmWxLuiHBD0RQjTUBtvGH3Pp1W6GrqMCg1dZkV3A+buPniNdV4KOCFL/QbL4tPfiP2gnx7rzbR7wqzzMuV3JxCuY/7RcDokGXTDEuBGuBLuyBPBGCHbgV7dCu/bPr8GrDHae+RXwA60QWcQ7rvxOWCAwF+LSQYzRSKYp+TDL9JEWMwkoEtaQW+PoPdG0Psg6J1G4n0OMubBd84BsBi9PQFdPyYbbuIrPbcKpLXPgVH8EO1NGoKKZUF7pB2b3nsBI8gHrjtV9DBxzz7rFzXqDJYBX+Ekjjx7pfg+eQrckkbD9ehk0A+PB1O0tddic0EXO5AxRuHTIakU6Jswiq/CEWk+QwwLcPRbyJTCck7InIF33dEeuFW002OEd9Ol9+iKkZeoCxkR7zjBiNt2MFzrHrVNYbKBi0Y3PVpPBL0Pgt71LEbu48jscb4MTqB+EUTAAawHUp6lPAnVIdSxs6vrMUdiO+bDLdeKOQwJ94ugCzAhcssuA7vUso9g/1F/BTrRUOyF/bWcYR02AC27Alh4PXHlQ0h43QAuBRX/dtBvIejX0GP/RMdhDJOsT/af/1Gn1Vr+wh6CHuCSmK1hGZMORA6Y8M3DxhpgKYChtsJW0Vs3oWEEOdsRo+mhQKXaYnaILjUXrt28pWKEmceLA37RM7d7y2EzRqG1XnIwxCh6W54AtzCJu4vJ3mqPUDCJzwUOjoDG2bXAyCxD7xpNncc0i0f7iJ3iMiaGxpGJYIL1sx+j6DKODJbzQmEpJxiWcGTbNfVYVXh/L/qZ8LQHYzSf7OgPa/wT0A/HUaDr4khwA18FZfWQ8rIJAmtfwMbAVFjigxEeO9St6JT+8xlBCWRLc3dT3tuzfpHjz2Akx1c4hDnHHkyyb0emghZG82sKHAFC46jnq1yJyoKL4WlwISYfrsdhDoSJ/lpRHMzH9liAdbaA1ayl3OAlA+56UNt3NfWZJV316L266BHI6aCJ1mOQERMW3uPDXDsvmGHBhYm6zlO66jOSsY5fjLXm+yDo7Q4hJ/v5YVQSvz8gDvajfbshiUYe0/E7sH1vumIbM8cB2UN0x001lyEJ/wx0ARXRy6iDFfZpfwv6Ss2WZykOMGCkjDSkdxluSIdWEeCHIPAD0MqQnjrOjItJbBmwSmv+7aBrY2McCIzBaCz4dF/Ll/TZymhrRLePz4K1mHdMdQ6EH13FrbrV18wzu6+5Z9Zgc4/tQ60EcDI4oSMmXYFkTllTn/3+J4bUbbmn/Mwdefo3ZgSKsFRY7RXxGehrvcIoaFiYqBpl1VDL7wT0o38KeiJ2GjlswAR1NSZ1i91D9mu2PNW4hxHbYopTAGzwU8Jqv89B9yqpg4TnDSCqfg6bglJhKYK+CpNDy7S8fvPomFjccCGgP0frMo7YllMirFOu9O9Bjy2gdB6BpyBnSX8nBH0Rgv6iBfS8Lvr0np3JSTLMjXoYseBYcBo45dejjauDG9H5MNGY8V1nXXo1WTgbZ8OPPSGSq63xJZMICbAVE9NDZB4dQb8ujsLRKBUuBchhFh0juy6LgP6iBXTpZ6B7F5UDJ7cc3DIrgJb152JmV4JVcvGoXqbuRl3v8oxHW/COTrXgtpuMvfBLmmLJhWGGNNjMEwO/+uG/HXRyCHgxT4YJCw06/Dnkfwm6TWwGXAjPQJ+cAUd+U7fVfsqh6/wThqwVRHZaI4pTOxtf3Gc+M1hBLRKZ8N5ckGcM3h+WCffSSyGi7ilcC0+FtVg+c0XyN3rRSUt1o5KW2cSkDVuPkf5LoB8PTgTbpLxuJorEOTfj0tZaxiTPtkwr7HIwOAk24XU2iZRqW9APL/OSH9DUY1KHE76x8LRcH5SotikgQW1dQKLmUl9luyuYHOtEZcJ1BLIVdL+aF7BVkq6+XKTU3OSvVPcpr8WIjtRcd/4I+kmRHPTR1pBpx72YxOpFp3cwDIuffic2dbVxhHKaVXJBu2uYi30K+kXULhwY/gj7n4GugdF8qrMfJuSPwCIdLXNmDWgllcNMWtC0zjq0SjIyjrERKPCaHZf7JaktEyphC3p/AvohHNm0ZDHjjRIy1pz3C//ROKWY1O8QuO32/E9BFxSRBSMCchXajT8XN6ca7FJKcBjnQx8rL5ho6wXTbD3hh7/QBHMuHPAJB8+q+n8r6Ad95RgJM6CbCQ/aGXz2eIuvBv0eRvQtAgX8zJDBXFZIq04OtxUqRtn5KEZYCeYOsvQ6NMxGmNaF7NUmD2rSZzf1NfPKIY/3uBKaOF5SXQ+3FenDJ9v7MAZbeJb1M+K86GfIfjHI3KNiiqMvxyIpfyyv6ulH0A9I4jTXeYTcGGklyO1vxHnS25D9ZoAx9/EYO++sNV5hFzYL5DDCjDdgmKWXO44qNRjJPpDv7WbicX+YtTB+ultQKpYnub85P2U5R2Zvn1GmZoMjtS92JuWzBnAvrh870kYYNcDcK2WaS6BXYE39wPnMoMjfge4bQR2e3+0rG2b76gAAFQJJREFUV1vOCz4+0kaQimWp72vEfjXAhFs/zlaoPBAQt/uGIusj6JfiCuF0VM5Xg95Oxw1GWfNxtEunpgwvh6Vp7vSJNuphzC3UIPva8Z46GvFe9LvrkbHWI0L/sCRRg0wsHA6Mn/Cdo4jf35hbjfXyCuun/kdn/+DzwQlnOhuyn5L9TX8JOgNhZv6FOAi6LYLeHxOe3pYIsY0n/GjjAd//hcabcWD//wLoR9Ff7gqM+3SH4n8JdDLrQq7f3+p3Ht2R8ug6dFUHXcYOjduud6m9GmSpXL/lb7BedVL112e+cU4vmiauqhswuuXwCdnjoqFN9qDTm4/oYfRBH5pjlV87/m7uA2BnV6qv9gqzUb/TcgAZX3u0/Dl6sltQHa+xkR+hv8MreChcsqv49Hn25FCIxk0X1Qb34JRBd93ryfu7GHJ+vZdWMsomtRhY+ZUgqngA1xUZ56jzu1jmxUwpU1hR23seIzC6FfRjoohxRrJY8MkpUV/ClpirazefhyVbFtprtxw1RLXXpn/YFxh/5bKyGE6j5TgTg/YFYd8tToK59KC/Bb29rhsMtfSAX8jJfp8ofI3psIguDqO2AXz8u7ZYl5ftVes40sDb0ZlwOy5/1CRb7/TWuqP2yd9uLk87/IymIfsD+f//edBXkhVXRhAsZgWBxl/78q8Cncy6kC0Gg22Enz7Czlq95e+mDrEQ7FkuiJq7zi/eeqgVv4LacmrIapzHDafvFqde4eeU9V9ID/Si4MD3j7MXRSNUN+czA29NcRApNFrOqE50k/gbp5Wr2ybkTulpyHlBEuP+FoLCPWLl7eP+kWfnMwJN+5GnNVxHH63Penk1LHHeBr/4I1PdJMFqJKIjjEPtfJXLvWP1bNPLfkbvzyAgk6OQRwJiTtwOSwGf0lpQPn2lMZsWJCWgkO8+HZa6SE+Z0WMhS0yB3g1BP++vGMfGvMAsMmVjJz1WE+mgvY05dRtECqu17tLLyz0jnHsbsZ+RMnYyYL88H5k1wxy5MEkqRr9fSq2SzqL9PegkEZ1g74OWpQJM8fMWqaUaN2Lztn/nJuZ0IGcN8P19zb0qF3kqrI6HZW12zq/TXMgOYTZv4KOruhuyi+a5h99d7RunNcbWW0wFg5ZNd//nQV8XmAyjbQXUWVDNv7cs/w3QyYkopqqzLuPISWUZ0B40wiKmLARuOKl6mPBeWaWV9repagC33IoZXfUxQULofnAJUGqnlPTdiD5zM0o7sajXVCc/6gRPLxPe0/2iqO/2eoWt6UwOGGM0Rs/vd6/oIewRhsN6QQTslihvDjFxfzTUzL1WJyZnj33VG9joF79FnRwgxkjb18zD6FxaLYS/wUCYVLi3dUSY6hQQZIu5gi3mLHYJOaPJrkbyO+yYOczS+930lVk9FjBaQDfhPr8ijhlDHsn3nb2vP4mYPQxYL3cGxu2/mVYBOzBaX08qgWWe8lvtWh7vscEjzD6y7D4E4ogRVlxLHkMIM9wC/xZ0sj9lOnaI0Jcq8K57A771b4Fb3wCbfWNGt7/jUkF2sI6z9gq/g993K+85WCTkT+2o33xov5+Z+32jxJwfLyWVgnb+E/hFpOg4zyPMvfWg//9p0Dd4K2C5KAFAh/avQP6noJPGJqDPZ0phiO3nEV0dLUV7bdrhAXfd4WRoWreFTFkEibhdjXmvHJPyxggLa9FPxp1rfXTIXG4o51h0/oTN0vSZ2yTpM48o8ibOZAULqMMjeK15TsIDV0MTpnQ35Lwh4HY2YL6e4OinWMcRay9xD12xJTB+1BKOdMzF0OTBenH53S/F5uO9i/dRySgO810N2RYTHf3A7+FbYORVDUP/mkcavZ+ZR821qMyxWCY47Ks4TkU+7HgHA+OM+SU1oBOb3qcVdOykz0/5K4adCU0eSI7zEdAHYC6xLzRj7RZZ+rQtkrRZO0MyvlsfmHisqyGH2lo8xcFXYRaZ3FE3NIGaVToREA2zGJKvmnXphPblAPpzHwTdq/YVGKeUwSQDNzLrUknOno6x8lKc8Y3QPC1JINsmDjQ/n8ZFtd1XYS958BhOxhbC5cw6sCV7YzIKf9bQYTaSIPF/FvSDokhYzA2FGTw5qP3+KVz/JdBt4jLBKSEHFtACQUPLDQahRx9jL/oM9E469MPtb7uQLaPdF7IQdPLwHozozsn5Y0U5ZbBdIDdsHVLRQ3/Q0KGp2qE/b4e2gfyBYWI5Wh9cNFTHUcs1sxS2+8bw1Fq9J/5cDRuXwNzPhFM1i+Zvf0OeNsav5BG192MWPWgfSX7J9fuY8Cwx2sOlkESwx+iN8NJIByPPTTkkVh4JrnwIs2liagq0gx6j0TKrYknIk19BKzaj7/wW0MnTDs6K5INPi+O/HWrmWU2BhZ1IA/1/c7nJn7lvyTFa9qV306FlfW/o3H+KgTNM1nOEaVY8WMQN+VvQu5CElByUwPYaasyG701YMNmIARP1XL/vos+iZl1GW/OjjnmI252UxMCewBgjypNj3W3kiI8eF8jgCtnHk1SBkBeDeVLuUExiqef8zPm/BvotBJ2cGl/Ok0E7PRb6chZ0MOD8q2oGHaPfQoYUQc/VcEzIpfaTkD0tZNVNQ5dJHjEBoxH2Ub8DnXG4kxYNDgTGfwS9qynvlUNS/hgWRpkN/HCT5lMyLFVHA86r/maeDwZZeD0cZMF/2O+ux8NeJu61fcw8K3qb8aum3GVeNIjJAufi+vaLuMEXJtkJo/H3rz4+GYskgredVYPMPCosE4u+OyVWwmyGeD8Fuk4z6IMR9CHmnnBXmQMnJfHbuhiwqadlLeOFutill/boe9e9jETz7xxE0a55Vb1dC6vhTlxGv/nMFtBNec/OiOSDjgTE/jCYzOiQv2mlz2rsi2UdbOFV9w0puzn/YR9Tj/redz0rsdzVoyy9JItsuH3n23BhvjUH5jt6wwJ28BdAZ5AOm9f1/7V33nFNnlscP0Bpwaq0ttWq9V5Li1btslWhjra4qlel1tZavVWLikXFvXBBmE5wgYCQQRJIwgwBEkZICCuRvUzYUwQhLCviwtzzvAFrW0s/917/0U//+H0+guHN+573+5znPOOcx4X+Cgo9Oh3tyqBEYB9Jw5jdJQDedyOgMxvIPLo5gm4XKjbemqSCdZKsM1RFOPz996FJPx2MSwdb5OeHqDRYL1bCkrDUcS+6s5uJc3iuPHrV3XvgmFEMY/DFmnpywIhUyf3z1c/BZG9AC+4jg5i5LHFkaFG5IQX54cuPXgTZvorxIZhfiPidR/8j6MSjB+RVWCjqb8DGmIz9FKTYiBbwZIyfkws+XciXWy7gyyzXinMtfdSNM8+qGxZ7X61bTC+uHkPLrRm9OavqA7eixlEnlerRk3yirDfEKBws6fEhZu6sVqoMHV5rLjPe5+eYNJjJSngUuozw5HqNPhEKzim54Jh1FTxzK8zGeYddJR584vmI/NURUjcTF+ZNg6N03dIQqRMpBLtLmo0evfD1gdAFQe/eGi0ftzE6zRztWkUVHPISVK+OVS1eFJY2Y0m4wvLLEJnlLkXpJ34VTdan1Y02viU1M/j5V41CC9QQVVwOtJQckpn2ZI+OoA9zoZuZkiX7ftsa9f+b1MOc4hUCUxD0oQR0J5JeJ1DY8yTGdkIF/BiVuoeKwRFku3jlEa9sDayMzoT3LkvAH3vPC8XVHxpS1RWeI9DD8cGsMA4c5S0gS7/9VbfY/6v6PXqgbjEnUbCEIzHELtIAjW9g1C8E3QDDDsOF3CSYwZScJS/tTz06gh6UX2bhpSzFMCRtGXbDvSQMmR4ginFOK4Q5eI0FAgUwyprANk7lMcE7tOhT38icI9LcqfPYSa4jPDktY07zG9cK05dukxUCV10Ne9NLYXN8pt0Qkp6HPcSkc7yIb0KTYBZbiqCzHpA5ZzNP7nFaogrqb7QBH+3jqCyDr0KTL5DnMnZj95md4N4h2ULo+dt3S3Ot9qTkw14ZtdflEejDcTC6S5xh7pZd/sIkX2E6Af1VD3bnynD5nG8jFPBZSCpVqWt7SsHMaX7CKxbe/BJ8h+dEpRXAR5aEJRXgKhsMdFapCY358uO2JSI/G7swDadcCAfzoz4fm5IYHUMUc+8w2UmpChI0NbA2JmMe1dAxXJrsG62yjVOakuSXf14UweH0QtgizaPpncpzEqO7Yzd2AUMLE3c2GLgw4SV39n8bkz85RsfwwuxESIOxCyMEu1I2hitcw34h6CGGzkGC5QL57JnsJLe/BD2v3OJEZilskOQOx1CliIq38cUtDEn0+Sw4YfICfqrFhtgsxyHu7Luk2OpwD07jbmnBiOWh0oPU9Ble5yM/ocJBVvTpMn7K2G/DU/+xIlx+nprWRI+1KizlPDYM+IyVQLYAPCDjgMmXhJFnUvOmy8pqx0So68AttxKclJrPjWmMPv0JgQxqWm7ixcjUI4pig93J+bBPTm3TRdDJFgD9PPq2aOkENxyMr4ru742OBure84ko/FeodNFUVsq7trHKeZ9cFuXrS6P465YJUncez64GmrICPLKrwF4/dngi6GjnTnwGPopt+Jh9idDbC96/GL5uimuABYYujSTUGectUB9KVM6XaGrHiZs6X52APZN+PxFdZx0sYS3kyT9+20dksZSfvG2oB5sqJPWXK6PPAug/smLBJz0fPvQXARylI+jBKNb/q60DSbgDm7V+PQiYOZCsTGkRT7ptOjPBSZ+UTAaUgXYvHA2AtSKl2RyGREGgxQZ4x++KesKlomrwKK2FfVmlK148FtQ7UAzV1D349sseHGpPBmkALznT79mmFGy6WNUK/Nrmd94+w68eSLQ2dWffnuwTWTnqFK91YMHpVXe21j+/ahqjpAZcVRpro/57o8rW4f3P5yS72kmyQaa9CXk9d00m+UQX6gs56YvC2oTL9m3G/9+enAN7EfQjmQUjZ9Njs8gi1xBPzi92kckTnVLzSFmU16b6x2RRScoYqxvQmA+HH+d2GDgzHw54zo+C4iWOykozF1UFBbpnTg1sSSqAGYGxMJsppmTNTpj3+nFuD/W8zk+w7YAwLLGix3P2J+cPe/M0r4b6PE1/JpYNN0nA0DTBZmnBihePBt6hQhhS5tCVdcfUg9NFLSBRz6g/kcQqKD7pmQZ9IzcOVnPEgAMjGIYx+TD0yE9B9kMxzh1Kjnp3ZT6k5PJbDaHRdUNR34bJbb9kJx4bgsAMdWXoXndjbRyF19gUmzVsAUucbIxeceRxTo9ftsYi5GoNxHXfguT792GfouiH8STmPUY8JENfWhqhHHuSW7FGmLGOVd8G3JabUKvTgX9h1ewPzocpqdMAyedIsjU5uxW/c+K5sKIj8oIl6S2dIL7WAXFNXaaLuEmhJqQaLd4/SfBezktxWcxNBs+sUpDUNYODWLl/oP49mVUJKmt4l1F+DdxUJbBPlk1Cl9fmM+PkLxz00406we3cKUydcECcie+6HA4pit6ZGRQXRWaJ9KXE9WVIhrsH3/vET8hwUBSN3ptehg2uAlxUlRjvl8FKvhzmYVi5EL050RJO4hfjT3G7yD3+3q6PSTcUn9fSX+h/AK/3g0h16BUXxi2qB3P009lwEvk7E7MN92AIhz3c5vGnQvXVCA7rp26He7C10/2jfV/xCG576UgAmT17dj36T6i9YhWcqewAD00bnCpvR2mfhkadKNPOGkzHNdpZ+L2fe+ZWvXGmtHHsyfL2z8/XdM75LlI58i0EnVt53ZBRo51EU7d9ebai3Sq/s9ektKMXUrp6IOZ2L7BrWuC76LR3bPjJ/7YJCDv8DcperFqzTCA3P6gohoDqFmBf7wI1gi6/3gGb4jNHro5OX/Y9K3b3FqHs7Fpe4sH1YtXytWLVW+TYF+k1LcQ2aCG8rg3tpn7ZIa3U+q2L0avmhWfYhNR3jmNpGmC3QAzu8jxwSiuypGpGYmOZw0oQpbXdhEz09pFNXcCq6wBufaehb6V2squmzdq7Umslbe42SWnuBoa6HnZhHO+RUzZkTUz63KUM0e5lvjwn2wiZw+zgBCsbntR4C0nV6wedllUOblcqwV99DS6XXYfLGr0CNU3DvMpaZniWaecMauOytjm+Fa3mJ4uuwe7UIqMDmVenTbgkWjmDLV3hWtw0yb+uy8AxpxpsYzPAI69y8mpBit0mfoLTco7YwTm38qOdiTlGXpUd01zUrV8EN3RMemZBJwna+5JyQdCtg5D2h09VHO3gYqP4+L1nixsgsLYdQjp0EHVLB+vEBfAmjhOE6F1F7XeArtUBv+MhlN9+CHW9OiCHlgl7boN/WSOsEmXCxrhM2MSKAnuUW2YJLI9Mh53S/N+ALkY7bRJnwQ5pHuwISwRPuQocY1PhAMb86xKywS+/4hHoYQi6J9rNtbgezP1iYYWkECTaXmDllBgdikwwWR8oGLJOcsV5YMVwr0S5mqwRkC3C9PJmiGi9AxEttyG09S4w23XA6+yD3F8eQCHePzZeKsUNQcfBZx5s4CXAxkABHMMB7/zQFPiKkwj2j4HujKCfQBCjmm5C+LXuR4po7AIuXp+N1x/MxsHaPohuf4C26KCymk6V1MMHQRKYF54JXtWdwGy+C8cK6mFNtAIuarAxiJVAi5PDz1EpcKmyGXbi3/A7dUBv64P47vt/TKV7pkBPzKEgY924/1TFaBlcdBQHG4RXUT34V7cBq7UPBF06+DEujwI9qqEdoloRaPK51vug6emDGoRFcetX0L+PyYD1onT4iRkJm1DoaeHriLQngr4xPhO2JuXAVn4CuEizYG+MHPakFcNayZU/gO6RrQanglp4+5IIvpYUUqeTOMbIxnxDjz439TQ70pQM0rB7f+0kr9ZVVT72YlEtnC2ooVIlQxoRxpYe4DT3wmW0A7vtHrWVN+/WA+BUNFGgu2drELwcWIfMrL8sAEdJFswNkT4R9OMIehiCzW/ofCRBfQewmm8D/caDQW0c1HIPwrFB+FW2U6B7FtbC+4Fi6gDj0/g7xvVeOJpfR4F+7moDbEencUQkoxK2L5Q1wQ50ghyE3L/5HsR03P0b9OcV9PGXYqn81lleHLA+yzUf4cqsh8P6QxkMcIBmLyvcHtFy04CHvQ+vsQNCG9tBcP0WhDX/DfrfoD8joDuS489xALozIhl2oL33C+VvWPkLI0zdOdcmngu/Yh+b6SDp6Hkx8dZ9EHffBUm/iDd/XkH/D+RmlDzLuEHeAAAAAElFTkSuQmCC';
        doc.setProperties({
            title: 'Estimation Bill',


            creator: 'AhLL'
        });
        //  var imgData = '../invoiceTemplates/apollo-hospitals-logo.png'
        doc.html(content, {

            x: 28,
            y: 18,
            html2canvas: {
                scale: 0.95,
            },

            callback: (pdf) => {
                // doc.addImage(imgData, 'JPEG', 15, 40, 180, 160)
                doc.addImage(img, 'PNG', 1, 2);

                //doc.output("dataurlnewwindow");
                doc.save("estimationBill")
            },
        });
    };

    const disableModule=()=>{
      setOpen(false)
      if(titleDataValue === "Updated Successfully" || titleDataValue==="Created Successfully" ){
        router.push('./openBill')
      }
     
    }
    console.log(getStatus, "status of order");

    return (
        <div className="bg-white overflow-x-hidden">
          <div>
          <div>
        <Transition.Root show={open} as={Fragment}>
          <Dialog as="div" className="relative z-10" onClose={setOpen}>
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
                  <Dialog.Panel className="relative bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:max-w-sm sm:w-full sm:p-6">
                    <div>
                      {titleDataValue === "Updated Successfully" || titleDataValue==="Created Successfully" ? (
                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100">
                          <CheckIcon
                            className="h-6 w-6 text-green-600"
                            aria-hidden="true"
                          />
                        </div>
                      ) : (
                        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                          <ExclamationIcon
                            className="h-6 w-6 text-red-600"
                            aria-hidden="true"
                          />
                        </div>
                      )}

                      <div className="mt-3 text-center sm:mt-5">
                        <Dialog.Title
                          as="h3"
                          className="text-lg leading-6 font-medium text-gray-900"
                        >
                          {titleDataValue}
                        </Dialog.Title>
                      </div>
                    </div>
                    <div className="mt-5 sm:mt-6">
                      <button
                        type="button"
                        className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                        onClick={ disableModule}
                      >
                        OK
                      </button>
                    </div>
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </div>
          </Dialog>
        </Transition.Root>
      </div>
          </div>
            {/*<CustomerInfo patientDetails={patientDetails} />*/}
            <BillActionCenter
                orderStatus={getStatus}
                setOrderStatus={setGetStatus}
                netAmountToPay={netAmountToPay}
                updateHandler={updateHandler}
                partialAmountChange={partialAmountChange}
                partialPayHandler={partialPayHandler}
                canceRefund={canceRefund}
                setShowEstimateModal={setShowModal}
                disable={disablePost}
                ApiData={apiData}
                lineItemsSchema={lineItemsSchema}
                toggleReview={toggleReview}
                setReview={setReview}
                reason={reason}
                queryId={queryId}
                checkStatus={checkStatus}
                creditAt={creditAt}
                setRefund={setRefund}
                selectedItemListAmount={selectedItemListAmount}
                setSelectedItemListAmount={setSelectedItemListAmount}
            />

            <BillCustomerInfo customerDetails={patientDetails} />
            <Reffered
                disablePost={disablePost}
                setRefferdId={setRefferdId}
                setRefferdName={setRefferdName}
                setRefferdDocor={setRefferdDocor}
                setRefferdDocorId={setRefferdDocorId}
                refferdName={refferdName}
                refferdDoctor={refferdDoctor}
                refferdDoctorId={refferdDoctorId}
                refferdId={refferdId}
                ApiData={apiData}
                isEditable={getStatus === MedexOrderStatus.CLOSED || getStatus === MedexOrderStatus.PENDING || getStatus === MedexOrderStatus.CANCELLED}

            />

            {orderType === MedexOrderType.RETAIL ?
                <BillRetail
                    setRateCardName={setRateCardName}
                    setRateCardId={setRateCardId}
                    setTableItemData={setTableItemData}
                    toggleReview={toggleReview}
                    status={getStatus}
                    apiData={apiData}
                    rateCardId={rateCardId}
                    rateCardName={rateCardName}
                    isEditable={getStatus === MedexOrderStatus.CLOSED || getStatus === MedexOrderStatus.PENDING || getStatus === MedexOrderStatus.CANCELLED}

                    
                />
                : null
            }

            {orderType === MedexOrderType.CORPORATE_AGREEMENT ?
                <BillCoorporate apiData={apiData}
                    setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}
                    setTableItemData={setTableItemData}
                    setSelectedEmployerDetails={setSelectedEmployerDetails}
                    tableItemData={tableItemData}
                    toggleReview={toggleReview}
                    setCheckStatus={setCheckStatus}
                    checkStatus={checkStatus}
                    setSelectedAgreementDetails={setSelectedAgreementDetails}
                    selectedAgreementDetails={selectedAgreementDetails}
                    setBlobUrl={setBlobUrl}
                    status={getStatus}
                    isEditable={getStatus === MedexOrderStatus.CLOSED || getStatus === MedexOrderStatus.PENDING || getStatus === MedexOrderStatus.CANCELLED}
                    
                />
                : null
            }

            {checkStatus ? null: rateCardId ? (
                <BillAddItem
                    rateCardId={rateCardId}
                    rateCardName={rateCardName}
                    setItemPrice={setItemPrice}
                    tableItemData={tableItemData}
                    setTableItemData={setTableItemData}
                    toggleReview={toggleReview}
                    status={apiData.status}

                    checkStatus={checkStatus}
                    isEditable={getStatus === MedexOrderStatus.CLOSED || getStatus === MedexOrderStatus.PENDING || getStatus === MedexOrderStatus.CANCELLED}
                    hide={getStatus === MedexOrderStatus.OPEN || MedexOrderStatus.PENDING}
                />
            ) :"select a ratecard"}

            {toggleReview ? <Message reason={reason} setReason={setReason} creditAt={creditAt} setCreditAt={setCreditAt} /> : null}

            <ItemsList
                disablePost={disablePost}
                ApiData={apiData}
                rateCardId={rateCardId}
                rateCardName={rateCardName}
                setTableItemData={setTableItemData}
                tableItemData={tableItemData}
                setItemList={setItemList}
                itemList={itemList}
                itemPrice={Number(itemPrice)}
                setItemPrice={setItemPrice}
                itemsOfSelectedRateCard={itemsOfSelectedRateCard}
                setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}
                orderId={orderId}
                isRetail={isRetail}
                setpartialAmount={setpartialAmount}
                agreementLineItems={agreementLineItems}
                setAgreementLineItems={setAgreementLineItems}
                isEditable={orderType === MedexOrderType.RETAIL && getStatus === MedexOrderStatus.OPEN}
                setLineItemsSchema={setLineItemsSchema}
                lineItemsSchema={lineItemsSchema}
                toggleReview={toggleReview}
                checkStatus={checkStatus}
                selectedItemListAmount={selectedItemListAmount}
                setSelectedItemListAmount={setSelectedItemListAmount}

            />

            <BillTotal
                disablePost={disablePost}
                apiData={apiData}
                itemPrice={Number(itemPrice)}
                setItemPrice={setItemPrice}
                tableItemData={tableItemData}
                sponsorToPay={Number(sponsorToPay)}
                netAmountToPay={Number(netAmountToPay)}
                selectedEmployerSettings={selectedEmployerSettings}
                sponsorToPayInVisit={Number(sponsorToPayInVisit)}
                netAmountToPayInVisit={Number(netAmountToPayInVisit)}
                transactionHistoryPayment={Number(transactionHistoryPayment)}
                toggleReview={toggleReview}
                selectedItemListAmount={selectedItemListAmount}
                setSelectedItemListAmount= {setSelectedItemListAmount}

            />


            {/*<div>*/}
            {/*    <BillingDetails*/}
            {/*        loggedInUser={loggedInUser}*/}
            {/*        reOpenStatus={reOpenStatus}*/}
            {/*        disablePost={disablePost}*/}
            {/*        ApiData={apiData}*/}
            {/*        getStatus={getStatus}*/}
            {/*        setGetStatus={setGetStatus}*/}
            {/*        cancelReason={setCancelReason}*/}
            {/*        setPaymentMode={setPaymentMode}*/}
            {/*        setPlanId={setPlanId}*/}
            {/*        itemsOfSelectedRateCard={itemsOfSelectedRateCard}*/}
            {/*        setItemsOfSelectedRateCard={setItemsOfSelectedRateCard}*/}
            {/*        // userInfo={userInfo}*/}
            {/*        getPlanType={getPlanType}*/}
            {/*        setPlanType={setPlanType}*/}
            {/*        setPlanName={setPlanName}*/}
            {/*        setPlanNameId={setPlanNameId}*/}
            {/*        setFinalizedDate={setFinalizedDate}*/}
            {/*        finalizedDate={finalizedDate}*/}
            {/*        rateCardName={rateCardName}*/}
            {/*        rateCardId={rateCardId}*/}
            {/*        setRateCardId={setRateCardId}*/}
            {/*        setTableItemData={setTableItemData}*/}
            {/*        setRateCardName={setRateCardName}*/}
            {/*        rateCard={rateCard}*/}
            {/*        isCorporateNames={isCorporateNames}*/}
            {/*        visitId={visitId}*/}
            {/*        orderId={orderId}*/}
            {/*        tableItemData={tableItemData}*/}
            {/*        setOrderDate={setOrderDate}*/}
            {/*        orderDate={orderDate}*/}
            {/*        employerDetails={employerDetails}*/}
            {/*        setEmployerDetails={setEmployerDetails}*/}
            {/*        setSelectedEmployerDetails={setSelectedEmployerDetails}*/}
            {/*        selectedEmployerDetails={selectedEmployerDetails}*/}
            {/*        selectedEmployerSettings={selectedEmployerSettings}*/}
            {/*        setSelectedEmployerSettings={setSelectedEmployerSettings}*/}
            {/*        isRetail={isRetail}*/}
            {/*        setIsRetail={setIsRetail}*/}
            {/*        currentDate={currentDate}*/}
            {/*        agreementLineItems={agreementLineItems}*/}
            {/*        setAgreementLineItems={setAgreementLineItems}*/}
            {/*        corporateStatusFlag={corporateStatusFlag}*/}
            {/*        setcorporateStatusFlag={setcorporateStatusFlag}*/}
            {/*        setItemPrice={setItemPrice}*/}
            {/*    />*/}
            {/*</div>*/}

            {/*<div>*/}
            {/*  {visitId ? null : <TransactionHistory apiData={apiData} />}*/}
            {/*</div>*/}


            <Modal
                title="Estimate"
                onClose={() => setShowModal(false)}
                show={showModal}
            >
                <iframe
                    srcDoc={EstimationInvoice(patientDetails, tableItemData, itemPrice, itemData, sponsorToPay, netAmountToPayInVisit, orderDate, refferdName, loggedInUser?.decodedTokenInfo?.facility?.facilityName)}
                    height="550px" width="100%" />


                <button
                    className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"

                    onClick={invoiceGenerator}>download
                </button>

            </Modal>
        </div>
    );
};
export default AllComponentView;
