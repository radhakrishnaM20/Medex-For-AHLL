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

const { RangePicker } = DatePicker;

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
    const [trackOpen, setTrackOpen] = useState<boolean>(false)
    const [selectedTrackingItem, setSelectedTrackingItem] = useState<any>();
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
    }, [statusFilter, dateFilters])

    const listOrders = (action: any) => {
        getRequiredPageNumber(action)

        let filters: any = {};
        filters['skip'] = (count.current - 1) * Constants.ITEMS_PER_PAGE;
        filters['limit'] = Constants.ITEMS_PER_PAGE;
        if (dateFilters.from) Object.assign(filters, dateFilters)
        if (statusFilter) filters['status'] = statusFilter;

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
        setTrackOpen(true)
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
    const contentBox = () => {
        if (content == false) {
            setContent(true)
        }
        else setContent(false)
    }
    return (
        <div className="-mt-6 bg-gray-100 h-screen">
            <div className="">
                <div className="pt-6 flex flex-row m-4 sm:w-full">
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-gray-500 -mb-2"></div>
                                <div className="px-4 py-3">
                                    <div className="font-medium text-4xl mb-2">
                                        {statusCounts?.created ? statusCounts?.created : "0"}
                                    </div>
                                    <div className="font-sarif text-md pt-2 pb-4">Created</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="background w-6 -mb-2">
                                    <style>
                                        {`.background {
                                        background-color:#7fd1b9;
                                         } `}
                                    </style>
                                </div>
                                <div className="px-4 py-3">
                                    <div className="font-medium text-4xl mb-2">{statusCounts?.['in progress'] ? statusCounts?.['in progress'] : "0"}</div>
                                    <div className="font-sans text-md pt-2 pb-4">In Progress</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-green-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{statusCounts?.fulfilled ? statusCounts?.fulfilled : "0"}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Fulfilled</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 mr-8">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-red-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{statusCounts?.cancelled ? statusCounts?.cancelled : "0"}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Cancelled</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 mr-8">
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-orange-300 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{statusCounts?.refund ? statusCounts?.refund : "0"}</div>
                                    <div className="font-sarif text-md pt-2 pb-4">Refund</div>
                                </div>
                            </div>
                        </div>
                    </div> */}
                </div>
            </div>
            <div className="flex flex-row justify-between m-2 pt-6">
                <div className="lg:w-60 ml-2">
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
                <div className="">
                    <button onClick={contentBox} title='filters' className="bg-white py-1 lg:-ml-64 flex hover:bg-gray-100 border border-gray-400 rounded shadow text-gray-800 font-semibold px-4">
                        <svg className="h-5 w-6 text-gray-500 mt-1 mr-2 -ml-1" xmlns="http://www.w3.org/2000/svg" height="24" viewBox="0 0 24 24" width="24"><path d="M0 0h24v24H0V0z" fill="none"></path><path d="M11 18h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM3 7c0 .55.45 1 1 1h16c.55 0 1-.45 1-1s-.45-1-1-1H4c-.55 0-1 .45-1 1zm4 6h10c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1z"></path></svg>
                        Filters <ChevronDownIcon
                            className={classNames(content ? '-rotate-180' : 'rotate-0', 'h-4 w-4 transform ml-3 mt-1')}
                            aria-hidden="true"
                        /></button>

                </div>
                <div className="flex flex-col">
                    <div
                        className="flex items-center justify-between"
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
                                {/* <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                                </svg> */}
                            </button>
                        </div>
                    </div>
                    <p className="text-md text-gray-700 py-2 lg:ml-4 mr-3 mt-2">
                        Showing {' '}
                        <span className="font-medium">{totalFulfillments == 0 ? 0 : (count.current - 1) * Constants.ITEMS_PER_PAGE + 1}</span> to {' '}
                        <span className="font-medium">{count.current * Constants.ITEMS_PER_PAGE > totalFulfillments ? totalFulfillments : count.current * Constants.ITEMS_PER_PAGE}</span> of{' '}
                        <span className="font-medium">{totalFulfillments}</span> results
                    </p>
                </div>
            </div>
            <>
                {content ? <div className="w-100 bg-white py-1 shadow-lg rounded-lg space-y-6 m-4">
                    <div className="flex space-x-20 m-3">
                        {/* <div className='flex border-b border-gray-500'>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mt-3" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                            </svg>
                            <input className="appearance-none bg-transparent border-none w-full text-gray-700 mr-3 px-2 leading-tight focus:outline-none" placeholder="Search By Patient Name" />
                        </div> */}
                        <div className='flex border-b border-gray-500'>
                            <select
                                onChange={addStatusFilter}
                                className="form-select -pl-3 appearance-none block border-none text-base font-normal text-gray-700 bg-white bg-clip-padding transition ease-in-out m-0 focus:text-gray-700 focus:bg-white  focus:outline-none" aria-label="Default select example">
                                <option value={Status.DEFAULT}>Filter By Status</option>
                                <option value={Status.CREATED}>Created</option>
                                {/* <option value={Status.CONFIRMED}>Confirmed</option> */}
                                <option value={Status.IN_PROGRESS}>In Progress</option>
                                <option value={Status.FULFILLED}>Fulfilled</option>
                                <option value={Status.CANCELLED}>Cancelled</option>
                                {/* <option value={Status.REFUND}>Refund</option> */}
                            </select>
                        </div>
                    </div>
                </div> : null}
                <dl className="space-y-3">
                    {fulfillments?.length > 0 && fulfillments?.map((item: any, index: number) => (
                        <Disclosure as="div" key={index}
                            className="w-100 pt-6 bg-white shadow-lg rounded-lg space-y-6 mt-8 m-4">
                            {({ open }) => (
                                <>
                                    <dt className="text-lg">
                                        <Disclosure.Button
                                            className="text-left w-full flex justify-between font-semibold items-start text-gray-900">
                                            <div className="ml-3 grid grid-cols-6 gap-3 w-full">
                                                <div className="">
                                                    <div className="text-lg text-gray-700 pt-2 pb-1">Item Name</div>
                                                    <div className="text-sm text-gray-600 font-normal pt-1 pb-4">{item?.itemInfo?.itemName ? item?.itemInfo?.itemName : "--"}</div>
                                                </div>
                                                <div className="">
                                                    <div className="text-lg text-gray-700 pt-2 pb-1">Item Type</div>
                                                    <div className="text-md text-gray-600 font-normal pt-1 pb-4">{item?.itemInfo?.itemType ? item?.itemInfo?.itemType : "--"}</div>
                                                </div>
                                                <div className="">
                                                    <div className="text-lg text-gray-700 pt-2 pb-1">Customer Name</div>
                                                    <div className="text-md text-gray-600 font-normal pt-1 pb-4">{item?.customerInfo?.fullName ? item?.customerInfo?.fullName : "--"}</div>
                                                </div>
                                                <div className="">
                                                    <div className="text-lg text-gray-700 pt-2 pb-1">Created At</div>
                                                    <div className="text-md text-gray-600 font-normal pt-1 pb-2">{moment.unix(item?.metaInfo?.createdAt).format('DD-MM-YYYY')}</div>
                                                </div>
                                                <div className="">
                                                    <div className="text-lg text-gray-700 pt-2 pb-1">Fulfillment Status</div>
                                                    <div className="text-md text-gray-600 font-normal pt-1 pb-4 capitalize">{item?.status === Status.IN_PROGRESS ? "In Progress" : item?.status}</div>
                                                </div>
                                                <div className="pt-4 lg:ml-14 mt-2">
                                                    {/* <ChevronDownIcon
                                                        className={classNames(open ? '-rotate-180' : 'rotate-0', 'h-6 w-6 transform')}
                                                        aria-hidden="true"
                                                    /> */}
                                                    <a onClick={() => ViewOrder(item)} className="cursor:alias -ml-10 bg-trasnparent hover:bg-blue-500 text-blue-500 text-md hover:text-white font-normal font-sarif py-2 px-2 border border-blue-400 rounded">View Fulfillment</a>
                                                    {/* <button onClick={() => ViewOrder(item)} className="cursor:alias -ml-10 bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-2 border border-blue-400 rounded">View Order</button> */}
                                                </div>
                                            </div>
                                        </Disclosure.Button>
                                    </dt>
                                    <Disclosure.Panel as="dd" className="pr-12">
                                        <div className="grid grid-cols-4 gap-4 ml-3 pb-4">
                                            <div>
                                                <div className="text-gray-700 text-lg font-medium">Customer Information</div>
                                                <div className="text-gray-700 pt-1 capitalize"><span className="text-gray-500">Name: </span>{item?.customerInfo?.fullName ? item?.customerInfo?.fullName : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Date of Birth: </span>{item?.customerInfo?.age ? moment.unix(item?.customerInfo?.age).format('DD-MM-YYYY') : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Email: </span>{item?.customerInfo?.email ? item?.customerInfo?.email : "--"} </div>
                                                <div className="text-gray-700 pt-1 capitalize"><span className="text-gray-500">Gender: </span>{item?.customerInfo?.gender ? item?.customerInfo?.gender : "--"} </div>
                                            </div>
                                            <div className="lg:ml-10">
                                                <div className="text-gray-700 text-lg font-medium">Item Details</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Name: </span>{item?.itemInfo?.itemName ? item?.itemInfo?.itemName : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Unit Price: </span>{item?.itemInfo?.unitPrice ? item?.itemInfo?.unitPrice : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Quantity: </span>{item?.itemInfo?.quantity ? item?.itemInfo?.quantity : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Total Price: </span>{item?.itemInfo?.price ? item?.itemInfo?.price : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Group: </span>{item?.itemInfo?.group?.groupName ? item?.itemInfo?.group?.groupName : "--"}</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Sub-Group: </span>{item?.itemInfo?.subGroup?.subGroupName ? item?.itemInfo?.subGroup?.subGroupName : "--"}</div>
                                            </div>
                                            <div className="lg:ml-10">
                                                <div className="text-gray-700 text-lg font-medium">Facility</div>
                                                <div className="text-gray-700 pt-1"><span className="text-gray-500">Facility Name: </span>{item?.facilityInfo?.facilityName}</div>
                                            </div>
                                            <div className="lg:mt-3 ml-auto mr-0">
                                                {/* <button onClick={() =>
                                                    setSelectedTrackingItem(fulfillment);
                                                TrackOrder(item)
                                                     } 
                                                     className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-40">Track Fulfillment</button> */}
                                            <button onClick={() => {
                                                setSelectedTrackingItem(item);
                                                openItemTrackDailog(item);
                                            }}
                                                className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-40">Track
                                                Fulfillment
                                            </button>
                                            <br />
                                            {/* <button onClick={() => openDailog(item)} className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-3 border border-blue-400 rounded mt-2 w-40">Update Fulfillment</button> */}
                                        </div>
                                    </div>
                                </Disclosure.Panel>
                                </>
                    )}
                </Disclosure>
                    ))}
                {!fulfillments?.length && <div className='flex justify-center text-gray-500 text-lg'>No Fulfillments found</div>}
            </dl>
            <div className='relative top-0 right-0'>
                <Transition.Root show={open} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0 overflow-y-auto"
                        onClose={() => {
                            setOpen(false);
                            setSelectedValue("");
                            setSubStatus("");
                        }}
                    >
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                                    <div className="flex items-start justify-between p-5 border-b border-solid border-blueGray-200 rounded-t">
                                        <div className='text-xl items-center ml-1 justify-center font-medium leading-normal text-gray-800'>
                                            Update Fulfillment Status
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setOpen(false);
                                                setSelectedValue("");
                                                setSubStatus("");
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className='grid grid-cols-2 gap-3 p-6'>
                                        <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                            Fulfillment Status:
                                        </div>
                                        <div className="font-normal text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                            {' ' + dailogData?.status}
                                        </div>
                                        {
                                            dailogData?.statusLog?.length > 0
                                                ?
                                                <>
                                                    <div className="font-normal text-gray-800 text-md tracking-wide capitalize">
                                                        Sub Status:
                                                    </div>
                                                    <div className="font-normal flex flex-col text-gray-600 -ml-20 capitalize text-md tracking-wide">
                                                        {dailogData?.statusLog ?
                                                            <>
                                                                <div>
                                                                    {dailogData?.statusLog?.length > 0 && dailogData?.statusLog[dailogData?.statusLog?.length - 1].subStatus ? `${dailogData?.statusLog[dailogData?.statusLog?.length - 1].subStatus}` : null}
                                                                </div>
                                                                <div>
                                                                    {dailogData?.statusLog?.length > 0 && dailogData?.statusLog[dailogData?.statusLog?.length - 1].updatedAt ? `${moment.unix(dailogData?.statusLog[dailogData?.statusLog?.length - 1].updatedAt).format('lll')}` : ""}
                                                                </div>
                                                            </> : "-"}
                                                    </div>
                                                </>
                                                :
                                                null
                                        }
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">
                                            Change Status:
                                        </div>
                                        <div>
                                            <select
                                                defaultValue={Status.DEFAULT}
                                                onChange={(e: any) => {
                                                    setSelectedValue(e.target.value);
                                                    setSubStatus("")
                                                }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                aria-label="Default select example">
                                                <option value={Status.DEFAULT}>Choose Status</option>

                                                {dailogData?.status == Status.IN_PROGRESS || dailogData?.status == Status.FULFILLED || dailogData?.status == Status.CANCELLED ? null :
                                                    <option value={Status.CREATED}>Created</option>}

                                                {dailogData?.status == Status.FULFILLED || dailogData?.status == Status.CANCELLED ? null :
                                                    <option value={Status.IN_PROGRESS}>In Progress</option>}

                                                {dailogData?.status == Status.CANCELLED ? null :
                                                    <option value={Status.FULFILLED}>Fulfilled</option>}

                                                {dailogData?.status == Status.FULFILLED ? null :
                                                    <>
                                                        <option value={Status.CANCELLED}>Cancelled</option>
                                                    </>}

                                            </select>
                                        </div>
                                        <div className="space-y-3 font-sarif text-gray-800 font-normal font-lg mt-5 mb-1">Enter Sub Status{dailogData?.status == selectedValue ? <span className="text-red-800 text-bold">*</span> : null}</div>

                                        <div className="text-lg">
                                            <input
                                                value={subStatus}
                                                onChange={(e: any) => { setSubStatus(e.target.value) }}
                                                className="form-select appearance-none block w-full px-3 py-1.5 -ml-20 text-base font-normal text-gray-600 bg-white bg-clip-padding bg-no-repeat border border-solid border-gray-300 rounded transition ease-in-out mt-3 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
                                                type="text"
                                            />
                                        </div>
                                    </div>
                                    <div className="bg-gray-50 p-4  sm:px-6 sm:flex sm:flex-row-reverse">
                                        <button
                                            disabled={!selectedValue || selectedValue == Status.DEFAULT ? true : dailogData?.status == selectedValue ? subStatus && subStatus?.length > 0 ? false : true : false}
                                            type="submit"
                                            className="w-full disabled:opacity-50 inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={UpdateOrder}
                                        >
                                            Update
                                        </button>

                                        <button
                                            type="button"
                                            className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                                            onClick={() => {
                                                setOpen(false);
                                                setSelectedValue("");
                                                setSubStatus("");
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
                <Transition.Root show={trackOpen} as={Fragment}>
                    <Dialog as="div" className="fixed z-30 inset-0"
                        onClose={() => {
                            setTrackOpen(false);
                        }}
                    >
                        <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0"
                                enterTo="opacity-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100"
                                leaveTo="opacity-0"
                            >
                                <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                            </Transition.Child>

                            {/* This element is to trick the browser into centering the modal contents. */}
                            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                                &#8203;
                            </span>
                            <Transition.Child
                                as={Fragment}
                                enter="ease-out duration-300"
                                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                                enterTo="opacity-100 translate-y-0 sm:scale-100"
                                leave="ease-in duration-200"
                                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                            >
                                <div className="relative inline-block transform transition-all lg:mt-24 w-[48rem] h-[34rem] bg-white rounded-lg text-left overflow-hidden shadow-xl fixed overflow-y-scroll">
                                    <div className="flex items-start justify-between p-3 mt-5 rounded-t">
                                        <div className='text-xl items-center lg:ml-64 justify-center font-medium leading-normal text-gray-800'>
                                            Track Your Item
                                        </div>
                                        <button
                                            type="button"
                                            className="btn-close box-content mr-5 w-4 h-4 p-1 text-black border-none rounded-none opacity-50 focus:shadow-none focus:outline-none focus:opacity-100 hover:text-black hover:opacity-75 hover:no-underline"
                                            onClick={() => {
                                                setTrackOpen(false);
                                            }}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    <div className="flex items-start justify-between p-2 border-solid  border-blueGray-200 rounded-t">
                                        <div>
                                            <div className="grid grid-cols-2 lg:ml-16 gap-32 lg:mt-4">
                                                {selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Name: </span>{selectedTrackingItem?.itemInfo?.itemId || selectedTrackingItem?.itemId}</div> : null}
                                                {selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName ? <div className="text-lg  font-normal"><span className="text-md text-gray-500">Item Name: </span>{selectedTrackingItem?.itemInfo?.itemName || selectedTrackingItem?.itemName}</div> : null}
                                            </div>
                                            <div className="flow-root mt-10 lg:ml-16">
                                                <ul role="list" className="">
                                                    {/* create section */}
                                                    {statusesArray?.created?.length > 0 ? statusesArray?.created?.map((event: any, eventIdx: any) => (
                                                        <li key={eventIdx} className=''>
                                                            {/* <div className={statusesArray?.created?.length == 1 ? "relative pb-4" : event.subStatus ? "relative pb-5" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-3" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}> */}
                                                            <div className={statusesArray?.created?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
                                                                {/* lines */}
                                                                <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-4 z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
                                                                {eventIdx == 0 ? <div className="relative flex space-x-3 z-20">
                                                                    <div className="">
                                                                        {
                                                                            event?.status == Status.CREATED ?
                                                                                <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-4 z-0 bg-indigo-500" aria-hidden="true" />
                                                                                :
                                                                                null
                                                                        }
                                                                        <span className={event?.status == Status.CREATED ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'}>

                                                                            {
                                                                                event?.status == Status.CREATED ?
                                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                    </svg>
                                                                                    :
                                                                                    null
                                                                            }
                                                                        </span>
                                                                    </div>
                                                                    <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                                        <p className="text-lg capitalize">
                                                                            {event?.status}
                                                                        </p>
                                                                        <p className="text-sm pb-2 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                    </div>
                                                                </div>
                                                                    :
                                                                    null}
                                                                {
                                                                    event?.subStatus ?
                                                                        <div>
                                                                            <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3" aria-hidden="true" />
                                                                            <div className="absolute flex space-x-3 items-center justify-center">

                                                                                {eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length === 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                    <p className={eventIdx === statusesArray?.created?.length - 1 && statusesArray?.inProgress?.length == 0 && statusesArray?.cancelled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                        {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                    </p>
                                                                                </div>

                                                                            </div>
                                                                        </div>
                                                                        :
                                                                        <div><span className="absolute  top-4 left-4 -ml-px w-0.5 h-full z-0 bg-indigo-500" aria-hidden="true" /></div>
                                                                }
                                                            </div>
                                                        </li>
                                                    ))
                                                        :
                                                        <li>
                                                            <div className="relative pb-16">
                                                                {/* lines */}
                                                                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                <div className="relative flex space-x-3">
                                                                    <div> <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'></span> </div>
                                                                    <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                        <div> <p className="text-md text-gray-500"> Created </p></div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </li>}
                                                    {/* in Progress Section */}
                                                    {statusesArray?.cancelled?.length == 0 ?
                                                        <>
                                                            {statusesArray?.inProgress?.length > 0 ? statusesArray?.inProgress?.map((event: any, eventIdx: any) => (
                                                                <li key={eventIdx} className='relative'>
                                                                    <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-10" : "relative"}>
                                                                        {/* <div className={statusesArray?.created?.length == 1 ? "relative pb-3" : event.subStatus ? "relative pb-10" : statusesArray?.inProgress?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}></div> */}
                                                                        {/* lines */}
                                                                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                        {eventIdx == 0 ?
                                                                            <div className="relative flex space-x-3 z-40">
                                                                                <div>
                                                                                    {event?.status == Status.IN_PROGRESS ?
                                                                                        <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-10 z-0 bg-indigo-500" aria-hidden="true" />
                                                                                        :
                                                                                        null}
                                                                                    <span className={event?.status == Status.IN_PROGRESS ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center'}>

                                                                                        {event?.status == Status.IN_PROGRESS ?
                                                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                            </svg>
                                                                                            :
                                                                                            null}
                                                                                    </span>
                                                                                </div>
                                                                                <div className="min-w-0 flex-1 flex justify-center flex-col ">
                                                                                    <p className="text-lg capitalize">
                                                                                        {event?.status}
                                                                                    </p>
                                                                                    <p className="text-sm pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            :
                                                                            null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <span className="absolute top-0 left-4 -ml-px w-0.5 h-full bg-indigo-500 mb-3" aria-hidden="true" />
                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                        <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10  text-gray-500 capitalize"}>
                                                                                            {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                        </p>
                                                                                    </div>

                                                                                </div>
                                                                            </div>
                                                                            : <div><span className="absolute  top-4 left-4 -ml-px w-0.5 h-full z-0 bg-indigo-500" aria-hidden="true" /></div>
                                                                        }
                                                                    </div>
                                                                </li>
                                                            )) :
                                                                <li>
                                                                    {/* <div className={statusesArray?.created.length > 1 ? "relative pt-2" : "relative pt-16"}> */}
                                                                    <div className={statusesArray?.created.length > 1 ? "relative" : "relative mt-6"}>
                                                                        {/* lines */}
                                                                        <span className="absolute bottom-4 left-4 z-0 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                        <div className="relative flex space-x-3">
                                                                            <div>
                                                                                <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center z-40'></span>
                                                                            </div>
                                                                            <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                <p className="text-md text-gray-500">

                                                                                    In Progress
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </li>}
                                                        </>
                                                        :
                                                        statusesArray?.inProgress?.length > 0 ? statusesArray?.inProgress?.map((event: any, eventIdx: any) => (
                                                            <div key={eventIdx}>
                                                                <li>
                                                                    {/* <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-6" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}> */}
                                                                    <div className={statusesArray?.inProgress?.length == 1 ? "relative pb-9" : event.subStatus ? "relative pb-10" : statusesArray?.fulfilled?.length > 0 ? event.subStatus || event.subStatus == "" ? "relative pb-0" : "relative pb-2" : statusesArray?.cancelled?.length > 0 ? "relative pb-2" : "relative"}>
                                                                        {/* lines */}
                                                                        <span className={statusesArray?.cancelled?.length > 0 ? "absolute top-4 left-4 -ml-px h-full z-10 w-0.5 bg-indigo-500" : "absolute top-4 left-4 -ml-px h-full z-0 w-0.5 bg-gray-200"} aria-hidden="true" />
                                                                        {eventIdx == 0 ?
                                                                            <div className="relative flex space-x-3 z-40">
                                                                                {/* check Icon  */}
                                                                                <div>
                                                                                    {event?.status == Status.IN_PROGRESS ? <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-20 z-10 bg-indigo-500" aria-hidden="true" /> : null}

                                                                                    <span className={event?.status == Status.IN_PROGRESS ? 'h-8 w-8 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}>
                                                                                        {event?.status == Status.IN_PROGRESS ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                        </svg> : null}
                                                                                    </span>
                                                                                </div>
                                                                                {/* main status  */}
                                                                                <div className="min-w-0 flex-1 flex-col">
                                                                                    <p className="text-lg capitalize">
                                                                                        {event?.status === Status.IN_PROGRESS ? "In Progress" : null}
                                                                                    </p>
                                                                                    <p className="text-sm pb-2 text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            :
                                                                            null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <span className="absolute -top-5 left-4 -ml-px w-0.5 h-full bg-indigo-500" aria-hidden="true" />
                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-indigo-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                                                        <p className={eventIdx === statusesArray?.inProgress?.length - 1 && statusesArray?.fulfilled?.length == 0 && statusesArray?.cancelled?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                            {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            :
                                                                            null}
                                                                    </div>
                                                                </li>
                                                            </div>
                                                        )) :
                                                            null}
                                                    {/*fulfilled Section */}
                                                    {statusesArray?.cancelled?.length == 0 ?
                                                        <div>
                                                            {statusesArray?.fulfilled?.length > 0 ? statusesArray?.fulfilled?.map((event: any, eventIdx: any) => (
                                                                <li key={eventIdx}>
                                                                    <div className="relative ">
                                                                        {eventIdx == 0 ?
                                                                            <div className="relative flex space-x-3">
                                                                                <div>
                                                                                    <span
                                                                                        className={event?.status == Status.FULFILLED ? 'h-8 w-8 z-40 bg-indigo-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}
                                                                                    >
                                                                                        {
                                                                                            event?.status == Status.FULFILLED ?
                                                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                                                                </svg>
                                                                                                :
                                                                                                null}
                                                                                    </span>
                                                                                </div>
                                                                                <div className="min-w-0 flex-1 flex justify-between space-x-4">
                                                                                    <div>
                                                                                        <p className="text-lg capitalize">
                                                                                            {event?.status}
                                                                                        </p>
                                                                                        <p className="text-sm  pb-2  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                <div className="min-w-0 flex-1 -mt-2 flex justify-between space-y-4">
                                                                                    <p className={eventIdx === statusesArray?.fulfilled?.length - 1 ? "text-sm text-gray-500 capitalize lg:ml-10 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                        {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                    </p>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                    </div>
                                                                </li>
                                                            )) :
                                                                <li>
                                                                    {/* if fulfilled data not available */}
                                                                    <div className={statusesArray?.inProgress.length > 1 ? "relative pt-6" : statusesArray?.inProgress.length == 1 ? "relative  mt-3" : "relative pt-14 mt-3"}>
                                                                        {/* statusesArray?.created?.length == 0 ? "" : */}
                                                                        {/* lines */}
                                                                        <span className="absolute bottom-4 z-0 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                                        <div className="relative flex space-x-3">
                                                                            {/* circle */}
                                                                            <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center z-40'></span>
                                                                            <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                <p className="text-md text-gray-500">
                                                                                    Fulfilled
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </li>
                                                            }
                                                        </div> : <div>
                                                            {statusesArray?.cancelled?.length > 0 ? statusesArray?.cancelled?.map((event: any, eventIdx: any) => (
                                                                <li key={eventIdx}>
                                                                    <div className={event.subStatus ? "relative pb-10" : "relative pb-2"}>

                                                                        {/* <span className={statusesArray?.refund?.length > 0 ? "absolute top-4 left-4 -ml-px h-14 w-0.5 bg-red-400" : "absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200"} aria-hidden="true" /> */}

                                                                        {eventIdx == 0 ?
                                                                            <div className="relative flex space-x-3 z-40">
                                                                                <div>
                                                                                    {/* {event?.status == Status.CANCELLED ? <span className="absolute mt-4 top-4 left-4 -ml-px w-0.5 h-16 z-0 bg-red-500" aria-hidden="true" /> : null} */}
                                                                                    <span
                                                                                        className={event?.status == Status.CANCELLED ? 'h-8 w-8 bg-red-500 rounded-full flex items-center justify-center ' : 'h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '}

                                                                                    >
                                                                                        {event?.status == Status.CANCELLED ? <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" viewBox="0 0 20 20" fill="currentColor">
                                                                                            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                                                                        </svg> : null}
                                                                                    </span>
                                                                                </div>
                                                                                <div className="min-w-0 flex-1  flex justify-center flex-col ">
                                                                                    <p className="text-lg capitalize">
                                                                                        {event?.status}
                                                                                    </p>
                                                                                    <p className="text-sm  text-gray-500">{moment.unix(event?.updatedAt).format('lll')}</p>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                        {event?.subStatus ?
                                                                            <div>
                                                                                {/* <span className="absolute  top-0 left-4 -ml-px w-0.5 -mt-1 h-full bg-red-500" aria-hidden="true" /> */}

                                                                                <div className="absolute flex space-x-3 items-center justify-center">

                                                                                    {eventIdx === statusesArray?.cancelled?.length - 1 && statusesArray?.refund?.length === 0 ? <span className=' ml-2.5 h-3 w-3 z-10  bg-red-500 rounded-full'></span> : null}

                                                                                    <div className="min-w-0 flex-1 -mt-6 pt-1.5 flex justify-between space-x-4">
                                                                                        <p className={eventIdx === statusesArray?.cancelled?.length - 1 && statusesArray?.refund?.length == 0 ? "text-sm text-gray-500 capitalize ml-1.5 font-bold" : "text-sm ml-10 text-gray-500 capitalize"}>
                                                                                            {event?.subStatus + ", " + moment.unix(event?.updatedAt).format('lll')}
                                                                                        </p>
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                            : null}
                                                                    </div>
                                                                </li>
                                                            ))
                                                                :
                                                                <li>
                                                                    <div className={statusesArray?.cancelled?.length > 0 && statusesArray?.refund?.length === 0 ? 'relative pt-16' : 'relative pt-20'}>

                                                                        <span className="absolute bottom-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />

                                                                        <div className="relative flex space-x-3">
                                                                            <div>
                                                                                <span className='h-8 w-8 bg-gray-300 rounded-full flex items-center justify-center '>
                                                                                </span>
                                                                            </div>
                                                                            <div className="min-w-0 flex-1  flex justify-between space-x-4">
                                                                                <p className="text-md text-gray-500">
                                                                                    Cancelled
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </li>
                                                            }
                                                        </div>
                                                    }
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </Transition.Child>
                        </div>
                    </Dialog>
                </Transition.Root >
            </div>
        </>
        </div >
    )
}

export default Mainbody;


