
import { Modal, notification, Select, Spin, Tooltip, Dropdown } from "antd";
import { Table, DatePicker, Input, Button } from "antd";
import "antd/dist/antd.css";
import dayjs, { Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import { useEffect, useState } from "react";
import opthalConsultsService from "../../services/opthalConsults.service";
import { initialOpthalConsultationState, OpthalConsultation, OpthalogyStatus } from "../../models/opthal";
import { useAppSelector } from "../../redux/hooks";
import moment, { Moment } from "moment";
import Pagination from "../Billing/Pagination";
import { paginateIndex } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";
import { MedexFulfillmentStatus } from "../../models/MedexOrder";


const { RangePicker } = DatePicker;
const { Option } = Select;

dayjs.extend(utc);
dayjs.extend(timezone);

const OpthalDashboardComp = () => {

    const [dates, setDates] = useState<[Dayjs, Dayjs] | null>([
        dayjs(),
        dayjs(),
    ]);
    const [opthalData, setOpthalData] = useState<any>({ totalDocs: 0, data: [] });
    const [currentPage, setCurrentPage] = useState(1);
    const [postPerPage, setPostPerPage] = useState<number>(10);
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const getScopes = useAppSelector((state: RootState) => state.preferences);

    const opthalPrefInfo: any = getScopes.find(
        (item: any) => item.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
    );

    console.log(opthalPrefInfo?.preferenceInfo?.opthalConsultations, 'getScopesgetScopesgetScopesgetScopes');

    const currentPost = paginateIndex(currentPage, postPerPage, opthalData.data);
    // const paginate = (pageNumber: number) => {
    //     setCurrentPage(pageNumber),
    //         setDisablePrevious(false),
    //         setDisableNext(false),
    //         pageNumber * postPerPage >= opthalData.totalDocs
    //             ? setDisableNext(true)
    //             : setDisableNext(false),
    //         pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    // };

    // let indexOfLastPost = currentPage * postPerPage;
    // let indexOfFirstPost = indexOfLastPost - postPerPage;
    // let currentPostInPage = opthalData.data?.slice(
    //     indexOfFirstPost,
    //     indexOfLastPost
    // );

    const paginate = (pageNumber: number) => {

        setCurrentPage(pageNumber);

        setDisablePrevious(pageNumber <= 1);

        setDisableNext(
            pageNumber * postPerPage >= opthalData.totalDocs
        );

        const updatedFilters: any = {
            ...filters,
            pageNo: pageNumber,
            skip: (pageNumber - 1) * postPerPage,
            limit: postPerPage,
            pageSize: postPerPage,
        };

        setFilters(updatedFilters);

        fetchData(updatedFilters);
    };
    let currentPostInPage = opthalData?.data || [];

    const [filters, setFilters] = useState<OpthalConsultation>({
        ...initialOpthalConsultationState,
    });


    const handleReset = () => {
        setFilters((prev) => ({
            ...initialOpthalConsultationState, // reset everything
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId
        }));
        setDates([dayjs(), dayjs()]);
        fetchData();
    };
    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async (customFilters?: any) => {

        setLoading(true);

        try {

            const finalFilters = customFilters || filters;

            const updatedFilters = {
                ...finalFilters,
                fromDate: dateFilters?.from,
                toDate: dateFilters?.to,
                search: finalFilters.search || null,
                status: finalFilters.status || null,
                facilityId:
                    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            };

            const objOptal: any =
                await opthalConsultsService
                    .getOpthalConsultationsData(updatedFilters);
            debugger;
            setOpthalData({
                totalDocs: objOptal?.data?.totalDocs || 0,
                data: objOptal?.data?.opthalConsults || [],
            });

        } catch (error) {

            console.error("Error fetching consultations:", error);

        }

        setLoading(false);
    };

    const handleSearch = () => {

        const updatedFilters: OpthalConsultation = {
            ...filters,
            fromDate: dateFilters?.from,
            toDate: dateFilters?.to,
            skip: 0,
            pageSize: filters?.pageSize,
            pageNo: 1,
            limit: filters?.limit,
            search: filters.search || "",
            status: filters.status || "",
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
        };
        setFilters(updatedFilters)
        fetchData();
    };
    const DEFAULT_DATE_RANGE: any = [
        moment.tz("Asia/Kolkata").startOf('day'),
        moment.tz("Asia/Kolkata").endOf('day')
        // moment().startOf("day"),
        // moment().endOf("day"),
    ];

    const [dateFilters, setDateFilters] = useState<any>({
        from: moment.tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").startOf('day').unix(),//DEFAULT_DATE_RANGE[0].unix(),
        to: moment.tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata").endOf('day').unix(), //DEFAULT_DATE_RANGE[1].unix(),
    });
    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);

    const [openCalendar, setOpenCalendar] = useState<boolean>(false);

    const onDateChange = (dates: any, dateStrings: any) => {
        setSelectedDateRanges(dates);
        if (!dates) {
            setOpenCalendar(false);
            setDateFilters({});
        }
        setOpthalData([]); // clear data on date change until user clicks on search or ok in calendar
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

    // dates -> [Moment, Moment],  dateStrings: [string, string]
    const addDateFilter = () => {

        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            const dateFilters = {
                from: moment.unix(dates[0] / 1000).tz('Asia/Kolkata').startOf('day').unix(),
                to: moment.unix(dates[1] / 1000).tz('Asia/Kolkata').endOf('day').unix(),
            };
            setDateFilters(dateFilters);
        } else {
            setDateFilters({});
        }
        setOpenCalendar(false);
    };
    const [loading, setLoading] = useState(false);


    const routeToRadiology = (reportId: any, fulfillmentId: any) => {
        window.open(`${process.env.NEXT_PUBLIC_SCM_API_URI}/forms/opthal/?reportId=${reportId}&fulfillmentId=${fulfillmentId}&resource=${loggedInUser?.resourceId}`);
    };
    return (
        <>
            <div className="p-1 pt-1 bg-background">

                <div className=" p-1 pt-1 bg-surface ">
                    <h1 className="py-2 pb-2 pt-0 text-xl bg-surface">
                        Opthalmology Dashboard
                    </h1>
                    <div className="flex">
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
                                disabledDate={(current) =>
                                    current.isAfter(moment())
                                }
                                open={openCalendar}
                                onChange={onDateChange}
                                onOpenChange={(value: boolean) => {
                                    // console.log({ value });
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


                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Status
                            </label>
                            <Select
                                placeholder="Select Status"
                                allowClear
                                className="min-w-[180px]"
                                value={filters?.status}
                                onChange={(value) =>
                                    setFilters((prev) => ({
                                        ...prev!,
                                        status: value,
                                    }))
                                }
                            >
                                <Option value={OpthalogyStatus?.PENDING}>Created</Option>
                                <Option value={OpthalogyStatus.IN_PROGRESS}>In Progress</Option>
                                <Option value={OpthalogyStatus.COMPLETED}>Completed</Option>
                                <Option value={OpthalogyStatus.CANCELLED}>Cancelled</Option>
                            </Select>
                        </div>

                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                            <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                                Filter By Customer
                            </label>
                            <Input
                                placeholder="Search Patient / Mobile / Visit / Bill"
                                value={filters?.search}
                                allowClear
                                onChange={(e) =>
                                    setFilters((prev) => ({
                                        ...prev!,
                                        search: e.target.value,
                                    }))
                                }
                                className="min-w-[220px] flex-1"
                            />
                        </div>
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            <Button
                                type="primary"
                                onClick={handleSearch}
                            >
                                Search
                            </Button>
                        </div>
                        <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                            <Button onClick={handleReset}

                                className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                            >
                                Reset Filters
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="mt-3 relative">
                    {opthalData?.data?.length > 0 ? (
                        <div className="items-end ">
                            <Pagination
                                postPerPage={postPerPage}
                                totalPosts={opthalData?.totalDocs}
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
                <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                    <div className="py-2 align-middle sm:px-6 lg:px-8">
                        <div className="g:h-[48rem] overflow-x-scroll overflow-y-scroll border-b  border-gray-200 sm:rounded-lg shadow-lg">
                            <table className="w-full p-2 m-1 divide-gray-200">
                                <thead className="w-full bg-gray-100">
                                    <tr className="">

                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            S.No
                                        </th>

                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Visit Id
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Bill No
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            UHID
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Patient Name
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Test Name
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Referral Name
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Status
                                        </th>
                                        <th
                                            scope="col"
                                            className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                        >
                                            Action
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-onPrimary divide-y divide-gray-200">
                                    {loading && (
                                        <tr>
                                            <td>
                                                <Loader />
                                            </td>
                                        </tr>
                                    )}

                                    {currentPostInPage?.length ?
                                        currentPostInPage?.map((item: any, idx: any) => (
                                            <tr key={idx}>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {(currentPage - 1) * postPerPage + (idx + 1)}
                                                </td>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item?.orderInfo?.visitDisplayId}
                                                </td>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item?.orderInfo?.orderBillId}
                                                </td>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item?.customerInfo?.appUserDisplayId}
                                                </td>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    {item?.customerInfo?.fullName}
                                                </td>

                                                <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                                                    {item?.testName}
                                                </td>
                                                <td className="text-left px-6 py-4 break-words w-96 text-sm text-gray-500">
                                                    {item?.referralInfo?.referralName || "--"}
                                                </td>
                                                <td className="text-left px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span
                                                        className={
                                                            item?.status === OpthalogyStatus.PENDING
                                                                ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                                                : item?.status === OpthalogyStatus.IN_PROGRESS
                                                                    ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                                                                    : item?.status ===
                                                                        OpthalogyStatus.COMPLETED
                                                                        ? "bg-green-200 text-green-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"

                                                                        : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                        }
                                                    >
                                                        {item?.status}
                                                    </span>

                                                </td>
                                                <td>
                                                    <div className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible ">
                                                        {
                                                            opthalPrefInfo?.preferenceInfo?.opthalConsultations?.config?.reportSignedOff && item?.status === 'pending' ? <>
                                                                <button
                                                                    onClick={() => routeToRadiology(item?.reportId, item?.fulfillmentId)}
                                                                    className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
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
                                                                </button>
                                                            </>
                                                                : opthalPrefInfo?.preferenceInfo?.opthalConsultations?.config?.reportView && item?.status === 'report_signed_off' ? <>
                                                                    <button
                                                                        onClick={() => routeToRadiology(item?.reportId, item?.fulfillmentId)}
                                                                        className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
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
                                                                    </button>
                                                                </> : null
                                                        }

                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                        :
                                        <div className="items-center justify-between">
                                            <h2 className="px-6 py-4 text-sm font-medium text-500 text-center">
                                                No Data Found
                                            </h2>
                                        </div>}
                                </tbody>
                            </table>
                        </div>

                    </div>
                </div>
            </div>
        </>
        // <div className="w-full bg-[#B8CFB5] rounded-md p-4">
        //     <div className="flex flex-wrap gap-4 items-end">

        //         {/* Date Filter */}
        //         <div className="flex flex-col gap-1">
        //             <label className="text-sm font-medium text-gray-900">
        //                 Filter by Date
        //             </label>

        //             <RangePicker
        //                 format="DD/MM/YYYY"
        //                 value={selectedDateRanges}
        //                 className="w-[260px]"
        //                 popupClassName="z-[9999]"
        //                 getPopupContainer={(trigger) => trigger.parentElement!}
        //                 ranges={{
        //                     Today: [
        //                         moment.tz("Asia/Kolkata").startOf("day"),
        //                         moment.tz("Asia/Kolkata").endOf("day"),
        //                     ],

        //                     "Last Week": [
        //                         moment().subtract(6, "days").startOf("day"),
        //                         moment().endOf("day"),
        //                     ],

        //                     "This Month": [
        //                         moment().startOf("month"),
        //                         moment().endOf("month"),
        //                     ],
        //                 }}
        //                 disabledDate={(current) =>
        //                     current && current > moment().endOf("day")
        //                 }
        //                 onChange={onDateChange}
        //                 renderExtraFooter={() => (
        //                     <div className="flex justify-end gap-2 pt-2">
        //                         <Button size="small" onClick={onDaterangeCancel}>
        //                             Cancel
        //                         </Button>

        //                         <Button
        //                             type="primary"
        //                             size="small"
        //                             onClick={addDateFilter}
        //                         >
        //                             Ok
        //                         </Button>
        //                     </div>
        //                 )}
        //             />
        //         </div>

        //         {/* Status */}
        //         <div className="flex flex-col gap-1">
        //             <label className="text-sm font-medium text-gray-900">
        //                 Filter by Order Status
        //             </label>

        //             <Select
        //                 placeholder="Select Status"
        //                 allowClear
        //                 value={filters?.status}
        //                 className="w-[220px]"
        //                 onChange={(value) =>
        //                     setFilters((prev: any) => ({
        //                         ...prev!,
        //                         status: value,
        //                     }))
        //                 }
        //             >
        //                 <Option value={LeadsStatus?.CREATED}>
        //                     Created
        //                 </Option>

        //                 <Option value={LeadsStatus?.CONVERTED}>
        //                     In Progress
        //                 </Option>

        //                 <Option value={LeadsStatus?.COMPLETED}>
        //                     Closed
        //                 </Option>

        //                 <Option value={LeadsStatus?.CANCELLED}>
        //                     Cancelled
        //                 </Option>
        //             </Select>
        //         </div>

        //         {/* Search */}
        //         <div className="flex flex-col gap-1 flex-1 min-w-[300px]">
        //             <label className="text-sm font-medium text-gray-900">
        //                 Search by Order Visit Id, Bill Id, Customer Name, Mobile
        //             </label>

        //             <Input
        //                 placeholder="Search by Order Visit Id, Bill Id..."
        //                 value={filters?.search}
        //                 allowClear
        //                 onChange={(e) =>
        //                     setFilters((prev: any) => ({
        //                         ...prev!,
        //                         search: e.target.value,
        //                     }))
        //                 }
        //                 onPressEnter={handleSearch}
        //             />
        //         </div>

        //         {/* Page Size */}
        //         <div className="flex flex-col gap-1">
        //             <label className="text-sm font-medium text-gray-900">
        //                 Page Size
        //             </label>

        //             <Select
        //                 value={filters?.pageSize}
        //                 className="w-[130px]"
        //                 onChange={(value) =>
        //                     setFilters((prev: any) => ({
        //                         ...prev!,
        //                         pageSize: value,
        //                         limit: value,
        //                         pageNo: 1,
        //                     }))
        //                 }
        //             >
        //                 <Option value={5}>5 / page</Option>
        //                 <Option value={10}>10 / page</Option>
        //                 <Option value={20}>20 / page</Option>
        //             </Select>
        //         </div>

        //         {/* Buttons */}
        //         <div className="flex gap-2">
        //             <Button
        //                 type="primary"
        //                 onClick={handleSearch}
        //             >
        //                 Search
        //             </Button>

        //             <Button onClick={handleReset}>
        //                 Reset
        //             </Button>
        //         </div>

        //     </div>
        // </div>


    );
};

export default OpthalDashboardComp;