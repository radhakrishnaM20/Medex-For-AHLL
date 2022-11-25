import React, { useEffect, useRef, useState } from 'react'
import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import Router from 'next/router'
import moment from "moment";
import { Disclosure } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/outline'
import NProgress from "nprogress";
import fulfillmentService from '../../services/fulfillment.service';
import { toast } from 'react-toastify';
import { Status } from '../../constants/orders.constants';
import 'antd/dist/antd.css';
import { DatePicker, Button } from 'antd';
import TrackingDialogModal from '../../components/dailogModals/trackingDialogModal';
import FullfillmentSlider from '../../components/fullfillments/fullFillmentsSlider';
import { MedexFulfillmentStatus } from '../../models/MedexOrder';
import Fuse from "fuse.js";
const { RangePicker } = DatePicker;
import MedexCombobox from "../../utilities/combobox";


function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

class Constants {
    static FIRSTPAGE = 'firstPage'
    static NEXTPAGE = 'nextPage'
    static PREVIOUSPAGE = 'previousPage'
    static LASTPAGE = 'lastPage'
    static ITEMS_PER_PAGE = 10;
}


const Mainbody = () => {
    // Default date range - Last week
    const DEFAULT_DATE_RANGE: any = [moment().subtract(6, 'd').startOf('day'), moment().endOf('day')];
    const [open, setOpen] = useState<boolean>(false)
    const [dailogData, setDailogData] = useState<any>()
    const [selectedValue, setSelectedValue] = useState<any>("")
    const [subStatus, setSubStatus] = useState<any>("")
    const [fulfillments, setFulfillments] = useState<Array<any>>([])
    const [totalFulfillments, setTotalFulfillments] = useState<number>(0);
    const [statusesArray, setStatusesArray] = useState<any>();
    const [statusCounts, setStatusCounts] = useState<any>({
        created: 0, confirmed: 0, "in progress": 0, fulfilled: 0
    });

    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix()
    });
    const [selectedDateRanges, setSelectedDateRanges] = useState<any>(DEFAULT_DATE_RANGE);
    const [openCalendar, setOpenCalendar] = useState<boolean>(false);
    const [statusFilter, setStatusFilter] = useState<any>(null)
    const [content, setContent] = useState<any>(false)
    const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
    const [showTrackingModal, setShowTrackingModal] = useState(false);
    const [userSearch, setUserSearch] = useState("");

    const count = useRef(1);

    function getRequiredPageNumber(action: string) {
        if (action === Constants.FIRSTPAGE) {
            count.current = 1;
        }
        else if (action === Constants.LASTPAGE) {
            count.current = totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) : Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) + 1;
        }
        else if (action === Constants.NEXTPAGE) {
            const endPage = Math.floor(totalFulfillments / Constants.ITEMS_PER_PAGE);

            (count.current == (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? endPage : endPage + 1)) ?
                (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? endPage : endPage + 1) :
                count.current = count.current + 1;
            console.log('count', count.current)
        }
        else {
            count.current == 1 ? 1 : count.current = count.current - 1;
        }
    }
    const [show, setShow] = useState(false);

    const showSlider = (e: any) => {
        setShow(true);
    };
    const addStatusFilter = (e: any) => {
        let status = e.target.value
        if (status != Status.DEFAULT) {
            setStatusFilter(status);
        }
        else {
            setStatusFilter(null)
        }
    }

    const onDateChange = (dates: any, dateStrings: any) => {
        console.log("onDatechange.........")
        console.log({ dates })
        setSelectedDateRanges(dates)
        // remove filter and close calendar if there were no dates selected
        if (!dates) {
            console.log('Daterange filter removed')
            setOpenCalendar(false)
            setDateFilters({})
        }
    }
    const onDaterangeCancel = () => {
        console.log('Api last used date ranges:', dateFilters);
        setOpenCalendar(false)
        // setting api last used date ranges in calendar UI accordingly
        if (!dateFilters.from || !dateFilters.to) {
            setSelectedDateRanges(null);
        } else {
            setSelectedDateRanges([moment(dateFilters.from * 1000), moment(dateFilters.to * 1000)])
        }
    }

    // dates -> [Moment, Moment],  dateStrings: [string, string]
    const addDateFilter = () => {
        const dates = selectedDateRanges;
        if (dates && dates.length === 2) {
            // console.log({from : dates[0].startOf("day"), to: dates[1].endOf("day")})
            const dateFilters = { from: dates[0].startOf("day").unix(), to: dates[1].endOf("day").unix() };
            setDateFilters(dateFilters)
        } else {
            console.log('Daterange filter removed')
            setDateFilters({})
        }
        setOpenCalendar(false)
    }

    useEffect(() => {
        listOrders(Constants.FIRSTPAGE);
    }, [statusFilter, userSearch, dateFilters])

    const listOrders = (action: any) => {
        getRequiredPageNumber(action)

        let filters: any = {};
        filters['skip'] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
        filters['limit'] = Constants.ITEMS_PER_PAGE;
        if (dateFilters.from) Object.assign(filters, dateFilters)
        if (statusFilter) filters['status'] = statusFilter;
        if (userSearch) filters['userSearch'] = userSearch;

        const statusCountFilters: any = { ...filters };
        ['status', 'skip', 'limit'].forEach(param => delete statusCountFilters[param])

        console.log({ filters, statusCountFilters });
        NProgress.start();
        Promise.all([
            fulfillmentService.getFulfillments(filters),
            fulfillmentService.getFulfillmentsStatusCounts(statusCountFilters)
        ]).then(([fulfillmentsReponse, statusCountsReponse]: any) => {
            NProgress.done();
            console.log('Fullfillments response', fulfillmentsReponse)
            console.log('Fullfillments status counts response', statusCountsReponse)
            setFulfillments(fulfillmentsReponse?.data?.fulfillments ?? [])
            setTotalFulfillments(fulfillmentsReponse?.data?.totalDocs)
            setStatusCounts(statusCountsReponse?.data?.statusCounts);
            console.log("status counts", statusCounts)
        }).catch(err => {
            NProgress.done();
            const message = `Error Fetching Fulfillmets`;
            console.log(message, err);
            toast.error(message);
        });
    }

    const UpdateOrder = () => {
        const body = {
            status: selectedValue,
            subStatus
        }
        NProgress.start();
        fulfillmentService.updateFulfillmentStatus(dailogData?.fulfillmentId, body)
            .then((response: any) => {
                NProgress.done();
                console.log('next response', response)
                toast.success(response?.data?.message);
            }).catch((err: any) => {
                NProgress.done();
                const message = `Error Updating Fulfillment status`;
                console.log(message, err);
                toast.error(message);
            })
        setOpen(false)
    }

    const TrackOrder = (data: any) => {
        // Router.push(`/ordertarcking/`)
        Router.push({
            pathname: './tarcking',
            query: { fulfillmentId: data?.fulfillmentId }
        })
    }
    const openItemTrackDailog = (item: any) => {
        let statusesObj: any = {
            created: [],
            confirmed: [],
            inProgress: [],
            fulfilled: [],
            cancelled: [],
        };

        item?.statusLog?.forEach((logObj: any) => {
            if (logObj?.status === Status.CREATED) {
                statusesObj.created.push(logObj)
            }
            else if (logObj?.status === Status.CONFIRMED) {
                statusesObj.confirmed.push(logObj)
            }
            else if (logObj?.status === Status.IN_PROGRESS) {
                statusesObj.inProgress.push(logObj)
            }
            else if (logObj?.status === Status.FULFILLED) {
                statusesObj.fulfilled.push(logObj)
            }
            else if (logObj?.status === Status.CANCELLED) {
                statusesObj.cancelled.push(logObj)
            }
        });
        setStatusesArray(statusesObj);
    }

    const ViewOrder = (data: any) => {
        Router.push({
            pathname: './fulfillmentDetails',
            query: { fulfillmentId: data?.fulfillmentId }
        })
    }

    const openDailog = (data: any) => {
        console.log("selected", selectedValue)
        setDailogData(data)
        setOpen(true)
    }
    console.log(fulfillments, `fulfillments123`)
    const contentBox = () => {
        if (content == false) {
            setContent(true)
        }
        else setContent(false)
    }
    const filterOrderByName = (e: any) => {
        setUserSearch(e.target.value);
        const usingFuse = new Fuse(
            fulfillments,
            {
                keys: [
                    "customerInfo.fullName",
                    "customerInfo.phone",
                    "customerInfo.email",
                ],
                includeScore: false,
            }
        );
        let result = usingFuse.search(e.target.value).map((search: any) => search?.item);
        console.log(result, fulfillments, `resultresult`)
        setFulfillments(result)
        // setOrderDataByFilter(
        //   result.length
        //     ? result
        //     : allDataFromStatus.length
        //     ? allDataFromStatus
        //     : storeAllData
        // );
    };
    return (
        <div className="-mt-6 h-screen">

            <div className="p-4 pt-8 flex flex-row bg-[#d5dfd5] justify-between m-2 pb-10">
                <div className="flex">
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2" >
                            Filter By Date
                        </label>
                        {/* <DateRangePickerComponent placeholder='Select a range' onChange={addDateFilter} />*/}
                        <RangePicker
                            ranges={{
                                'Today': [moment().startOf('day'), moment().endOf('day')],
                                'Last Week': [moment().subtract(6, 'd').startOf('day'), moment().endOf('day')],
                                'This Month': [moment().startOf('month'), moment().endOf('month')],
                            }}
                            open={openCalendar}
                            onChange={onDateChange}
                            onOpenChange={(value: boolean) => {
                                console.log({ value })
                                /* 
                                * we are not closing the calendar even though value is false.
                                * default behaviour: calendar is closing automatically when the end date is selected. Same behaviour for ranges tag selection.
                                */
                                value && setOpenCalendar(true)
                            }}
                            value={selectedDateRanges}

                            renderExtraFooter={() => {
                                return <>
                                    <Button type="primary" size={'small'} className='float-right mt-2' onClick={addDateFilter}>Ok</Button>
                                    <Button type="default" size={'small'} className='float-right mt-2 mr-2' onClick={onDaterangeCancel}>Cancel</Button>
                                </>
                            }}
                        />
                    </div>
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-4 ">
                        <label className="block ml-4 text-gray-700 text-sm font-bold mb-2">
                            Filter By Status
                        </label>
                        <select
                            onChange={addStatusFilter}
                            className="max-w-sm ml-2 h-10 focus:ring-primary-500 cursor-pointer focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                        //  value={orderStatus}
                        >
                            {" "}
                            <option value={Status.DEFAULT}>Filter By Status</option>
                            <option value={Status.CREATED}>Created</option>
                            {/* <option value={Status.CONFIRMED}>Confirmed</option> */}
                            <option value={Status.IN_PROGRESS}>In Progress</option>
                            <option value={Status.FULFILLED}>Fulfilled</option>
                            <option value={Status.CANCELLED}>Cancelled</option>
                        </select>
                    </div>
                    <div className="sm:mt-0 sm:col-span-1 sm:pr-68 ">
                        <label className="block ml-4 text-gray-700 text-sm font-bold mb-2">
                            Search by UHID
                        </label>
                        <div className="col-span-3 sm:grid sm:grid-cols-5 sm:gap-5 sm:items-center">

            {/* {apiData.status === MedexOrderStatus.NEW ||
              apiData.status === MedexOrderStatus.OPEN ? ( */}
              <div className="sm:col-span-3 items-center text-sm text-gray-900">
                <MedexCombobox
                //   array={corporateAgreements}
                  idKey="agreementId"
                  nameKey="agreementName"
                //   onSelect={agreementSelectionhandler}
                />
              </div>
            {/* ) : ( */}
              <label
                htmlFor="country"
                className="col-span-2 flex text-sm font-medium text-gray-700 sm:mt-px sm:pt-2"
              >
                {/* {apiData?.agreementInfo.agreementName} */}
              </label>
            {/* )}
            {selectedAgreement ? ( */}
              <div>
                <button
                  onClick={(e) => showSlider(e)}
                  className="underline text-blue-800 mr-1 cursor-pointer"
                >
                  Agreement Details
                </button>
              </div>
            {/* ) : null} */}
          </div>
                    </div>
                    {/* <div className="sm:mt-0 sm:col-span-1 sm:pr-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Filter By User
                        </label>
                        <input
                            placeholder="Name/PhoneNo/Email"
                            //  value={patientName}
                            className="max-w-sm ml-2 w-52 focus:ring-primary-500 cursor-pointer h-10 focus:border-primary-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                            onChange={(e) => filterOrderByName(e)}
                            type="text"
                        />
                    </div> */}
                    <div className="sm:mt-0 sm:col-span-1 sm:pl-72 right-0 pt-4 ">
                        {/* <label class="block text-gray-700 text-sm font-bold mb-2">Reset Filters</label> */}
                        <button
                            //  onClick={clearFilter}
                            className="bg-transparent hover:bg-primary-500 text-primary-700 font-semibold hover:text-white py-1 px-4 border border-primary-500 hover:border-transparent rounded mt-1"
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            </div>
            <div className="flex justify-between">
                <p className="text-md text-gray-700 py-2 lg:ml-4 mr-3 mt-2">
                    Showing {' '}
                    <span className="font-medium">{totalFulfillments == 0 ? 0 : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}</span> to {' '}
                    <span className="font-medium">{count.current * Constants.ITEMS_PER_PAGE > totalFulfillments ? totalFulfillments : count.current * Constants.ITEMS_PER_PAGE}</span> of{' '}
                    <span className="font-medium">{totalFulfillments}</span> results
                </p>
                <div
                    className="flex items-center"
                    aria-label="Pagination"
                >
                    <div className="flex-1 flex justify-between sm:justify-end lg:mr-2">
                        <button
                            disabled={count.current == 1 ? true : false}
                            className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1 ? 'text-gray-400' : 'hover:bg-gray-100 text-gray-700'}`}
                            onClick={() => listOrders(Constants.FIRSTPAGE)}
                        >
                            First Page
                        </button>
                        <button
                            disabled={count.current == 1 ? true : false}
                            className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${count.current == 1 ? 'text-gray-400' : 'hover:bg-gray-100 text-gray-700'}`}
                            onClick={() => listOrders(Constants.PREVIOUSPAGE)}
                            title='Previous'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>

                        </button>
                        <button
                            disabled={totalFulfillments == 0 || count.current == (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) : Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) + 1) ? true : false}
                            className={`mr-2 inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${totalFulfillments == 0 || count.current == (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) : Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) + 1) ? 'text-gray-400' : 'hover:bg-gray-100 text-gray-700'}`}
                            onClick={() => listOrders(Constants.NEXTPAGE)}
                            title='Next'
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                        </button>
                        <button
                            disabled={totalFulfillments == 0 || count.current == (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) : Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) + 1) ? true : false}
                            className={`inline-flex bg-white items-center px-2 py-1 border border-gray-300 shadow-sm text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 ${totalFulfillments == 0 || count.current == (totalFulfillments % Constants.ITEMS_PER_PAGE == 0 ? Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) : Math.floor((totalFulfillments / Constants.ITEMS_PER_PAGE)) + 1) ? 'text-gray-400' : 'hover:bg-gray-100 text-gray-700'}`}
                            onClick={() => listOrders(Constants.LASTPAGE)}
                        >
                            Last Page

                        </button>
                    </div>
                </div>

            </div>
            <>

                <div className="space-y-3  max-h-[39.5rem] overflow-y-auto">
                    <table className="w-full mb-8 p-2 m-1 border-gray-200 divide-slate-200">
                        <thead className="w-full bg-gray-200">
                            <tr className="">
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    S.No
                                </th>

                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Fulfillment Id
                                </th>
                                {/* <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Order DATE
                                </th> */}

                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Customer
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Item Name
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Item Type
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Group
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-center  text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Staus
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    Track
                                </th>
                                <th
                                    scope="col"
                                    className="font-bold px-6 py-3 text-left text-xs text-gray-500 uppercase tracking-wider"
                                >
                                    View
                                </th>

                            </tr>
                        </thead>
                        <tbody className='divide-y divide-gray-200 bg-white'>
                            {fulfillments?.length > 0 && fulfillments?.map((item: any, index: number) => (

                                <tr key={index}>
                                    <td className="px-6 py-2 whitespace-nowrap text-sm text-gray-500">
                                        {index + 1}
                                    </td>
                                    <td className="px-6 py-4 shrink whitespace-nowrap text-sm text-gray-500">
                                        {item?.fulfillmentId}
                                    </td>
                                    {/* <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        
                                    </td> */}

                                    <td className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500">
                                        {item?.customerInfo?.fullName}
                                    </td>
                                    <td

                                        className="px-6  py-4 text-left text-sm text-gray-500">
                                        {item?.itemInfo?.itemName}
                                    </td>
                                    <td className="px-6 py-4  text-left text-sm text-gray-500 capitalize">
                                        {item?.lineItemInfo?.lineItemType}

                                    </td>
                                    <td
                                        className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize"
                                    >
                                        {item?.itemInfo?.group?.groupName}
                                    </td>
                                    <td
                                        className="px-6 py-4 whitespace-nowrap text-left text-sm text-gray-500 capitalize"

                                    >
                                        <span
                                            className={
                                                item?.status === MedexFulfillmentStatus.CREATED
                                                    ? "bg-green-100 text-green-800 text-sm font-small mr-2 px-2.5 py-1.5 rounded-full   capitalize"
                                                    : item?.status === MedexFulfillmentStatus.INPROGRESS
                                                        ? "bg-yellow-100 text-yellow-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                                                        : item?.status === MedexFulfillmentStatus.FULFILLED
                                                            ? "bg-blue-100 text-blue-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                            : item?.status ===
                                                                MedexFulfillmentStatus.CANCELLED
                                                                ? "bg-red-100 text-red-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"

                                                                : "bg-purple-100 text-purple-800 text-sm font-small mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                            }
                                        >

                                            {item?.status}
                                        </span>
                                    </td>
                                    <td
                                        className="px-6 py-4 flex flex-nowrap text-left text-sm font-medium"

                                    ><button onClick={() => {
                                        setShow(true)
                                        setSelectedTrackingItem(item);
                                        openItemTrackDailog(item);
                                    }}
                                    // className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-20"
                                    >
                                            <div className="px-2 py-1 flex-nowrap ">
                                                <img
                                                    src='https://blob.play.medeintegra.dev/blob/WvWP4t-xrwS6N03pPWV2zthumbnail.png'
                                                    alt='track'

                                                />
                                            </div>

                                        </button>

                                    </td>
                                    <td className="px-6 py-4 flex-nowrap text-left text-sm font-medium">
                                        <button onClick={() => {
                                            ViewOrder(item)
                                        }}
                                        // className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-20"
                                        >
                                            <div className="px-3 py-1 flex-nowrap ">
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    className="h-6 w-6"
                                                    fill="none"
                                                    viewBox="0 0 24 24"
                                                    stroke="currentColor"
                                                    strokeWidth="1"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                    />
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                    />
                                                </svg>
                                            </div>



                                        </button>
                                    </td>
                                </tr>

                            ))} </tbody>
                        {!fulfillments?.length && <div className='flex justify-center text-gray-500 text-lg'>No Fulfillments found</div>}
                    </table>
                </div>
                <FullfillmentSlider show={show} setShow={setShow} selectedTrackingItem={selectedTrackingItem} statusesArray={statusesArray} />

            </>
        </div >
    )
}

export default Mainbody;


