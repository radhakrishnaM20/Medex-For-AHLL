import { useEffect, useState } from "react";
import { addDays } from "date-fns";
import sponsorsService from "../../services/sponsors.service";
import corporateReportsService from "../../services/corporateReports.service";
import { DateRangePicker } from "react-date-range";
import "react-date-range/dist/styles.css";
import "react-date-range/dist/theme/default.css";
import Loader from "../Billing/Loader";
import moment from "moment";

const CorporateBillingDashBoard = () => {
    const [state, setState] = useState([
        {
            startDate: new Date(),
            endDate: addDays(new Date(), 0),
            key: "selection",
        },
    ]);
    const [loading, setLoading] = useState(false);
    const [employersList, setEmployersList] = useState([]);
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [selectedEmployer, setSelectedEmployer] = useState('none');
    const [getDataFromDates, setGetDataFromDates] = useState([]);
    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [allDataFromStatus, setAllDataFromStatus] = useState([]);
    const [corporateAggrements, setCorporateAggrements] = useState([]);
    const [selectedAggrement, setSelectedAggrement] = useState('none');
    const [fromDateFilter, setFromDateFilter] = useState(
        state?.[0]?.startDate.toLocaleDateString()
    );
    const [toDateFilter, setToDateFilter] = useState(
        addDays(state?.[0]?.endDate, 0).toLocaleDateString()
    );


    const getEmployers = async () => {
        const sponsors = await sponsorsService.getEmployers();
        setEmployersList(sponsors?.data?.employers);
        console.log(sponsors?.data?.employers, "getEmployers");
    }
    const getAgreementsByEmployer = async (employerId: any) => {
        if (employerId != 'none' || employerId != '' || employerId != null || employerId != undefined) {
            const getItems = await sponsorsService.getAgreementBySponsorId(employerId);
            console.log(getItems?.data, `getItems`);
            setCorporateAggrements(getItems?.data?.agreements);
        }
        else {
            setCorporateAggrements([]);
        }
    }

    const getFromDate = (item: any) => {
        setState([item.selection]);
        let fromDate = item?.selection?.startDate.toLocaleDateString();
        let toDate = item?.selection?.endDate.toLocaleDateString();

        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
        console.log(fromDate, toDate, item, "setting to date");
    };

    const filterBySponsor = (e: any) => {
        setSelectedEmployer(e.target.value);
        if (e.target.value === "none") {
            //   getData(fromDateFilter, toDateFilter);
        }
        let tempData = getDataFromDates.filter(
            (orders: any) => orders?.status === e.target.value
        );
        setOrderDataByFilter(tempData);
        setAllDataFromStatus(tempData);
        getAgreementsByEmployer(e.target.value);
    };

    const filterByAggrement = (e: any) => {
        // setSelectedEmployer(e.target.value);
        if (e.target.value === "none") {
        }
        let tempData = getDataFromDates.filter(
            (orders: any) => orders?.status === e.target.value
        );
        setSelectedAggrement(e.target.value);
    };
    const onSubmitHandler = async () => {
        const corporateData = await corporateReportsService.getCorporateReportsData(moment(fromDateFilter, "DD/MM/YYYY").unix(), moment(toDateFilter, "DD/MM/YYYY").unix() + 86399, selectedEmployer, selectedAggrement);
        console.log(corporateData, "corporateData");
        alert('hi');
    }

    const clearFilter = () => {
        setOrderDataByFilter([]);
        setSelectedEmployer('none');
        setSelectedAggrement('none');
        // getData(fromDateFilter, toDateFilter);
        setAllDataFromStatus([]);
        // setCurrentPage(1);
    };

    useEffect(() => {
        getEmployers();
    }, [])



    return (<>

        <div className="flex flex-col max-h-[49rem] overflow-y-auto">
            <div className="p-4 bg-primary-150">
                <div className="flex">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ">
                        <label className="block ml-1 text-secondary-700 text-sm font-bold mb-2">
                            Filter By Date
                        </label>
                        <div className="datepicker relative form-floating mb-3 xl:w-64 flex">
                            <input
                                type="text"
                                onClick={() => setDisplayDatePicker(true)}
                                value={fromDateFilter + " - " + toDateFilter}
                                readOnly
                                className=" form-control px-4 py-1.5 w-60 text-base font-normal text-secondary-500 bg-onPrimary bg-clip-padding border border-solid border-secondary-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-onPrimary focus:border-primary-600 focus:outline-none"
                                placeholder="Select a date"
                            />
                            {displayDatePicker ? (
                                <svg
                                    onClick={() => setDisplayDatePicker(false)}
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 mt-1 ml-1 hover:cursor-pointer"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            ) : null}
                        </div>

                        {displayDatePicker ? (
                            <div className="absolute z-10 shadow-lg">
                                <DateRangePicker
                                    onChange={(item) => getFromDate(item)}
                                    showSelectionPreview={true}
                                    moveRangeOnFirstSelection={false}
                                    months={2}
                                    ranges={state}
                                    direction="horizontal"
                                />
                            </div>
                        ) : null}
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                        <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Sponsor
                        </label>
                        <select
                            onChange={(e) => filterBySponsor(e)}
                            className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            value={selectedEmployer}
                        >
                            <option value="none">Select All</option>
                            {
                                employersList?.map((employer: any, idx: any) =>
                                    <option value={employer?.employerId}>{employer?.employerName}</option>
                                )
                            }

                        </select>
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                        <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                            Filter By Aggrement(s)
                        </label>
                        <select
                            onChange={(e) => filterByAggrement(e)}
                            className="max-w-sm h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            value={selectedEmployer}
                        >
                            <option value="none">Select All</option>
                            {
                                corporateAggrements?.map((aggrement: any, idx: any) =>
                                    <option value={aggrement?.agreementId}>{aggrement?.agreementName}</option>
                                )
                            }

                        </select>
                    </div>

                    <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">

                        <button
                            onClick={onSubmitHandler}
                            className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                        >
                            Submit
                        </button>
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

            {/* <div className="mt-3 relative">
            {orderDataByFilter?.length >= 10 ? (
                <div className="items-end ">
                    <Pagination
                        postPerPage={postPerPage}
                        totalPosts={orderDataByFilter.length}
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
        </div> */}

            <div className="-my-2 sm:-mx-6 lg:-mx-8 mt-1 pb-12">
                <div className="py-2 align-middle sm:px-6 lg:px-8">
                    <div className="overflow-x-auto max-h-[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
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
                                        Order Id
                                    </th>
                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        OPEN DATE
                                    </th>

                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Customer
                                    </th>
                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Mobile NO
                                    </th>
                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Amount
                                    </th>
                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Order Type
                                    </th>
                                    <th
                                        scope="col"
                                        className="font-bold px-6 py-3 text-center text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Status
                                    </th>

                                    <th
                                        colSpan={3}
                                        className="font-bold px-6 py-3 text-left text-xs text-secondary-500 uppercase tracking-wider"
                                    >
                                        Actions
                                    </th>
                                </tr>
                            </thead>


                        </table>
                    </div>
                </div>
            </div>
        </div>

    </>)
}
export default CorporateBillingDashBoard


