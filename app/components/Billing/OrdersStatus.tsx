import ReactEcharts from 'echarts-for-react';
import 'react-date-range/dist/styles.css'; // main style file
import 'react-date-range/dist/theme/default.css'; // theme css file
import { DateRangePicker } from 'react-date-range';
import AHLLBilling from "../../services/ahllbilling.service";
import { addDays } from "date-fns";
import ahllbillingService from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";
import { useEffect, useState } from "react";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import { dateNew } from "./ReUsableFunctions";
import Pagination from "./Pagination";
const moment = require("moment");


const OrderStatus = () => {

    const [ordersStatusCount, setOrdersStatusCount] = useState({ open: 0, closed: 0, cancelled: 0, pending: 0, cancellationProgress: 0 })
    const [orderTypeCount, setOrderTypeCount] = useState({ retail: 0, custom: 0, corporate: 0 })
    const [orderTypeCountTotalAmount, setOrderTypeCountTotalAmount] = useState({ retail: 0, custom: 0, corporate: 0 })
    const [ordersFilter, setOrdersFilter] = useState<any>({ filterData: [] });
    const [allOrders, setAllOrders] = useState<any>();
    const [status, setStus] = useState("");
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [totalOrdersAmount, setTotalOrdersAmount] = useState<any>();
    const [totalAmount, setTotalAmount] = useState(0);
    let paidOrdersAmount = 0;
    let retailOrdersAllAmountTotal = 0;
    let customOrdersAllAmountTotal = 0;
    let corporateOrdersAllAmountTotal = 0;

    const [date, setDate] = useState([
        {
            startDate: new Date(),
            endDate: addDays(new Date(), 0),
            key: "selection",
        },
    ]);

    const [fromDateFilter, setFromDateFilter] = useState(
        date?.[0]?.startDate.toLocaleDateString()
    );
    const [toDateFilter, setToDateFilter] = useState(
        addDays(date?.[0]?.endDate, 0).toLocaleDateString()
    );

    const loggedInUser: any = useAppSelector((state: any) => state.loggedInUserInfo);
    const epochDate = Math.floor(Date.now() / 1000);



    function enumerateDaysBetweenDates(startDate: any, endDate: any) {
        var dates = [];

        startDate = startDate.add(1, 'days');

        while (startDate.format('M/D/YYYY') !== endDate.format('M/D/YYYY')) {
            console.log(startDate.toDate());
            dates.push(startDate.toDate());
            startDate = startDate.add(1, 'days');
        }

        return dates;
    };

    const getData = async (fromDateFilter: any, toDateFilter: any) => {

        try {
            let fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
            let passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
            let toUnix = passingToDate + 86399;


            const orderStatus = await AHLLBilling.getOrderList(
                loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                fromUnix,
                toUnix
            );
            setOrdersFilter(orderStatus);
            console.log(orderStatus, "AllOrdersUsingDateFilter")

            // let fromDate = moment(fromDateFilter, "DD/MM/YYYY");
            // let toDate = moment(toDateFilter, "DD/MM/YYYY");
            // let datediff = toDate.diff(fromDate, "days");



            //=============Toatl Orders Paid Amount Starts=============//
            orderStatus?.data?.orders?.map((orders: any) => {

                if (orders?.payments?.length > 0) {
                    let objCash = orders?.payments?.reduce((accumulator: any, items: any) => {
                        return Number(accumulator) + Number(items?.paymentAmount / 100);
                    }, 0);
                    paidOrdersAmount = Number(paidOrdersAmount) + Number(objCash);
                    setTotalOrdersAmount(paidOrdersAmount);
                }
                //=============Toatl Orders Paid Amount Ends=============//

            });

            //==============This variables  Returns every Orders Data ===============//
            const retailOrderTypeCount = orderStatus?.data?.orders?.filter((retailsOrders: any) => retailsOrders.orderType === MedexOrderType.RETAIL);
            const customOrderTypeCount = orderStatus?.data?.orders?.filter((customOrders: any) => customOrders.orderType === MedexOrderType.CUSTOM);
            const corporateOrderTypeCount = orderStatus?.data?.orders?.filter((corporateOrders: any) => corporateOrders.orderType === MedexOrderType.CORPORATE_AGREEMENT);

            //This State Returns The Every Type Of Orders Count like ex: Retail:200 , custome : 199 , corporate : 23
            setOrderTypeCount({ ...orderTypeCount, retail: retailOrderTypeCount?.length, custom: customOrderTypeCount?.length, corporate: corporateOrderTypeCount?.length });


            //=============Toatl Retail Orders Paid Amount Starts=============//
            if (retailOrderTypeCount.length > 0) {
                retailOrderTypeCount?.map((orders: any) => {
                    if (orders?.payments?.length > 0) {
                        let orderAmount = orders?.payments?.reduce((accumulator: any, items: any) => {
                            return Number(accumulator) + Number(items?.paymentAmount / 100);
                        }, 0);

                        retailOrdersAllAmountTotal = Number(retailOrdersAllAmountTotal) + Number(orderAmount);
                        // setOrderTypeCountTotalAmount({ ...orderTypeCountTotalAmount, retail: retailOrdersAllAmountTotal })
                    }
                })
                console.log(retailOrdersAllAmountTotal, "retailOrdersAllAmountTotal")

            }
            //=============Toatl Retail Orders Paid Amount Ends=============//


            //=============Toatl Custom Orders Paid Amount Starts=============//
            if (customOrderTypeCount.length > 0) {
                customOrderTypeCount?.map((orders: any) => {
                    if (orders?.payments?.length > 0) {
                        let orderAmount = orders?.payments?.reduce((accumulator: any, items: any) => {
                            return Number(accumulator) + Number(items?.paymentAmount / 100);
                        }, 0);

                        customOrdersAllAmountTotal = Number(customOrdersAllAmountTotal) + Number(orderAmount);
                        // setOrderTypeCountTotalAmount({ ...orderTypeCountTotalAmount, custom: retailOrdersAllAmountTotal })
                    }
                })
                console.log(customOrdersAllAmountTotal, "customOrdersAllAmountTotal")

            }
            //=============Toatl Custom Orders Paid Amount Ends=============//


            //=============Toatl Corporate Orders Paid Amount Starts=============//
            if (corporateOrderTypeCount.length > 0) {

                corporateOrderTypeCount?.map((orders: any) => {
                    if (orders?.payments?.length > 0) {
                        let orderAmount = orders?.payments?.reduce((accumulator: any, items: any) => {
                            return Number(accumulator) + Number(items?.paymentAmount / 100);
                        }, 0);

                        corporateOrdersAllAmountTotal = Number(corporateOrdersAllAmountTotal) + Number(orderAmount);
                        // setOrderTypeCountTotalAmount({ ...orderTypeCountTotalAmount, corporate: corporateOrdersAllAmountTotal })
                    }
                })
                console.log(corporateOrdersAllAmountTotal, "corporateOrdersAllAmountTotal")

            }
            //=============Toatl Corporate  Orders Paid Amount Ends=============//
            setOrderTypeCountTotalAmount({ ...orderTypeCountTotalAmount, retail: retailOrdersAllAmountTotal, custom: customOrdersAllAmountTotal, corporate: corporateOrdersAllAmountTotal });

        } catch (error: any) {
            console.log(error.message);
        }

    };







    // console.log(orderTypeCountTotalAmount?.corporate, "orderTypeCountTotalAmount")




    const getOrderHandlers = async () => {

        const ordersData: any = await ahllbillingService.getOrdersByDateAndFacility(loggedInUser?.decodedTokenInfo?.facility?.facilityId, epochDate);
        setAllOrders(ordersData?.data?.orders);
        const objOpenOrdersCount = ordersData?.data?.orders?.filter((res: any) => res.status === MedexOrderStatus.OPEN)?.length;
        const objClosedOrdersCount = ordersData?.data?.orders?.filter((res: any) => res.status === MedexOrderStatus.CLOSED)?.length;
        const objCancelledOrdersCount = ordersData?.data?.orders?.filter((res: any) => res.status === MedexOrderStatus.CANCELLED)?.length;
        const objPendingOrdersCount = ordersData?.data?.orders?.filter((res: any) => res.status === MedexOrderStatus.PENDING)?.length;
        const objCancellationProgressOrdersCount = ordersData?.data?.orders?.filter((res: any) => res.status === MedexOrderStatus.CANCELLATION_IN_PROGRESS)?.length;
        setOrdersStatusCount({ ...ordersStatusCount, open: objOpenOrdersCount, closed: objClosedOrdersCount, cancelled: objCancelledOrdersCount, pending: objPendingOrdersCount, cancellationProgress: objCancellationProgressOrdersCount });
    }

    const lastWeekOrdersHandler = async (date = new Date()) => {
        console.log(epochDate, "epochdata")
        const preDate = new Date(date.getTime());
        preDate.setDate(date.getDate() - 1);
        let toDateUnix = moment(preDate, "DD/MM/YYYY").startOf('day').unix();
        console.log(toDateUnix, "toDateUnix");
        let fromDateUnix = moment(preDate, "DD/MM/YYYY").subtract(7, 'days').startOf('day').unix();

        //======= Last week Data Call ============//

        const orderStatus = await AHLLBilling.getOrderList(
            loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            fromDateUnix,
            toDateUnix
        );
        console.log(orderStatus?.data, "orderStatus");
        // orderStatus?.data?.orders?.filter((res: any) => )





    }

    const cardDataHandler = (event: any) => {

        if (event === MedexOrderStatus?.OPEN) {
            const openOrders: any = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.OPEN);
            setOrdersFilter({ ...ordersFilter, filterData: openOrders });
            setStus(MedexOrderStatus?.OPEN);
        }
        if (event === MedexOrderStatus?.CANCELLED) {
            const cancelledOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CANCELLED);
            setOrdersFilter({ ...ordersFilter, filterData: cancelledOrders });
            setStus(MedexOrderStatus?.CANCELLED);
        }
        if (event === MedexOrderStatus?.PENDING) {
            const pendingdOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.PENDING);
            setOrdersFilter({ ...ordersFilter, filterData: pendingdOrders })
            setStus(MedexOrderStatus?.PENDING);
        }
        if (event === MedexOrderStatus?.CANCELLATION_IN_PROGRESS) {
            const cancellationProgressdOrers = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS);
            setOrdersFilter({ ...ordersFilter, filterData: cancellationProgressdOrers });
            setStus(MedexOrderStatus?.CANCELLATION_IN_PROGRESS);
        }
        if (event === MedexOrderStatus?.CLOSED) {
            const closedOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CLOSED);
            closedOrders?.map((res: any) => {
                res?.payments?.map((res1: any) => {
                    if (res1?.paymentMethod === 'Cash') {
                        // totalAmount = totalAmount + res1?.paymentAmount / 100;
                        let amount = totalAmount + res1?.paymentAmount / 100;
                        setTotalAmount(amount);
                        console.log(amount, totalAmount, "amountsec")
                    }
                })
            })
            setOrdersFilter({ ...ordersFilter, filterData: closedOrders });
            setStus(MedexOrderStatus?.CLOSED);

        }
    }
    let objTotalCash = 0;
    ordersFilter?.filterData?.map((orderItems: any) => {
        if (orderItems?.payments?.length > 0) {
            let objCash = orderItems?.payments?.reduce(
                (accumulator: any, item: any) => {
                    return (Number(accumulator) + Number(item?.paymentAmount / 100));
                },
                0
            )
            objTotalCash = Number(objTotalCash) + Number(objCash);
            console.log(objTotalCash, objCash, "OrdersFilterData2");
        }

    });

    const options2 = {
        title: {
            text: 'Day Wise Orders'
        },

        tooltip: {},
        xAxis: {
            data: [`${MedexOrderType?.RETAIL}`, `${MedexOrderType?.RETAIL}`, `${MedexOrderType?.CORPORATE_AGREEMENT}`]
        },
        yAxis: {},
        series: [
            {
                name: 'Orders',
                type: 'bar',
                data: [5, 20, 36, 22, 43, 12, 34]
            }
        ]
    }

    const ordersStatusChart = {

        dataset: {
            source: [
                ['score', 'amount', 'product'],
                [89.3, 58212, 'Open Orders'],
                [57.1, 78254, 'Closed Orders'],
                [74.4, 41032, 'Cancelled Orders'],
                [50.1, 12755, 'Cancelletion_Progress Orders'],

            ]
        },
        grid: { containLabel: true },
        xAxis: { name: 'amount' },
        yAxis: { type: 'category' },
        visualMap: {
            orient: 'horizontal',
            left: 'center',
            min: 10,
            max: 100,
            // text: ['High Score', 'Low Score'],
            // Map the score column to color
            dimension: 0,
            inRange: {
                color: ['#65B581', '#FFCE34', '#FD665F']
            }
        },
        series: [
            {
                type: 'bar',
                encode: {
                    // Map the "amount" column to X axis.
                    x: 'amount',
                    // Map the "product" column to Y axis
                    y: 'product'
                }
            }
        ]
    };

    const totalOrdersType = {
        tooltip: {
            trigger: 'item'
        },
        legend: {
            top: '1%',
            left: 'center'
        },
        series: [
            {
                name: 'Access From',
                type: 'pie',
                top: '20',
                radius: ['40%', '80%'],
                avoidLabelOverlap: false,
                label: {
                    show: false,
                    position: 'center'
                },
                emphasis: {
                    label: {
                        show: true,
                        fontSize: '40',
                        fontWeight: 'bold'
                    }
                },
                labelLine: {
                    show: false
                },
                data: [
                    { value: `${orderTypeCount?.retail}`, name: `${MedexOrderType?.RETAIL}` },
                    { value: `${orderTypeCount?.corporate}`, name: `${MedexOrderType.CORPORATE_AGREEMENT}` },
                    { value: `${orderTypeCount?.custom}`, name: `${MedexOrderType?.CUSTOM}` },

                ]
            }
        ]

    };

    let ordersToatal = orderTypeCountTotalAmount?.retail + orderTypeCountTotalAmount?.custom + orderTypeCountTotalAmount?.corporate;
    console.log((orderTypeCountTotalAmount), "AllTotalDataaa");

    const amountByOrdersType = {
        title: {
            // text: 'Referer of a Website',
            left: 'top'
        },
        tooltip: {
            trigger: 'item'
        },
        legend: {
            top: 0,
            left: 'center'
        },
        series: [
            {
                name: 'Access From',
                type: 'pie',
                radius: '76%',
                top: '20',
                data: [
                    { value: orderTypeCountTotalAmount?.retail, name: `${MedexOrderType?.RETAIL}` },
                    { value: orderTypeCountTotalAmount?.corporate, name: `${MedexOrderType?.CORPORATE_AGREEMENT}` },
                    { value: orderTypeCountTotalAmount?.custom, name: `${MedexOrderType?.CUSTOM}` },
                ],
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ]
    };


    function handleSelect(ranges: any) {
        setDate([ranges?.selection]);
        let fromDate = ranges?.selection?.startDate.toLocaleDateString();
        let toDate = ranges?.selection?.endDate.toLocaleDateString();
        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
        console.log(fromDate, toDate, "rangesss");

    }
    useEffect(() => {
        getOrderHandlers();
        setOrdersFilter([]);
        getData(fromDateFilter, toDateFilter);
        lastWeekOrdersHandler();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId ? loggedInUser?.decodedTokenInfo?.facility?.facilityId : null, fromDateFilter, toDateFilter]);

    return (
        <div className="-mt-6 bg-gray-100 h-screen">

            <div className='flex mb-10 mt-6 py-5 w-96'>
                <h5 className="self-center text-gray-900 text-base text-gray-600 leading-tight font-medium mb-2 ml-2">Select Date :</h5>

                <input
                    type="text"
                    onClick={() => setDisplayDatePicker(!displayDatePicker)}
                    value={fromDateFilter + "  " + toDateFilter}
                    readOnly
                    className=" form-control self-center block ml-2 px-3 py-2 w-52 text-xs font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none"
                    placeholder="Select a date"
                />
            </div>

            {displayDatePicker && (
                <div className="flex justify-center ">
                    <DateRangePicker
                        ranges={date}
                        onChange={(e: any) => handleSelect(e)}
                        months={2}
                        direction="horizontal"
                    />
                </div>
            )}


            <div className='flex  justify-around mt-5 mb-4 pb-4' >
                <div className="flex justify-around">
                    <div className="block p-6 rounded-lg shadow-lg bg-white max-w-sm w-96 ">
                        <h5 className="text-gray-900 text-base leading-tight font-medium mb-2">Total Orders</h5>
                        <p className="text-gray-700 text-4xl mb-4 pt-2 font-bold">{`${ordersFilter?.data?.orders?.length} Orders`}</p>
                    </div>
                </div>
                <div className="block p-6 rounded-lg shadow-lg bg-white max-w-sm  w-96  ">
                    <h5 className="text-gray-900 text-base leading-tight font-medium mb-2">Total Price</h5>
                    <p className="text-gray-700 text-4xl mb-4 pt-2 font-bold">{`₹ ${totalOrdersAmount ? totalOrdersAmount : 0} `}</p>
                </div>
            </div>

            <div className='grid grid-cols-2'>
                <div >
                    <ReactEcharts option={totalOrdersType} />
                </div>
                <div  >
                    <ReactEcharts option={amountByOrdersType} />
                </div>
            </div>

            <div className=' bg-gray-100 pb-2'>
                <div >
                    <ReactEcharts option={ordersStatusChart} />
                </div>
                {/* <div  >
                    <ReactEcharts option={amountByOrdersType} />
                </div> */}
            </div>



            <div className="">
                <div className="pt-6 flex flex-row m-4 sm:w-full " >
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md cursor-pointer" onClick={() => cardDataHandler(MedexOrderStatus?.OPEN)}>
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-gray-500 -mb-2"></div>
                                <div className="px-4 py-3">
                                    <div className="font-medium text-4xl mb-2">
                                        {ordersStatusCount?.open}
                                    </div>
                                    <div className="font-sarif text-md pt-2 pb-4">Open Orders </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 cursor-pointer" onClick={() => cardDataHandler(MedexOrderStatus?.CLOSED)}>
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
                                    <div className="font-medium text-4xl mb-2">{ordersStatusCount?.closed}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Closed Orders</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 cursor-pointer" onClick={() => cardDataHandler(MedexOrderStatus?.PENDING)}>
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-green-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{ordersStatusCount?.pending}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Pending Orders</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md ml-4 mr-4 cursor-pointer" onClick={() => cardDataHandler(MedexOrderStatus?.CANCELLED)}>
                        <div>
                            <div className="flex flex-row">
                                <div className="w-6 bg-red-600 -mb-2"></div>
                                <div className="px-4 py-2">
                                    <div className="font-medium text-4xl mb-2">{ordersStatusCount?.cancelled}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Cancelled Orders</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="w-1/4 rounded-xl bg-white overflow-hidden shadow-md  cursor-pointer" onClick={() => cardDataHandler(MedexOrderStatus?.CANCELLATION_IN_PROGRESS)}>
                        <div>
                            <div className="flex flex-row">
                                <div className="background w-6 -mb-2">
                                    <style>
                                        {`.background {
                                    background-color:#ff2a26;
                                     } `}
                                    </style>
                                </div>
                                <div className="px-4 py-3">
                                    <div className="font-medium text-4xl mb-2">{ordersStatusCount?.cancellationProgress}</div>
                                    <div className="font-sans text-md pt-2 pb-4">Cancelation Progress </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="px-4 pt-6 sm:px-6 lg:px-8">
                <div className="sm:flex sm:items-center">
                    <div className="sm:flex-auto">
                        <h1 className="text-xl font-semibold text-gray-900">{status.toLocaleUpperCase()} ORDERS </h1>
                        <p className="mt-2 text-sm text-gray-700">
                            A list of all the Orders in This Facility account including their name, title, email and Order Status.
                        </p>
                    </div>
                    {/* <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
                        <button
                            type="button"
                            className="inline-flex items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
                        >
                            Add user
                        </button>
                    </div> */}
                </div>
                <div className="inline-block bg-white  min-w-full py-4 my-4 align-middle md:px-6 lg:px-8">
                    <div className="grid grid-rows-1">
                        <div className="flex justify-between">
                            <div className="flex justify-self-center">
                                <h1 className="text-xl font-bold self-center">Total Cash :</h1>
                                <p className="self-center px-2 text-sm">{
                                    objTotalCash
                                }</p>
                            </div>
                            <div>2</div>
                            <div>3</div>
                        </div>
                    </div>
                </div>
                <div className="mt-8 flex flex-col max-h-96">
                    <div className="-my-2 -mx-4 overflow-y-auto sm:-mx-6 lg:-mx-8">
                        <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                S.No
                                            </th>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                Order DisplayID
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Ph.No
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Email
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Patient Name
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Gander
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Status
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Created Date
                                            </th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                Order Type
                                            </th>
                                            {/* <th scope="col" className="relative py-3.5 pl-3 pr-4 sm:pr-6">
                                                <span className="sr-only">Edit</span>
                                            </th> */}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {ordersFilter?.filterData ? ordersFilter?.filterData?.map((order: any, idx: any) => (
                                            <tr key={order?.orderId}>
                                                <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                    {idx + 1}
                                                </td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.orderDisplayId}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.customerInfo?.phone}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.customerInfo?.email}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.customerInfo?.fullName}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.customerInfo?.gender}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.status}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{dateNew(order?.metaInfo?.createdAt)}</td>
                                                <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{order?.orderType}</td>
                                            </tr>
                                        )) : <p className="p-10">No Data Found</p>}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {/* <div className="py-3 pr-3">
                <Pagination postPerPage={postPerPage} totalPosts={allOrders?.length} currentPage={currentPage} disablePrevious={disablePrevious} />

            </div> */}
        </div >
    )
}
export default OrderStatus;