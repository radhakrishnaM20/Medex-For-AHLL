import { corporateDeposit, corporateDepositHistory } from "../../schemaFiles/corporateSettlement";
import React, { useEffect, useState, useRef, useReducer } from "react";
import { Table, Spin, Button, Drawer, message, Select, Tooltip } from "antd";
import "antd/dist/antd.css";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import sponsorsService from "../../services/sponsors.service";

const PAGE_SIZE = 10;

type agreementsStateType = {
    employersList: any[];
    selectedEmployer: any;
    employerDepositList: any[];
    selectedEmpDeposit: any;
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
        default:
            return { ...state };
    }
}

const initialAgreementState: any = { employersList: [], selectedEmployer: null, employerDepositList: [], selectedEmpDeposit: null };

export default function CorporateWallet() {
    
    const [data, setData] = useState<any>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);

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
    const columns = [
        { title: "ID", dataIndex: "key", key: "key", width: 80 },
        { title: "Name", dataIndex: "name", key: "name" },
        { title: "Age", dataIndex: "age", key: "age" },
        { title: "Address", dataIndex: "address", key: "address" },
    ];

    //handle corporates

    async function handleEmployerSelection(val: any) {
        try {
            if (val) {
                debugger;
                const selectedEmp = agreementsState?.employersList?.find((item: any) => item.employerId === val?.value);
                if (selectedEmp) {
                    agreementsDispatch({ type: "selected-employer", value: selectedEmp });
                }else{
                    agreementsDispatch({ type: "selected-employer", value:  null });
                }
                console.log(selectedEmp, "selectedEmpselectedEmpselectedEmp");

            } else {
                agreementsDispatch({ type: "selected-employer", value: null });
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

    return <>
        <div className="py-2 flex flex-col items-start">
            {/* Corporate name input */}
            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[950px] mb-4">
                <div className="flex flex-row justify-between gap-8 text-sm text-gray-800">
                    <div className="grid grid-cols-3 gap-2 w-[950px]">
                        <span className="font-semibold">Corporate Name</span>
                        <span>:</span>
                        <span>
                            <DebounceSelect value={agreementsState?.selectedEmployer?.employerName} allowClear onChange={handleEmployerSelection} placeholder="Search and Select Employer" noFoundContent={"No Employers Found"} className="w-full" id="employerName" fetchOptions={handleEmployerName} />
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
                        <span className="font-semibold">Balance</span>
                        <span>:</span>
                        <span>10000.00</span>
                    </div>
                </div>
            </div>

            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[950px]">
                <div className="flex flex-row justify-between gap-8 text-sm text-gray-800">

                    {/* Left section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Payment Mode</span>
                        <span>:</span>
                        <span>Neft</span>

                        <span className="font-semibold">Choose Bank</span>
                        <span>:</span>
                        <span>CRP12345</span>

                        <span className="font-semibold">Reference No</span>
                        <span>:</span>
                        <span>+9876543210</span>
                    </div>

                    {/* Right section */}
                    <div className="grid grid-cols-3 gap-2 w-full">
                        <span className="font-semibold">Submission Amount</span>
                        <span>:</span>
                        <span>10000.00</span>

                        <span className="font-semibold">TDS</span>
                        <span>:</span>
                        <span>10000.00</span>

                        <span className="font-semibold">DisAllowance Amt</span>
                        <span>:</span>
                        <div className="flex items-center justify-between">
                            <span>100001.00</span>
                            <button
                                id="btnAdd"
                                name="btnAdd"
                                title="Add"
                                className="ml-3 bg-blue-500 hover:bg-blue-600 text-white font-medium px-3 py-1 rounded flex items-center gap-1"
                            >
                                <span className="text-lg">+</span>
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
                    dataSource={data}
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
    </>
}
