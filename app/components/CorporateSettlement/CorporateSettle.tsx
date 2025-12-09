import React, { useEffect, useState, useRef, useReducer } from "react";
import { Table, Spin, Button, Drawer, message, Select, Tooltip, DatePicker } from "antd";
import "antd/dist/antd.css";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import sponsorsService from "../../services/sponsors.service";
import OrdersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import "react-datepicker/dist/react-datepicker.css";
import { MedexOrderStatus } from "../../models/MedexOrder";
import ordersService from "../../services/orders.service";
import { formatDateIST } from "../../utilities/commons";
import dayjs from "dayjs";
import Loader from "../Billing/Loader";

const PAGE_SIZE = 10;

type agreementsStateType = {
    employersList: any[];
    selectedEmployer: any;
    employerDepositList: any[];
    selectedEmpDeposit: any;
    employerDepositListHis: any[];
    selectedEmpDepositHis: any[];
    paymentModes: any[];
    selectedPayModes: any;
    banksList: any;
    selectedBank: any;
    addPayments: any[];
    agreementList: any[];
    selectedAgreement: any;
    ordersList: any[];
    selectedOrdersList: any[];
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
        case "empDepositHis-list":
            return { ...state, employerDepositListHis: action.value };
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
        case "agreement-list":
            return {
                ...state, agreementList: action.value
            };
        case "selected-agreement":
            return {
                ...state, selectedAgreement: action.value
            };
        case "orders-list":
            return { ...state, ordersList: action.value };
        case "selected-ordersList":
            return {
                ...state,
                selectedOrdersList: [...state.selectedOrdersList, action.value],
            };
        case "RESET":
            return initialAgreementState;
        default:
            return { ...state };
    }
}

const initialAgreementState: any = { employersList: [], selectedEmployer: null, employerDepositList: [], employerDepositListHis: [], selectedEmpDeposit: null, selectedEmpDepositHis: null, agreementList: null, selectedAgreement: null };

export default function CorporateSettle(props: any) {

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
        const totalRecords = 100;

        const start = (pageNumber - 1) * PAGE_SIZE;
        const end = Math.min(start + PAGE_SIZE, totalRecords);

        const newData = Array.from({ length: end - start }, (_, i) => ({
            key: start + i + 1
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

    const numericHandler = (e: any, record: any, index: number, type: string) => {
        let value = e.target.value;
        if (type !== 'remarks' && type !== 'claimNo') {
            value = value.replace(/[^0-9.]/g, "");
            const parts = value.split(".");
            if (parts.length > 2) {
                value = parts[0] + "." + parts.slice(1).join("");
            }

            if (parts[1]?.length > 2) {
                value = parts[0] + "." + parts[1].slice(0, 2);
            }

            if (type === 'tdsAmt' || type === 'disAmt' || type === 'settleAmt') {
                if (type === 'tdsAmt') {
                    if (Number(((record?.employerBalanceAmount ?? record?.employerToPay) * 10) / 100) < Number(value)) {
                        message.warning('Amount should not be more then 10 % of the settlement amount...!!! ');
                        return;
                    }
                    if (Number((record?.employerBalanceAmount ?? record?.employerToPay)) < Number(value) + Number(record?.settleAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 90) / 100) + Number(record?.disallowanceAmt ?? 0)) {
                        message.warning('Amount should not be more then credit amount...!!! ');
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.tdsAmt = 0;
                            }
                        });
                        return;
                    }
                    else {
                        let objBal = Number(record?.employerBalanceAmount ?? record?.employerToPay) - (Number(value) + Number(record?.disallowanceAmt ?? 0) + Number(record?.settleAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 90) / 100));
                        if (objBal <= 0) {
                            objBal = 0;
                        }
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.Balance = objBal;
                            }
                        });
                    }
                }
                if (type === 'disAmt') {
                    if (Number((record?.employerBalanceAmount ?? record?.employerToPay)) < Number(value) + Number(record?.settleAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 90) / 100) + Number(record?.tdsAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 10) / 100)) {
                        message.warning('Amount should not be more then credit amount...!!! ');
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.disallowanceAmt = 0;
                            }
                        });
                        return;
                    }
                    else {
                        let objBal = Number((record?.employerBalanceAmount ?? record?.employerToPay)) - (Number(value) + Number(record?.tdsAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 10) / 100) + Number(record?.settleAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * 90) / 100));
                        if (objBal <= 0) {
                            objBal = 0;
                        }
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.Balance = objBal;
                            }
                        });
                    }
                }
                if (type === 'settleAmt') {
                    // debugger;
                    if (Number((record?.employerBalanceAmount ?? record?.employerToPay)) < Number(value) + Number(record?.tdsAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * (100 - 90)) / 100) + Number(record?.disallowanceAmt ?? 0)) {
                        message.warning('Amount should not be more then credit amount...!!! ');
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.settleAmt = 0;
                            }
                        });
                        return;
                    } else {
                        let objBal = Number((record?.employerBalanceAmount ?? record?.employerToPay)) - (Number(value) + Number(record?.tdsAmt ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * (100 - 90)) / 100) + Number(record?.disallowanceAmt ?? 0));
                        if (objBal <= 0) {
                            objBal = 0;
                        }
                        agreementsState.ordersList.map((objsettle: any) => {
                            if (objsettle?.orderBillId === record?.orderBillId) {
                                objsettle.Balance = objBal;
                            }
                        });
                    }
                }
            }
        }

        agreementsState.ordersList.map((objsettle: any) => {
            if (objsettle?.orderBillId === record?.orderBillId) {
                // debugger;
                if (type === 'claimNo') {
                    objsettle.approvalNo = value;
                }
                if (type === 'settleAmt') {
                    objsettle.settleAmt = Number(value);
                }
                if (type === 'tdsAmt') {
                    objsettle.tdsAmt = Number(value);
                }
                if (type === 'disAmt') {
                    objsettle.disallowanceAmt = Number(value);
                }
                if (type === 'remarks') {
                    objsettle.remarks = value;
                }
                if (type === 'settleDt') {
                    objsettle.settlementDate = value;
                }

            }
        });
        agreementsDispatch({ type: 'orders-list', value: agreementsState?.ordersList });
    }

    const onSelectChangeHandler = (e: any, record: any) => {

        if (agreementsState?.selectedEmpDepositHis?.length === 0) {
            message.warning('Please select deposit');
            e.target.checked = false;
            return;
        }

        agreementsState.ordersList.map((objsettle: any) => {
            if (objsettle?.orderBillId === record?.orderBillId) {
                objsettle.isSelected = e.target.checked;
            }
        });

        let objAllSubmisnAmt = agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
            const total = Number(Number(item?.paymentInfo?.[0]?.paymentAmount)) || 0
            return accumulator + total;
        }, 0);

        let objAllTdsAmt = agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
            const total = Number(Number(item?.paymentInfo?.[0]?.tds)) || 0
            return accumulator + total;
        }, 0);

        let objAllDisAllwncAmt = agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
            const total = Number(Number(item?.paymentInfo?.[0]?.disAllowAmt)) || 0
            return accumulator + total;
        }, 0);


        let objValidatingSetAmount = agreementsState.ordersList?.reduce((accumulator: any, item: any) => {
            const total = item?.isSelected === true ? Number(item?.settleAmt ?? (item?.employerToPay * 90) / 100) : 0
            return accumulator + total;
        }, 0);

        let objValidatingTdsAmount = agreementsState.ordersList?.reduce((accumulator: any, item: any) => {
            const total = item?.isSelected === true ? Number(item?.tdsAmt ?? (item?.employerToPay * 10) / 100) : 0
            return accumulator + total;
        }, 0);

        let objValidatingDisAmount = agreementsState.ordersList?.reduce((accumulator: any, item: any) => {
            const total = item?.isSelected === true ? Number(item?.disallowanceAmt ?? 0) : 0
            return accumulator + total;
        }, 0);
        if (Number(objAllSubmisnAmt) < Number(objValidatingSetAmount)) {
            message.warning('settle amount is Exceeed then available settlement amount');
            agreementsState.ordersList.map((objsettle: any) => {
                debugger;
                if (objsettle?.orderBillId === record?.orderBillId) {
                    objsettle.isSelected = false;
                    e.target.checked = false;
                }
            });
            return false;
        }

        if (Number(objAllTdsAmt) < Number(objValidatingTdsAmount)) {
            message.warning('tds amount is Exceeed then available tds amount');
            agreementsState.ordersList.map((objsettle: any) => {
                debugger;
                if (objsettle?.orderBillId === record?.orderBillId) {
                    objsettle.isSelected = false;
                    e.target.checked = false;
                }
            });
            return false;
        }
        if (Number(objAllDisAllwncAmt) < Number(objValidatingDisAmount)) {
            message.warning('disallowance amount is Exceeed then available disallowance amount');
            agreementsState.ordersList.map((objsettle: any) => {
                debugger;
                if (objsettle?.orderBillId === record?.orderBillId) {
                    objsettle.isSelected = false;
                    e.target.checked = false;
                }
            });
            return false;
        }
    }

    const columns: any = [
        // ---------- STATIC LEFT COLUMNS ----------
        {
            title: "S.No",
            dataIndex: "key",
            key: "key",
            width: 70,
            align: "center",
            fixed: "left",
            render: (value: any, record: any, index: number) => (
                <div className="w-max">{index + 1}</div>
            )
        },

        {
            title: "UHID",
            dataIndex: "appUserDisplayId",
            key: "appUserDisplayId",
            width: 120,
            fixed: "left",
            render: (value: any, record: any, index: number) => record?.customerInfo?.appUserDisplayId,
        },

        { title: "Visit Id", dataIndex: "visitDisplayId", key: "visitDisplayId", width: 110, fixed: "left" },
        { title: "Bill No", dataIndex: "orderBillId", key: "orderBillId", width: 120, fixed: "left" },

        {
            title: "Patient Name",
            dataIndex: "fullName",
            key: "fullName",
            width: 200,
            fixed: "left",
            render: (value: any, record: any, index: number) => record?.customerInfo?.fullName,
        },

        {
            title: "Bill Date",
            dataIndex: "billDateInfo.billCreatedAt",
            key: "billDateInfo.billCreatedAt",
            width: 150,
            fixed: "left",
            render: (value: any, record: any, index: number) =>
                <div className="w-32 px-2 py-1 border rounded">
                    {Number(record?.billDateInfo?.billCreatedAt) > 0
                        ? formatDateIST(record?.billDateInfo?.billCreatedAt)
                        : "--"}
                </div>

        },

        { title: "Bill Amt", dataIndex: "totalAfterDiscount", key: "totalAfterDiscount", width: 130, fixed: "left" },
        { title: "Customer Paid Amt", dataIndex: "amountPaid", key: "amountPaid", width: 130, fixed: "left" },
        {
            title: "Corporate Paid Amt", dataIndex: "corporatePaidAmt", key: "corporatePaidAmt", width: 130, fixed: "left",
            render: (value: any, record: any, index: number) =>
                <div className="w-32 px-2 py-1 border rounded">
                    {record?.employerPayments?.reduce((accumulator: any, item: any) => {
                        const total = Number(Number(item?.paymentAmount)) || 0
                        return accumulator + total;
                    }, 0)}
                </div>
        },
        {
            title: "Credit Amt", dataIndex: "employerToPay", key: "employerToPay", width: 180,
            render: (value: any, record: any, index: number) =>
                <div className="w-32 px-2 py-1 border rounded">
                    {value}
                </div>
        },

        // ---------- SCROLLABLE COLUMNS ----------
        {
            title: "Claim No",
            dataIndex: "claimNo",
            key: "claimNo",
            width: 180,
            render: (value: any, record: any, index: number) => (
                <input className="w-32 px-2 py-1 border rounded" disabled={record?.employerBalanceAmount === 0 ? true : false} maxLength={20} onChange={(e) => numericHandler(e, record, index, 'claimNo')} type="text" value={value} />
            ),
        },
        {
            title: "Settle Amt",
            dataIndex: "settleAmt",
            key: "settleAmt",
            width: 180,
            render: (value: any, record: any, index: number) => (
                <input className="w-32 px-2 py-1 border rounded" maxLength={10} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(e) => numericHandler(e, record, index, 'settleAmt')} type="text" value={value ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * (100 - 10)) / 100} />
            ),
        },

        {
            title: "TDS Amt",
            dataIndex: "tdsAmt",
            key: "tdsAmt",
            width: 180,
            render: (value: any, record: any, index: number) => (
                <input className="w-32 px-2 py-1 border rounded" maxLength={10} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(e) => numericHandler(e, record, index, 'tdsAmt')} type="text" value={value ?? ((record?.employerBalanceAmount ?? record?.employerToPay) * (100 - 90)) / 100} />
            ),
        },

        {
            title: "Disallowance Amt",
            dataIndex: "disallowanceAmt",
            key: "disallowanceAmt",
            width: 180,
            render: (value: any, record: any, index: number) => (
                <input className="w-32 px-2 py-1 border rounded" maxLength={10} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(e) => numericHandler(e, record, index, 'disAmt')} type="text" value={record?.disallowanceAmt ?? value} />
            ),
        },

        {
            title: "Balance", dataIndex: "Balance", width: 150,
            render: (value: any, record: any, index: number) => (
                <input disabled className="w-32 px-2 py-1 border rounded" maxLength={10} type="text" value={record?.Balance ?? value} />
            )
        },
        { title: "Status", dataIndex: "Status", width: 180 },

        {
            title: "Remarks",
            dataIndex: "remarks",
            key: "remarks",
            width: 260,
            render: (value: any, record: any, index: number) => (
                <input className="w-50 px-2 py-1 border rounded" maxLength={200} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(e) => numericHandler(e, record, index, 'remarks')} type="text" value={value} />
            ),
        },

        {
            title: "Settlement Date",
            dataIndex: "settlementDate",
            key: "settlementDate",
            width: 250,
            render: (value: any, record: any, index: number) => (
                <DatePicker format="DD/MM/YYYY" className="w-32 px-2 py-1 border  rounded" size="middle" showToday={true} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(date, dateString) => handleDateChange(date, dateString, record, index)} disabledDate={(current) => current && current > dayjs().endOf("day")} />
                // <input className="w-32 px-2 py-1 border rounded" onChange={(e) => numericHandler(e, record, index, 'settleDt')} type="text" value={value} />
            ),
        },

        // ---------- FIXED RIGHT ----------
        {
            title: "Select",
            key: "select",
            dataIndex: "select",
            width: 90,
            fixed: "right",
            align: "center",
            render: (value: any, record: any, index: number) => (
                <input type="checkbox" checked={record?.isSelected ?? value} disabled={record?.employerBalanceAmount === 0 ? true : false} onChange={(e: any) => onSelectChangeHandler(e, record)} />
            ),
        },
    ];

    const deletePaymodes = async (objIndex: number) => {
        agreementsDispatch({ type: "remove-payments", value: objIndex });
    }

    //handle corporates

    async function handleEmployerSelection(val: any) {
        try {
            if (val) {
                const selectedEmp = agreementsState?.employersList?.find((item: any) => item.employerId === val?.value);

                if (selectedEmp) {
                    agreementsDispatch({ type: "selected-employer", value: selectedEmp });

                    const objCorpDeposits: any = await OrdersService.getCorporateDeposits(selectedEmp?.employerId, selectedEmp?.employerDisplayId);

                    if (objCorpDeposits?.data?.CorporateDeposit) {
                        agreementsDispatch({ type: "selected-empDepositList", value: objCorpDeposits?.data?.CorporateDeposit });
                    }
                    if (objCorpDeposits?.data?.corporateDepositHis) {
                        agreementsDispatch({ type: "empDepositHis-list", value: objCorpDeposits?.data?.corporateDepositHis });
                    }

                } else {
                    agreementsDispatch({ type: "selected-employer", value: null });
                    agreementsDispatch({ type: "empDeposit-list", value: [] });
                    agreementsDispatch({ type: "empDepositHis-list", value: [] });
                    agreementsDispatch({ type: "selected-empDepositList", value: null });
                    agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                    agreementsDispatch({ type: "selected-agreement", value: null });
                }
            } else {
                agreementsDispatch({ type: "selected-employer", value: null });
                agreementsDispatch({ type: "empDeposit-list", value: [] });
                agreementsDispatch({ type: "empDepositHis-list", value: [] });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
                agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                agreementsDispatch({ type: "selected-agreement", value: null });
            }
            agreementsDispatch({ type: "orders-list", value: [] });
        } catch (error: any) {
            console.error(error);
        }
    }

    // console.log(agreementsState, "agreementsStateagreementsState");

    async function handleEmployerName(val: any): Promise<any[]> {
        if (val && val?.length >= 3) {
            const response = await sponsorsService.getEmployersByName(val);
            agreementsDispatch({ type: "employer-list", value: response?.data?.employers });
            // debugger;
            const agreements = response?.data?.employers?.map((item: any) => { return { label: item?.employerName, value: item?.employerId } });
            return [...agreements];
        } else {
            agreementsDispatch({ type: "employer-list", value: [] });
            agreementsDispatch({ type: "empDeposit-list", value: [] });
            agreementsDispatch({ type: "empDepositHis-list", value: [] });
            agreementsDispatch({ type: "selected-empDepositList", value: null });
            agreementsDispatch({ type: "selected-empDepositHisList", value: null });
            agreementsDispatch({ type: "agreement-list", value: [] });
            return [];
        }
    }

    // getting agreement details by corporate
    async function handleAgreementName(val: any): Promise<any[]> {
        if (val && val?.length >= 3) {
            // debugger;
            const response = await sponsorsService.getAgreementBySponsorId(agreementsState?.selectedEmployer?.employerId, val);
            agreementsDispatch({ type: "agreement-list", value: response?.agreements });
            // debugger;
            const agreements = response?.agreements.map((item: any) => { return { label: item.agreementName, value: `${item.agreementId}~${item?.agreementName}` } });
            return [...agreements];
        } else {
            agreementsDispatch({ type: "agreement-list", value: [] });
            return [];
        }
    }

    async function handleAgreementSelection(val: any) {
        try {
            if (val) {
                // debugger;
                const selectedAgreement = agreementsState?.agreementList?.find((item: any) => item?.agreementId === val?.value?.split('~')?.[0] && item?.employerInfo?.employerId === agreementsState?.selectedEmployer?.employerId);
                if (selectedAgreement) {
                    agreementsDispatch({ type: "selected-agreement", value: selectedAgreement });
                } else {
                    agreementsDispatch({ type: "selected-agreement", value: null });
                    agreementsDispatch({ type: "selected-empDepositList", value: null });
                    agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                }
            } else {
                agreementsDispatch({ type: "selected-agreement", value: null });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
                agreementsDispatch({ type: "selected-empDepositHisList", value: null });
            }
            agreementsDispatch({ type: "orders-list", value: [] });
        } catch (error: any) {
            console.error(error);
        }
    }

    async function onDepositChangeHandler(e: any[]) {
        try {
            debugger;
            console.log("Selected:", e);
            const objValue = agreementsState?.employerDepositListHis?.filter((objDep: any) =>
                objDep?.paymentInfo?.some((objPay: any) => e?.includes(objPay?.paymentDisplayId))
            );
            if (objValue) {
                agreementsDispatch({ type: "selected-empDepositHisList", value: objValue });
                setSelectedFilter((obj: any) => ({
                    ...obj, depositId: e
                }));
            }
            else {
                agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                setSelectedFilter((obj: any) => ({
                    ...obj, depositId: null
                }));
            }
            agreementsDispatch({ type: "orders-list", value: [] });
            console.log(e, objValue, "onDepositChangeHandler");

        } catch (error: any) {
            console.error(error);
        }
    }
    async function onStatusChangeHandler(e: any) {
        setSelectedFilter((obj: any) => ({
            ...obj, status: e.target.value
        }));
    }
    async function searchOnclickHandler() {
        try {
            debugger;
            if (!agreementsState?.selectedEmployer?.employerName) {
                message.warning("Please Select Employer Before Search ");
                return;
            }
            let objpayload: any = {};
            if (agreementsState?.selectedEmployer?.employerName) {
                objpayload.corporate = agreementsState?.selectedEmployer?.employerId;
            }
            if (agreementsState?.selectedAgreement?.agreementId) {
                objpayload.agreement = agreementsState?.selectedAgreement?.agreementId;
            }
            if (selectedFilter && selectedFilter?.from > selectedFilter?.to) {
                message.warning("Please Select Date Properly...!!! ");
                return;
            }
            if (selectedFilter?.from) {
                objpayload.dates = selectedFilter?.from;
            }
            if (selectedFilter?.to) {
                objpayload.dates = objpayload.dates + "," + selectedFilter?.to;
            }
            if (selectedFilter?.status) {
                objpayload.orderStatus = selectedFilter?.status;
            }
            if (selectedFilter?.commonSearch) {
                objpayload.search = selectedFilter?.commonSearch;
            }
            console.log(loggedInUser?.decodedTokenInfo, selectedFilter, "loggedInUser?.decodedTokenInfo?.authToken");
            // objpayload.authToken = loggedInUser?.decodedTokenInfo?.authToken;

            const obj: any = await ordersService.getCorporateOrders(objpayload);
            agreementsDispatch({ type: "orders-list", value: obj?.orders });
            // alert('hitted successfully...!!!');

        } catch (error) {
            console.error(error);
        }
    }

    async function searchByCommonHandler(e: any) {
        setSelectedFilter((obj: any) => ({
            ...obj, commonSearch: e.target.value
        }));
    }

    const [selectedFilter, setSelectedFilter] = useState({ from: null, to: null, status: null, depositId: null, commonSearch: null, commonRemarks: null });

    const handleDateChange = (date: any, dateString: any, record: any, index: Number) => {
        console.log("Dayjs object:", date);            // Full Dayjs object
        console.log("Formatted string:", dateString);  // "DD/MM/YYYY"

        const unixStart = moment.tz(dateString, "DD/MM/YYYY", "Asia/Kolkata").unix();

        agreementsState.ordersList.map((objsettle: any) => {
            if (objsettle?.orderBillId === record?.orderBillId) {
                objsettle.settlementDate = unixStart;
            }
        });
        agreementsDispatch({ type: 'orders-list', value: agreementsState?.ordersList });

    };

    // console.log(agreementsState?.ordersList, "agreementsState?.ordersList");

    const handleFromDateChange = (date: any, dateString: any) => {
        console.log("Dayjs object:", date);
        console.log("Formatted string:", dateString);

        setSelectedFilter((obj: any) => ({
            ...obj, from: dateString
        }));
        agreementsDispatch({ type: "orders-list", value: [] });
    };

    const handleToDateChange = (date: any, dateString: any) => {
        console.log("Dayjs object:", date);
        console.log("Formatted string:", dateString);

        setSelectedFilter((obj: any) => ({
            ...obj, to: dateString
        }));
        agreementsDispatch({ type: "orders-list", value: [] });
    };

    async function saveClickHandler() {
        // debugger;
        if (agreementsState?.selectedEmpDepositHis?.length === 0) {
            message.warning("Please select deposits before proceed to save...!!! ");
            return;
        }
        if (agreementsState?.ordersList?.filter((objFil: any) => objFil?.isSelected === true && (!objFil?.approvalNo || !objFil?.settleAmt ||!objFil?.settlementDate))?.length > 0) {
            message.warning("Please enter claimNo or settle Amount or settled date for selected records...!! ");
            return;
        }
        if (agreementsState?.ordersList?.some((obj: any) => obj?.isSelected === true)) {
            let payload: any = {
                employerId: agreementsState?.selectedEmployer?.employerId,
                agreementId: agreementsState?.selectedAgreement?.agreementId,
                selectedDeposits: agreementsState?.selectedEmpDepositHis,
                settleBills: agreementsState?.ordersList?.filter((objFil: any) => objFil?.isSelected === true)?.map((obj: any) => ({
                    orderBillId: obj?.orderBillId,
                    employerToPay: obj?.employerToPay,
                    claimNo: obj?.approvalNo,
                    settleAmt: obj?.settleAmt,
                    tdsAmt: obj?.tdsAmt,
                    disallowanceAmt: obj?.disallowanceAmt,
                    remarks: obj?.remarks,
                    settledAt: obj?.settlementDate,
                    balance: Number(obj?.employerToPay ?? 0) - Number(obj?.settleAmt ?? 0) - Number(obj?.tdsAmt ?? 0) - Number(obj?.disAllowAmt ?? 0)
                })),
                commonRemarks: agreementsState?.selectedFilter?.commonRemarks,
            }
            const objReturn = await OrdersService.saveCorporateOrdersSettle(payload);
            message.success("Selected bills are settled successfully...!!! ");
            agreementsDispatch({ type: "RESET" });
            return;
        } else {
            message.warning("Please select atleast one order before submit ");
            return;
        }
    }

    return <>
        <div className="w-full bg-white p-2 rounded-lg shadow-md border mb-4">
            <div className="py-2">
                <span className="text-2xl font-bold text-orange-400">
                    Sponsor Settlement
                </span>
            </div>
            {/* first row */}
            <div className="grid grid-cols-2 gap-4 mb-1 items-center">
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Corporate</label>
                    <DebounceSelect className="w-full" tabIndex={0} value={agreementsState?.selectedEmployer?.employerName} allowClear onChange={handleEmployerSelection} placeholder="Select Corporate" noFoundContent={"No Employers Found"} id="employerName" fetchOptions={handleEmployerName} />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Agreement</label>
                    <DebounceSelect className="w-full" tabIndex={1} value={agreementsState?.selectedAgreement?.agreementName ?? null} allowClear onChange={handleAgreementSelection} placeholder="Select Agreement" noFoundContent={"No Agreements Found"} id="agreementName" fetchOptions={handleAgreementName} />
                </div>


            </div>
            {/* Second row */}
            <div className="grid grid-cols-5 gap-4 mb-1 items-center">
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">From Date</label>
                    <DatePicker format="DD/MM/YYYY" defaultValue={selectedFilter?.from} className="w-full" size="middle" showToday={true} onChange={handleFromDateChange} disabledDate={(current) => current && current > dayjs().endOf("day")} />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">To Date</label>
                    <DatePicker
                        format="DD/MM/YYYY"
                        className="w-full"
                        size="middle"
                        showToday={true}
                        onChange={handleToDateChange}
                        defaultValue={selectedFilter?.to}
                        disabledDate={(current) => current && current > dayjs().endOf("day")}
                    />

                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                    <select placeholder="Select Status" className="w-full h-9 middle" onChange={(e: any) => onStatusChangeHandler(e)} >
                        <option value="">-- Select --</option>
                        <option value={MedexOrderStatus?.CLOSED}>{MedexOrderStatus?.CLOSED}</option>
                        <option value={MedexOrderStatus?.PARTIALLY_CANCELLED}>{MedexOrderStatus?.PARTIALLY_CANCELLED}</option>

                    </select>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Select Deposit</label>
                    <Select
                        mode="multiple"
                        allowClear
                        placeholder="Deposit Payments"
                        style={{ width: "100%" }}
                        onChange={onDepositChangeHandler}
                    >
                        {agreementsState.employerDepositListHis?.flatMap((objDep: any) =>
                            objDep?.paymentInfo
                                ?.filter((objPay: any) => objPay?.paymentDisplayId)
                                ?.map((objPay: any) => (
                                    <Select.Option key={objPay.paymentDisplayId} value={objPay.paymentDisplayId}>
                                        {objPay.paymentDisplayId}
                                    </Select.Option>
                                ))
                        )}
                    </Select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Deposited Balance Amount</label>
                    <input placeholder="Deposited Balance Amount" value={agreementsState?.selectedEmpDeposit?.depositBalance ?? 0.00} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>
            </div>
            {/* third row */}
            <div className="grid grid-cols-5 gap-4 mb-1 items-center">

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Submission Amount</label>
                    <input placeholder="0.00" value={agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
                        const total = Number(Number(item?.paymentInfo?.[0]?.paymentAmount)) || 0
                        return accumulator + total;
                    }, 0)} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">TDS</label>
                    <input placeholder="0.00" value={agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
                        const total = Number(Number(item?.paymentInfo?.[0]?.tds)) || 0
                        return accumulator + total;
                    }, 0)} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Disallowance Amount</label>
                    <input placeholder="0.00" value={agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
                        const total = Number(Number(item?.paymentInfo?.[0]?.disAllowAmt)) || 0
                        return accumulator + total;
                    }, 0)} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Total Amount</label>
                    <input placeholder="0.00" value={agreementsState?.selectedEmpDepositHis?.reduce((accumulator: any, item: any) => {
                        const total = Number(Number(item?.paymentInfo?.[0]?.paymentAmount)) || 0
                        return accumulator + total;
                    }, 0)} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>
                {/* <div className="mt-5">
                    <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded flex items-center gap-2">
                        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'><path d='M19 11H13V5h-2v6H5v2h6v6h2v-6h6z'/></svg>"
                            alt="add" className="w-4 h-4" />

                    </button>
                </div> */}
            </div>
            {/* fourth row */}
            <div className="grid grid-cols-3 gap-4 mb-1 items-center">
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
                    <input placeholder="Search by UHID/Bill No/Visit No" className="w-full h-8" onChange={(e: any) => searchByCommonHandler(e)} />
                </div>

                <div className="mt-5">
                    <button className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded flex items-center gap-4" onClick={searchOnclickHandler}>
                        <img src="data:image/svg+xml;utf8,
      <svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'>
        <path d='M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z'/>
      </svg>"
                            alt="search"
                            className="w-4 h-4"
                        />
                    </button>
                </div>

            </div>
            <div className="py-2">
                <span className="text-ml font-bold text-orange-400">
                    Credit Control - Pending Bill Submission
                </span>
            </div>
            <div className="grid grid-cols-1 gap-2 mb-1 items-center">
                {loading ? (
                    <Loader loading={loading} />
                ) : <div
                    ref={tableContainerRef}
                    onScroll={handleScroll}
                    className="h-[350px] overflow-auto border rounded-lg shadow-sm"
                >
                    <Table
                        columns={columns}
                        dataSource={agreementsState?.ordersList}
                        pagination={false}
                        size="middle"
                        rowKey="key"
                        summary={(pageData) => {
                            let tdsAmt = 0;
                            let settleAmt = 0;
                            let disallowanceAmt = 0;
                            let balanceAmt = 0;

                            pageData.forEach((item) => {
                                settleAmt += Number(item?.settleAmt || 0);
                                tdsAmt += Number(item?.tdsAmt || 0);
                                disallowanceAmt += Number(item?.disallowanceAmt || 0);
                                balanceAmt += Number(item?.Balance || 0);
                            });

                            return (
                                <Table.Summary.Row>
                                    <Table.Summary.Cell index={0}><b>Total</b></Table.Summary.Cell>
                                    <Table.Summary.Cell index={1}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={2}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={3}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={4}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={5}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={6}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={7}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={8}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={9}></Table.Summary.Cell>
                                    <Table.Summary.Cell index={10}>{settleAmt}</Table.Summary.Cell>
                                    <Table.Summary.Cell index={11}>{tdsAmt}</Table.Summary.Cell>
                                    <Table.Summary.Cell index={12}>{disallowanceAmt}</Table.Summary.Cell>
                                    <Table.Summary.Cell index={13}>{balanceAmt}</Table.Summary.Cell>
                                    {/* Continue for remaining columns */}
                                </Table.Summary.Row>
                            );
                        }}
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
                </div>}


            </div>
            <div className="grid grid-cols-4 gap-4 mb-1 items-center">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Overall Comments</label>
                <textarea
                    value={selectedFilter?.commonRemarks}
                    onChange={(e: any) => setSelectedFilter((obj: any) => ({
                        ...obj, commonRemarks: e?.tatget?.value
                    }))}
                    placeholder="Overall Comments"
                    className="w-full bg-gray-50 font-semibold p-2 rounded resize-none"
                    rows={4}
                />
                <div className="flex gap-3">

                    {/* SAVE BUTTON */}
                    <button
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded flex items-center gap-2" onClick={saveClickHandler}
                    >
                        <img
                            src="data:image/svg+xml;utf8,
      <svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'>
        <path d='M17 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V7l-4-4zM12 19a3 3 0 110-6 3 3 0 010 6zm3-10H5V5h10v4z'/>
      </svg>"
                            alt="save"
                            className="w-4 h-4"
                        />
                        Save
                    </button>

                    {/* RESET BUTTON */}
                    <button
                        className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded flex items-center gap-2" onClick={() => agreementsDispatch({ type: "RESET" })}
                    >
                        <img
                            src="data:image/svg+xml;utf8,
      <svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'>
        <path d='M6 6l-4 4 4 4V11a5 5 0 015 5 5 5 0 005 5v-2a3 3 0 01-3-3 7 7 0 00-7-7V6z'/>
      </svg>"
                            alt="reset"
                            className="w-4 h-4"
                        />
                        Reset
                    </button>

                    {/* SAVE & APPROVE BUTTON */}
                    <button
                        className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2 rounded flex items-center gap-2"
                    >
                        <img
                            src="data:image/svg+xml;utf8,
      <svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'>
        <path d='M9 16.2l-3.5-3.5L4 14.2l5 5 10-10-1.5-1.4L9 16.2z'/>
      </svg>"
                            alt="approve"
                            className="w-4 h-4"
                        />
                        Save & Approve
                    </button>

                </div>

            </div>
        </div>

    </>
}