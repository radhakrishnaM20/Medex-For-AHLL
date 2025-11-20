import { corporateDeposit, corporateDepositHistory } from "../../schemaFiles/corporateSettlement";
import React, { useEffect, useState, useRef, useReducer } from "react";
import { Table, Spin, Button, Drawer, message, Select, Tooltip, DatePicker } from "antd";
import "antd/dist/antd.css";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import sponsorsService from "../../services/sponsors.service";
import OrdersService from "../../services/orders.service";
import { useAppSelector } from "../../redux/hooks";
import { PAYMENT_MODES, PREFERENCE_TYPES } from "../../constants";
import moment from "moment";
import "react-datepicker/dist/react-datepicker.css";
import { MedexOrderStatus } from "../../models/MedexOrder";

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
    addPayments: any[];
    agreementList: any[];
    selectedAgreement: any;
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
        case "agreement-list":
            return {
                ...state, agreementList: action.value
            };
        case "selected-agreement":
            return {
                ...state, selectedAgreement: action.value
            };
        default:
            return { ...state };
    }
}

const initialAgreementState: any = { employersList: [], selectedEmployer: null, employerDepositList: [], selectedEmpDeposit: null, selectedEmpDepositHis: null, agreementList: null, selectedAgreement: null };

export default function CorporateSettle() {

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
                        agreementsDispatch({ type: "selected-empDepositHisList", value: objCorpDeposits?.data?.corporateDepositHis });
                    }

                } else {
                    agreementsDispatch({ type: "selected-employer", value: null });
                    agreementsDispatch({ type: "selected-empDepositList", value: null });
                    agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                    agreementsDispatch({ type: "selected-agreement", value: null });
                }
            } else {
                agreementsDispatch({ type: "selected-employer", value: null });
                agreementsDispatch({ type: "selected-empDepositList", value: null });
                agreementsDispatch({ type: "selected-empDepositHisList", value: null });
                agreementsDispatch({ type: "selected-agreement", value: null });
            }
        } catch (error: any) {
            console.error(error);
        }
    }
    console.log(agreementsState, "agreementsStateagreementsState");

    async function handleEmployerName(val: any): Promise<any[]> {
        if (val && val?.length >= 3) {
            const response = await sponsorsService.getEmployersByName(val);
            agreementsDispatch({ type: "employer-list", value: response?.data?.employers });
            // debugger;
            const agreements = response?.data?.employers?.map((item: any) => { return { label: item?.employerName, value: item?.employerId } });
            return [...agreements];
        } else {
            agreementsDispatch({ type: "employer-list", value: [] });
            agreementsDispatch({ type: "selected-empDepositList", value: null });
            agreementsDispatch({ type: "selected-empDepositHisList", value: null });
            return [];
        }
    }

    // getting agreement details by corporate

    async function handleAgreementName(val: any): Promise<any[]> {
        if (val && val?.length >= 3) {
            debugger;
            const response = await sponsorsService.getAgreementBySponsorId(agreementsState?.selectedEmployer?.employerId, val);
            agreementsDispatch({ type: "agreement-list", value: response?.agreements });
            debugger;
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
                debugger;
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
        } catch (error: any) {
            console.error(error);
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
                    <DatePicker format="DD-MM-YYYY" className="w-full" size="middle" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">To Date</label>
                    <DatePicker format="DD-MM-YYYY" className="w-full" size="middle" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                    <select placeholder="Select Status" className="w-full h-9 middle" >
                        <option value="">-- Select --</option>
                        <option value={MedexOrderStatus?.CLOSED}>{MedexOrderStatus?.CLOSED}</option>
                        <option value={MedexOrderStatus?.PARTIALLY_CANCELLED}>{MedexOrderStatus?.PARTIALLY_CANCELLED}</option>

                    </select>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Select Deposit</label>
                    <select placeholder="Deposit Type"  className="w-full h-9" ></select>
                </div>
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Deposited Balance Amount</label>
                    <input placeholder="Deposited Balance Amount" value={agreementsState?.selectedEmpDeposit?.totalBalance ?? 0.00} className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>
            </div>
            {/* third row */}
            <div className="grid grid-cols-5 gap-4 mb-1 items-center">

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Submission Amount</label>
                    <input placeholder="0.00" className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">TDS</label>
                    <input placeholder="0.00" className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Disallowance Amount</label>
                    <input placeholder="0.00" className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Total Amount</label>
                    <input placeholder="0.00" className="w-full h-8 bg-gray-50 font-semibold" disabled />
                </div>
                <div className="mt-5">
                    <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded flex items-center gap-2">
                        <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' fill='white' viewBox='0 0 24 24'><path d='M19 11H13V5h-2v6H5v2h6v6h2v-6h6z'/></svg>"
                            alt="add" className="w-4 h-4" />

                    </button>
                </div>
            </div>
            {/* fourth row */}
            <div className="grid grid-cols-3 gap-4 mb-1 items-center">
                <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1">Search</label>
                    <input placeholder="Search by UHID/Bill No/Visit No" className="w-full h-8" />
                </div>

                <div className="mt-5">
                    <button className="bg-gray-600 hover:bg-gray-700 text-white px-3 py-2 rounded flex items-center gap-4">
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
                <div
                    ref={tableContainerRef}
                    onScroll={handleScroll}
                    className="h-[500px] overflow-auto border rounded-lg shadow-sm"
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
            </div>
        </div>

    </>
}