import { corporateDeposit, corporateDepositHistory } from "../../schemaFiles/corporateSettlement";
import React, { useEffect, useState, useRef, useReducer } from "react";
import { Table, Spin, Button, Drawer, message, Select, Tooltip } from "antd";
import "antd/dist/antd.css";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import sponsorsService from "../../services/sponsors.service";
import OrdersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
import moment from "moment";
import "react-datepicker/dist/react-datepicker.css";

const PAGE_SIZE = 10;

type agreementsStateType = {
    employersList: any[];
    selectedEmployer: any;
    employerDepositList: any[];
    selectedEmpDeposit: any;
    selectedEmpDepositHis: any;
    paymentModes: any[];
    selectedPayModes: any;
    banksList: any;
    selectedBank: any;
    addPayments: any[]
}

const agreementsReducer = (state: agreementsStateType, action: any) => {
    switch (action.type) {
        case "employer-list":
            return { ...state, employersList: action.value };
        case "selected-employer":
            return { ...state, selectedEmployer: action.value };
        case "empDeposit-list":
            return { ...state, employerDepositList: action.value };
        case "selected-empDepositList":
            return { ...state, selectedEmpDeposit: action.value };
        case "selected-empDepositHisList":
            return { ...state, selectedEmpDepositHis: action.value };
        case "payModes-list":
            return { ...state, paymentModes: action.value };
        case "selected-payModes":
            return { ...state, selectedPayModes: action.value };

        case "banks-list":
            return { ...state, banksList: action.value };
        case "selected-banks":
            return { ...state, selectedBank: action.value };
        case "add-payments":
            return {
                ...state,
                addPayments: [...state.addPayments, action.value],
            };
        case "remove-payments":
            return {
                ...state,
                addPayments: state.addPayments.filter((_, index) => index !== action.value),
            };
        default:
            return { ...state };
    }
}

const initialAgreementState: any = { employersList: [], selectedEmployer: null, employerDepositList: [], selectedEmpDeposit: null, selectedEmpDepositHis: null, paymentModes: [], selectedPayModes: null, banksList: [], selectedBank: null, addPayments: [] };

export default function CorporateWallet() {

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    let getScopes: any = [];
    getScopes = useAppSelector((state: any) => state?.preferences);
    const [data, setData] = useState<any>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [selectedPayments, setSelectedPayments] = useState({ paymentMode: null, bank: null, refNo: null, submisnAmt: null, tds: null, disAllwnAmt: null, paymentDate: null });

    const [agreementsState, agreementsDispatch] = useReducer(agreementsReducer, initialAgreementState);

    const tableContainerRef = useRef(null);

    // ✅ Mock API call
    const fetchData = async (pageNumber: number) => {
        setLoading(true);

        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 100));

        // Simulated total of 50 records
        const totalRecords = 50;

        const start = (pageNumber - 1) * PAGE_SIZE;
        const end = Math.min(start + PAGE_SIZE, totalRecords);

        const newData = Array.from({ length: end - start }, (_, i) => ({
            key: start + i + 1,
            name: `John Doe - ${start + i + 1}`,
            age: 25 + ((start + i) % 10),
            address: `Address ${start + i + 1}`,
        }));

        setData((prev: any) => [...prev, ...newData]);
        setHasMore(end < totalRecords);
        setLoading(false);
    };

    // ✅ Initial load
    useEffect(() => {
        fetchData(1);
    }, []);

    // ✅ Scroll handler
    const handleScroll = () => {
        if (!tableContainerRef.current || loading || !hasMore) return;
        const { scrollTop, scrollHeight, clientHeight } = tableContainerRef.current;
        if (scrollTop + clientHeight >= scrollHeight - 50) {
            setPage((prev) => {
                const nextPage = prev + 1;
                fetchData(nextPage);
                return nextPage;
            });
        }
    };
    const columns: any = [
        {
            title: "S.No",
            dataIndex: "key",
            key: "key",
            width: 80,
            render: (value: any, record: any, index: number) => (
                <div className="w-max">{index + 1}</div>
            ),
            fixed: "left",
        },
        { title: "Pay Mode", dataIndex: "paymentMethod", key: "paymentMethod", width: 150 },
        { title: "Bank", dataIndex: "bank", width: 100, key: "bank" },
        { title: "Ref.No", dataIndex: "gatewayReferenceNo", width: 120, key: "gatewayReferenceNo" },
        { title: "Submission Amount", dataIndex: "paymentAmount", width: 180, key: "paymentAmount" },
        { title: "TDS", dataIndex: "tds", width: 120, key: "tds" },
        { title: "DisAllowance Amount", dataIndex: "disAllowAmt", width: 180, key: "disAllowAmt" },
        {
            key: "actions",
            title: "Actions",
            dataIndex: "actions",
            fixed: "right",
            render(value: any, record: any, index: number) {
                return <div className="w-16"><Tooltip placement="right" ><Button onClick={(e: any) => deletePaymodes(index)} tabIndex={index + 8} className="w-max" type="text" > <div className="space-x-3 space-y-3">
                    <div
                        className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                        data-tip="Delete"
                    >
                        <a href="#">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6 fill-error"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </a>
                    </div>
                </div></Button></Tooltip></div>;
            },
        }
    ];

    //handle corporates

    async function handleEmployerSelection(val: any) {
        try {
            if (val) {
                const selectedEmp = agreementsState?.employersList?.find((item: any) => item.employerId === val?.value);
                if (selectedEmp) {
                    agreementsDispatch({ type: "selected-employer", value: selectedEmp });
                    const objCorpDeposits: any = await OrdersService.getCorporateDeposits(selectedEmp?.employerId, selectedEmp?.employerDisplayId);
                    debugger;
                    if (objCorpDeposits?.data?.CorporateDeposit) {
                        agreementsDispatch({ type: "selected-empDepositList", value: objCorpDeposits?.data?.CorporateDeposit });
                    }
                    if (objCorpDeposits?.data?.corporateDepositHis) {
                        agreementsDispatch({ type: "selected-empDepositHisList", value: objCorpDeposits?.data?.corporateDepositHis });
                    }

                } else {
                    agreementsDispatch({ type: "selected-employer", value: null });
                    agreementsDispatch({ type: "selected-empDepositList", value: {} });
                }
            } else {
                agreementsDispatch({ type: "selected-employer", value: null });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
            }
        } catch (error: any) {
            console.error(error);
        }
    }

    async function handleEmployerName(val: any): Promise<any[]> {
        if (val && val?.length >= 3) {
            const response = await sponsorsService.getEmployersByName(val);
            agreementsDispatch({ type: "employer-list", value: response?.data?.employers });
            // debugger;
            const agreements = response?.data?.employers?.map((item: any) => { return { label: item?.employerName, value: item?.employerId } });
            return [...agreements];
        } else {
            agreementsDispatch({ type: "employer-list", value: [] });
            return [];
        }
    }
    async function getPayModes(val: any): Promise<any[]> {
        if (val && val?.length >= 1) {
            let preferneces = getScopes?.find(
                (AllScopes: any) =>
                    AllScopes?.preferenceType === PREFERENCE_TYPES?.CORPORATE_PAYMENT_MODES
            );
            agreementsDispatch({ type: "payModes-list", value: preferneces?.preferenceInfo?.gateways?.filter((obj: any) => obj?.isEnabled === true && obj?.gatewayName?.toLowerCase().includes(val?.toLowerCase())) });
            const objPayModes = preferneces?.preferenceInfo?.gateways?.filter((obj: any) => obj?.isEnabled === true && obj?.gatewayName?.toLowerCase().includes(val?.toLowerCase()))?.map((item: any) => { return { label: item?.gatewayName, value: item?.gatewayName } });
            // console.log(objPayModes, "prefernecesprefernecesprefernecespreferneces");
            if (objPayModes) {
                return [...objPayModes];
            } else {
                return [];
            }
        } else {
            agreementsDispatch({ type: "payModes-list", value: [] });
            return [];
        }
    }

    async function handlePayModeSelection(val: any) {

        agreementsDispatch({ type: "selected-payModes", value: val ? val : null });
        if (val) {
        } else {
            agreementsDispatch({ type: "banks-list", value: [] });
        }
    }
    console.log(agreementsState?.selectedPayModes, "agreementsState?.selectedPayModes");
    async function getBanks(): Promise<any[]> {

        let preferneces = getScopes?.find(
            (AllScopes: any) =>
                AllScopes?.preferenceType === PREFERENCE_TYPES?.BANK_NAMES
        );
        agreementsDispatch({ type: "banks-list", value: preferneces?.preferenceInfo?.bankNames?.filter((objItem: any) => objItem) });
        const objBanksList = preferneces?.preferenceInfo?.bankNames?.filter((obj: any) => obj)?.map((item: any) => { return { label: item, value: item } });
        if (objBanksList) {
            return [...objBanksList];
        } else {
            return [];
        }
    }

    async function handleBankSelection(val: any) {
        if (val) {
            console.log(agreementsState?.banksList, val?.value, "response11111");
            agreementsDispatch({ type: "selected-banks", value: val?.value ? val?.value : null });
        } else {
            agreementsDispatch({ type: "selected-banks", value: null });
        }
    }

    async function handleChange(e: React.ChangeEvent<HTMLInputElement>, objType: string) {
        let value = e.target.value;
        if (objType !== "refno" && objType !== "remarks") {
            // ✅ Remove all invalid characters except digits and one decimal point
            value = value.replace(/[^0-9.]/g, "");

            // ✅ Allow only one dot
            const parts = value.split(".");
            if (parts.length > 2) {
                value = parts[0] + "." + parts.slice(1).join("");
            }

            // ✅ Restrict to two decimals
            if (parts[1]?.length > 2) {
                value = parts[0] + "." + parts[1].slice(0, 2);
            }

            if (objType === "submissionamt") {
                if (Number(value) < Number((selectedPayments?.tds ?? 0) + (selectedPayments?.disAllwnAmt ?? 0))) {
                    message.error("Submission Amount should not be less then combination of TDS Amount and Disallowance Amount");
                    setSelectedPayments((obj: any) => ({ ...obj, tds: null, disAllwnAmt: null }));
                    return;
                }
                setSelectedPayments((obj: any) => ({ ...obj, submisnAmt: value }));
            }
            if (objType === "tds") {
                if (Number(value) > Number((selectedPayments?.submisnAmt ?? 0) - (selectedPayments?.disAllwnAmt ?? 0))) {
                    message.error("TDS Amount should not be greater then Submission Amount");
                    setSelectedPayments((obj: any) => ({ ...obj, tds: null }));
                    return;
                }
                setSelectedPayments((obj: any) => ({ ...obj, tds: value }));
            }
            if (objType === "disallowamt") {
                if (Number(value) > Number((selectedPayments?.submisnAmt ?? 0) - selectedPayments?.tds ?? 0)) {
                    message.error("DisAllowance Amount should not be greater then Submission Amount-TDS Amount");
                    setSelectedPayments((obj: any) => ({ ...obj, disAllwnAmt: null }));
                    return;
                }
                setSelectedPayments((obj: any) => ({ ...obj, disAllwnAmt: value }));
            }

        } else if (objType === "refno") {
            value = value.replace(/[^a-zA-Z0-9]/g, "");
            const isValid = /^[a-zA-Z0-9]*$/.test(value);
            if (isValid) {
                setSelectedPayments((obj: any) => ({ ...obj, refNo: value }));
            }
        } else {

            let objCorpDeposits: any = agreementsState.selectedEmpDeposit;
            if (!objCorpDeposits) {
                objCorpDeposits = {
                    remarks: value
                };
            } else {
                objCorpDeposits.remarks = value;
            }

            agreementsDispatch({ type: "selected-empDepositList", value: objCorpDeposits });
        }
    };

    const AddPaymetDetails = async () => {
        console.log(agreementsState, selectedPayments, "agreementsStateagreementsState");
        const payMode = agreementsState?.selectedPayModes?.value;
        const bank = agreementsState?.selectedBank;
        const refNo = selectedPayments?.refNo?.trim();
        const submissionAmt = selectedPayments?.submisnAmt;
        const tds = selectedPayments?.tds;
        const disAllowAmt = selectedPayments?.disAllwnAmt;
        console.log(refNo, "AddPaymetDetailsAddPaymetDetails");

        let today = moment().startOf("day").unix();
        let DeathDateTime = moment(selectedPayments?.paymentDate ?? new Date()).startOf("day").unix();
        if (today < DeathDateTime) {
            message.warning("Future dates are not allowed");
            getSafeDefaultDateTime();

        }

        // ✅ Validation checks
        if (!payMode) {
            message.error("Please select a payment mode.");
            return;
        }

        if (!bank) {
            message.error("Please select a bank.");
            return;
        }

        if (!refNo) {
            message.error("Please enter reference number.");
            return;
        }

        if (!submissionAmt || isNaN(Number(submissionAmt)) || Number(submissionAmt) <= 0) {
            message.error("Please enter a valid submission amount.");
            return;
        }

        if (tds && isNaN(Number(tds))) {
            message.error("Please enter a valid TDS amount.");
            return;
        }

        if (disAllowAmt && isNaN(Number(disAllowAmt))) {
            message.error("Please enter a valid disallow amount.");
            return;
        }
        let objPayments: any = {
            paymentMethod: payMode,
            bank: bank,
            gatewayReferenceNo: refNo,
            paymentAmount: Number(submissionAmt ?? 0),
            tds: Number(tds ?? 0),
            disAllowAmt: Number(disAllowAmt ?? 0),
            paymentDisplayId: null,
            paymentStatus: 'captured',
            paymentDate: selectedPayments?.paymentDate ?? moment(new Date()).unix(),
            userName: loggedInUser?.userName,
            fullName: loggedInUser?.user_metadata?.fullName,
            paymentReceivedBy: loggedInUser?.resourceId,
            paymentGateway: PAYMENT_MODES?.CORPORATE_DEPOSIT
        }
        setSelectedPayments(prev => ({
            ...prev,
            refNo: null,
            submisnAmt: null,
            tds: null,
            disAllwnAmt: null
        }));

        agreementsDispatch({ type: "selected-payModes", value: null });
        agreementsDispatch({ type: "selected-banks", value: null });

        agreementsDispatch({ type: "add-payments", value: objPayments });

        message.success("Payment details added successfully!");
    };


    const deletePaymodes = async (objIndex: number) => {
        agreementsDispatch({ type: "remove-payments", value: objIndex });
    }

    const submitPaymentHandler = async () => {
        try {
            if (agreementsState?.addPayments?.length === 0) {
                message.warning("Please add payment details before submitting..!!!");
                return;
            }
            if (!agreementsState?.selectedEmpDeposit?.remarks) {
                message.warning("Please Enter Remarks..!!!");
                return;
            }
            // debugger;
            let objCorporateDepositSchema: any = {
                corporateDepositId: agreementsState?.selectedEmpDeposit?.corporateDepositId,
                corporateDepositdisplayId: agreementsState?.selectedEmpDeposit?.corporateDepositDisplayId,
                clientId: loggedInUser?.clientId,
                employerInfo: {
                    employerId: agreementsState?.selectedEmployer?.employerId,
                    employerName: agreementsState?.selectedEmployer?.employerName,
                    employerDisplayId: agreementsState?.selectedEmployer?.employerDisplayId,
                    employerSpocDetails: agreementsState?.selectedEmployer?.contactInfo
                },
                trasactionType: 'credit',
                transactionAmount: Number(agreementsState?.addPayments?.reduce(
                    (acc: any, item: any) => acc + Number(item?.paymentAmount),
                    0
                )),
                tdsAmount: Number(agreementsState?.addPayments?.reduce(
                    (acc: any, item: any) => acc + Number(item?.tds),
                    0
                )),
                disAllowanceAmount: Number(agreementsState?.addPayments?.reduce(
                    (acc: any, item: any) => acc + Number(item?.disAllowAmt),
                    0
                )),
                holdFunds: agreementsState?.selectedEmpDeposit?.holdFunds ?? 0,
                remarks: agreementsState?.selectedEmpDeposit?.remarks,
                corpDepositHistory: agreementsState?.addPayments
            }

            const objResponse = await OrdersService.createCorporateDeposits(objCorporateDepositSchema);
            
            if (objResponse?.data?.status === 'success') {
                message.success("corporate deposit completed successfully...!");
                agreementsDispatch({ type: "add-payments", value: null });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
                agreementsDispatch({ type: "selected-employer", value: null });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
                agreementsDispatch({ type: "selected-empDepositListHis", value: null });
                
                return;
            }
        }
        catch (error: any) {
            message.error(`error - ${error}`);
            return;
        }

    }

    function getSafeDefaultDateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = (now.getMonth() + 1).toString().padStart(2, "0");
        const day = now.getDate().toString().padStart(2, "0");
        const hours = now.getHours().toString().padStart(2, "0");
        const minutes = now.getMinutes().toString().padStart(2, "0");

        const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
        return currentDateTime;
    }
    const handleRefundDateForCombinePayementMode = async (e: any) => {
        let today = moment().startOf("day").unix();
        let DeathDateTime = moment(e.target.value).startOf("day").unix();
        if (today < DeathDateTime) {
            message.warning("Future dates are not allowed");
            setSelectedPayments((obj: any) => ({ ...obj, paymentDate: moment(new Date()).unix() }));
            // return;
        }
        setSelectedPayments((obj: any) => ({ ...obj, paymentDate: moment(e.target.value).unix() }));
    };

    return <>
        <div className="py-2 flex flex-col items-start">
            {/* Corporate name input */}
            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[950px] mb-4">
                <div className="flex flex-row justify-between gap-8 text-sm text-gray-800">
                    <div className="grid grid-cols-3 gap-2 w-[950px]">
                        <span className="font-semibold">Corporate Name</span>
                        <span>:</span>
                        <span>
                            <DebounceSelect tabIndex={0} value={agreementsState?.selectedEmployer?.employerName} allowClear onChange={handleEmployerSelection} placeholder="Search and Select Employer" noFoundContent={"No Employers Found"} className="w-full" id="employerName" fetchOptions={handleEmployerName} />
                        </span>
                    </div>
                </div>
            </div>

            {/* ✅ Corporate Info Section (sticky while scrolling) */}

            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[950px]">
                <div className="flex flex-row justify-between gap-8 text-sm text-gray-800">

                    {/* Left section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Corporate Name</span>
                        <span>:</span>
                        <span>{agreementsState?.selectedEmployer?.employerName}</span>

                        <span className="font-semibold">Corporate Id</span>
                        <span>:</span>
                        <span>{agreementsState?.selectedEmployer?.employerDisplayId}</span>

                        <span className="font-semibold">Contact No</span>
                        <span>:</span>
                        <span>{agreementsState?.selectedEmployer?.contactInfo?.phoneNumber}</span>
                    </div>


                    {/* Right section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Address</span>
                        <span>:</span>
                        <span>{agreementsState?.selectedEmployer?.contactInfo?.address}</span>
                        <span className="font-semibold">Deposit Balance</span>
                        <span>:</span>
                        <span>{agreementsState?.selectedEmpDeposit?.totalBalance ? agreementsState?.selectedEmpDeposit?.totalBalance : "N/A"}</span>
                    </div>
                </div>
            </div>

            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[950px]">
                <div className="flex flex-row justify-between gap-8 text-sm text-gray-800">

                    {/* Left section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Payment Mode(s)</span>
                        <span>:</span>
                        <span> <DebounceSelect tabIndex={1} value={agreementsState?.selectedPayModes?.value} className={`w-full ${!agreementsState?.selectedPayModes?.value ? "border-red-500" : "border-gray-300"
                            }`} allowClear onChange={handlePayModeSelection} placeholder="Search and Select paymodes" noFoundContent={"No Paymodes Found"} id="payModes" fetchOptions={getPayModes} /></span>

                        <span className="font-semibold">Choose Bank</span>
                        <span>:</span>
                        <span><DebounceSelect tabIndex={2} className={`w-full ${!agreementsState?.selectedBank ? "border-red-500" : "border-gray-300"
                            }`} value={agreementsState?.selectedBank} allowClear onChange={handleBankSelection} placeholder="Search and Select bank" noFoundContent={"No Paymodes Found"} id="payModes" fetchOptions={getBanks} /></span>

                        <span className="font-semibold">Reference No</span>
                        <span>:</span>
                        <span><input type="text" id='txtRefNo' tabIndex={3} name='txtRefNo' className={`w-full ${selectedPayments?.refNo === null || selectedPayments?.refNo === "" || selectedPayments?.refNo === undefined ? "border-red-500" : "border-gray-300"
                            }`} value={selectedPayments?.refNo ?? ""} maxLength={25} placeholder="Enter Reference No" onChange={(e: any) => handleChange(e, "refno")} /></span>

                        <span className="font-semibold">Payment Date</span>
                        <span>:</span>
                        <span> <div> <input
                            type="datetime-local"
                            name="refundDate"
                            defaultValue={getSafeDefaultDateTime()}
                            max={getSafeDefaultDateTime()}
                            id="dateEnd"
                            onChange={(e) =>
                                handleRefundDateForCombinePayementMode(e)
                            }
                            className="relative col-span-6 h-8 md:col-span-6 rounded-md border border-gray-300 px-3 py-2 shadow-sm"
                        /></div></span>
                    </div>

                    {/* Right section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Submission Amount</span>
                        <span>:</span>
                        <span><input type="text" id='txtSubmissionAmt' tabIndex={4} className={`border rounded px-2 py-1 ${selectedPayments?.submisnAmt === null || selectedPayments?.submisnAmt === "" || selectedPayments?.submisnAmt === undefined ? "border-red-500" : "border-gray-300"
                            }`} value={selectedPayments?.submisnAmt ?? ""} maxLength={12} name='txtSubmissionAmt' placeholder="Enter Submission Amt" onChange={(e: any) => handleChange(e, "submissionamt")} /></span>

                        <span className="font-semibold">TDS</span>
                        <span>:</span>
                        <span><input type="text" id='txtTdsAmt' tabIndex={5} name='txtTdsAmt' className={`border rounded px-2 py-1 ${selectedPayments?.tds === null || selectedPayments?.tds === undefined || selectedPayments?.tds === "" ? "border-red-500" : "border-gray-300"
                            }`} value={selectedPayments?.tds ?? ""} placeholder="Enter TDS Amt" maxLength={12} onChange={(e: any) => handleChange(e, "tds")} /></span>
                        <span className="font-semibold">DisAllowance Amt</span>
                        <span>:</span>
                        <div className="flex items-center justify-between">
                            <span><input
                                type="text"
                                id="txtDisAllowAmt"
                                name="txtDisAllowAmt"
                                tabIndex={6}
                                value={selectedPayments?.disAllwnAmt ?? ""}
                                onChange={(e: any) => handleChange(e, "disallowamt")}
                                maxLength={12}
                                placeholder="Enter DisAllowance Amt"
                                className={`border rounded px-2 py-1 ${selectedPayments?.disAllwnAmt === null || selectedPayments?.disAllwnAmt === undefined || selectedPayments?.disAllwnAmt === "" ? "border-red-500" : "border-gray-300"
                                    }`}

                                title="Enter a valid amount (up to 2 decimals)"
                            /></span>
                            <button
                                id="btnAdd"
                                name="btnAdd"
                                title="Add"
                                tabIndex={7}
                                onClick={AddPaymetDetails}
                                className="ml-3 bg-blue-500 hover:bg-blue-600 text-white font-medium px-3 py-1 rounded flex items-center gap-1"
                            >
                                Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div
                ref={tableContainerRef}
                onScroll={handleScroll}
                className="h-[280px] overflow-auto border rounded-lg shadow-sm"
            >
                <Table
                    columns={columns}
                    dataSource={agreementsState?.addPayments}
                    pagination={false}
                    size="middle"
                    rowKey="key"
                />
                {loading && (
                    <div className="absolute bottom-2 left-0 right-0 flex justify-center bg-white/70 py-2">
                        <Spin tip="Loading..." />
                    </div>
                )}
                {!hasMore && (
                    <div className="text-center py-3 text-gray-500 text-sm">
                        🎉 All records loaded
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 gap-2 w-[670px]">

                <span className="font-semibold">Remarks</span>

                <div className="flex items-center justify-between">
                    <span><textarea
                        id="txtRemarks"
                        name="txtRemarks"
                        tabIndex={18}
                        value={agreementsState?.employerDepositList?.remarks}
                        onChange={(e: any) => handleChange(e, "remarks")}
                        maxLength={500}
                        rows={4} cols={50}
                        placeholder="Enter Remarks"
                        className={`resize: none border rounded px-2 py-1 ${!agreementsState?.employerDepositList?.remarks ? "border-red-500" : "border-gray-300"
                            }`}

                        title="Enter a valid amount (up to 2 decimals)"
                    ></textarea></span>
                    <button
                        id="btnSubmit"
                        name="btnSubmit"
                        title="Submit"
                        tabIndex={19}
                        onClick={submitPaymentHandler}
                        className="ml-3 bg-orange-500 hover:bg-orange-600 text-white font-medium px-3 py-1 rounded flex items-center gap-1"
                    >
                        Submit
                    </button>
                </div>
            </div>


        </div>
    </>
}
