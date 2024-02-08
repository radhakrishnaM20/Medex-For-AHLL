import React, { useState, useEffect } from "react";
// import ReactMultiSelectCheckboxes from "react-multiselect-checkboxes";
import { DatePicker, Button } from "antd";
const { RangePicker } = DatePicker;
import moment from "moment";
import "antd/dist/antd.css";
import { useForm, Controller } from "react-hook-form";
import Select from "react-select";
import Pagination from "../Billing/Pagination";


import options from "./data";

const MultiSelectAll = () => {
    const {
        handleSubmit,
        control,
        getValues,
        reset,
        formState: { errors },
    } = useForm();
    const [selectedOptions, setSelectedOptions] = useState([]);
    const [options, setOption] = useState()
    const [postPerPage, setPostPerPage] = useState(8);
    // const [tableId, setTableId] = useState('billChargeId');
    const DEFAULT_DATE_RANGE: any = [
        moment().startOf("day"),
        moment().endOf("day"),
    ];
    const [disablePrevious, setDisablePrevious] = useState(false);
    const [disableNext, setDisableNext] = useState(false);
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
    });
    const [patientName, setPatientName] = useState("");
    const [selectedDateRanges, setSelectedDateRanges] = useState<any>(DEFAULT_DATE_RANGE);
    const [selectedOption, setSelectedOption] = useState("")
    const [accessMode, setAccessMode] = useState(false)
    const [currentPage, setCurrentPage] = useState(1);

    const [beforeTableData, setBeforeTableData] = useState([])



    useEffect(() => {
    }, [accessMode])

    const onDateChange = (dates: any, dateStrings: any) => {

        setSelectedDateRanges(dates);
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
    console.log("dateFilters", dateFilters)

    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
            const dateFilters = {
                from: dates[0].startOf("day").unix(),
                to: dates[1].endOf("day").unix(),
            };
            setDateFilters(dateFilters);
            console.log("dateFilters", dateFilters)
        } else {
            setDateFilters({});
        }
        setOpenCalendar(false);
    };


    const clearFilter = () => {
        setDateFilters(
            {
                from: DEFAULT_DATE_RANGE[0].unix(),
                to: DEFAULT_DATE_RANGE[0].unix(),
            }
        )
    }

    const optionSelected = (selectedOption: any) => {
        setSelectedOption(selectedOption);
        if (selectedOption && selectedOption.label === "Yes") {
            setAccessMode(true);
        }else{
            setAccessMode(false);
        }
    }
    console.log("selectedOption", selectedOption)
    interface OptionType {
        label: string;
        value: string;
    }

    let option: OptionType[] = [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' },
    ];

    const paginate = (pageNumber: number) => {
        setCurrentPage(pageNumber),
            setDisablePrevious(false),
            setDisableNext(false),
            pageNumber * postPerPage >= beforeTableData?.length
                ? setDisableNext(true)
                : setDisableNext(false),
            pageNumber <= 1 ? setDisablePrevious(true) : setDisablePrevious(false);
    };


    return (
        <div className="-mt-6 h-screen">
            <div className="col-span-8 sm:col-span-8 lg:col-span-8">
                <div className="text-left" style={{ minHeight: "350px" }}>
                    <h1 className="py-4 pb-4 pt-3 text-xl bg-surface mt-5 text-center font-sm text-mt-50">
                        All Reports Dashboard
                    </h1>
                    <div className="mt-2 bg-surface">
                        <div className="flex ml-2 mb-2">
                            <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                                <label className="mt-2 block text-gray-700 text-sm font-bold mb-2">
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
                            {/* {
                selectedReportTypeForTabledata === PREFERENCE_TYPES?.PAYMENT_DETAILS || selectedReportTypeForTabledata === PREFERENCE_TYPES?.DAY_BOOK ?
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                      Filter By Status
                    </label>
                    <select
                      onChange={(e) => updateDataFromStatus(e)}
                      className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                      value={modeOfPayment}
                    >
                      {" "}
                      <option value="none">Select All</option>
                      <option value={MedexOrdertransactionType.CASH}>Cash</option>
                      <option value={MedexOrdertransactionType.DEPOSIT}>Deposit</option>
                      <option value={MedexOrdertransactionType.PHONEPAY}>Phone Pe</option>
                      <option value={MedexOrdertransactionType.GPAY}>G pay</option>
                      <option value={MedexOrdertransactionType.PINELABS}>Pine Labs</option>
                      <option value={MedexOrdertransactionType.DEBETCARD}>Debit Card </option>
                      <option value={MedexOrdertransactionType.CREDITCARD}>Credit Card</option>
                      <option value={MedexOrdertransactionType.RAZORPAY}>razorpay</option>
                    </select>
                  </div> : null
              } */}
                            {/* {(loggedInUser.roles[0] === "facility_manager" || loggedInUser.roles[0] === "fm") && currentPostInPage?.length ?
                <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                  <div className="sm:mt-0 sm:col-span-1 sm:pr-5">
                    <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                      Filter By User
                    </label>
                    <select
                      onChange={(e) => filterDataByResourceName(e)}
                      value={userListForResourceName}
                      className="max-w-md h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    >
                      <option value="none">Select</option>
                      {resourceNameList.map((option: any, index: number) => (
                        <option key={index} value={option}>{`${option}`}</option>
                      ))}
                    </select>
                  </div>
                </div> : null} */}
                            {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-5 ml-4">
                  <label className="ml-1 block text-secondary-700 text-sm font-bold mb-2">
                    Filter By
                  </label>
                  <input
                    placeholder="UHID/Patient Name"
                    value={patientName}
                    className="max-w-sm w-60 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    onChange={(e) => filterOrderByName(e)}
                    type="text"
                  />
                </div> */}

                            <div className="sm:mt-0 sm:col-span-1 sm:pr-5 right-0 ml-auto  flex items-center ">
                                {/* <label className="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                                <button
                                    onClick={clearFilter}
                                    className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-2 px-4 border border-primary-500 hover:border-transparent rounded mt-3"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-3">
                        <div className="md:flex md:items-center">
                            <div className="display: inline-block">
                                <label className="block text-gray-500 font-bold md:text-right pl-2 pr-2">
                                    Access Mode
                                </label>
                            </div>
                            <Controller
                                render={({ field }) => (
                                    <Select
                                        options={option}
                                        onChange={(e) => optionSelected(e)}
                                        // getOptionLabel={(option) => option.label}
                                        // getOptionValue={(option) => option.value}
                                        value={selectedOption}
                                        isMulti={false}
                                        isSearchable={false}
                                        name="selectedOption"
                                        placeholder="Select"
                                        className="w-64"
                                    />
                                )}
                                name="selectedOption"
                                control={control}
                                rules={{ required: false }}
                            />
                            {errors.selectedOption &&
                                errors.selectedOption.type === 'required' && (
                                    <p role="alert" className="text-red-500 text-xs italic">
                                        selectedOption is required
                                    </p>
                                )}
                        </div>
                        {
                            accessMode ? <div>
                                <div className="md:flex md:items-center mb-6 mt-5">
                                    <div className="sm:w-1/3">
                                        <label className="block text-gray-500 font-bold md:text-right pr-1">
                                            Favorite Report List
                                        </label>
                                    </div>
                                    <Controller
                                        render={({ field }) => (
                                            <Select
                                                // options={reportTypeOptions}
                                                // onChange={handleSelectReport}
                                                // getOptionLabel={(option) => option.label}
                                                // getOptionValue={(option) => option.value}
                                                // value={reportTypeSelectedValue}
                                                isMulti={false}
                                                isSearchable={false}
                                                name="favoriteList"
                                                placeholder="Favorite List"
                                                className="w-64"
                                                id="favoriteList"
                                            // isDisabled={!selectedReportCategoryValue}
                                            />
                                        )}
                                        name="favoriteList"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {errors.favoriteList && errors.favoriteList.type === 'required' && (
                                        <p role="alert" className="text-red-500 text-xs italic">
                                            Favorite List is required
                                        </p>
                                    )}
                                </div>
                                <div className="md:flex md:items-center mb-6 mt-5">
                                    <div className="md:w-1/3">
                                        <label className="block text-gray-500 font-bold md:text-right pr-1">
                                            Additional Options
                                        </label>
                                    </div>
                                    <Controller
                                        render={({ field }) => (
                                            <Select
                                                // options={reportTypeOptions}
                                                // onChange={handleSelectReport}
                                                // getOptionLabel={(option) => option.label}
                                                // getOptionValue={(option) => option.value}
                                                // value={reportTypeSelectedValue}
                                                isMulti={false}
                                                isSearchable={false}
                                                name="additionalOptions"
                                                placeholder="Additional Parameters"
                                                className="w-64"
                                                id="additionalOptions"
                                            // isDisabled={!selectedReportCategoryValue}
                                            />
                                        )}
                                        name="additionalOptions"
                                        control={control}
                                        rules={{ required: false }}
                                    />
                                    {errors.additionalOptions && errors.additionalOptions.type === 'required' && (
                                        <p role="alert" className="text-red-500 text-xs italic">
                                            Additional Parameters is required
                                        </p>
                                    )}
                                </div>
                            </div> : null
                        }



                    </div>
                    <hr />
                    <hr />
                </div>
                <div className="mt-3 relative">
                    {beforeTableData?.length > 0 ? (
                        <div className="items-end ">
                            <Pagination
                                postPerPage={postPerPage}
                                totalPosts={beforeTableData.length}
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
        </div >
    );
};

export default MultiSelectAll;
