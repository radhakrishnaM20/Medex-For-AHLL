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
import ahllCashAcknowledgmentService from '../../services/cashAknowledgement.service';
import AlertMesseages from './AlertMesseages';
import { BehaviorSubject, Subject } from 'rxjs';

const moment = require("moment");

const OrderStatus = () => {

    const [orderTypeCount, setOrderTypeCount] = useState({ retail: 0, custom: 0, corporate: 0 })
    const [orderTypeCountTotalAmount, setOrderTypeCountTotalAmount] = useState({ retail: 0, custom: 0, corporate: 0 })
    const [orderStatusCount, setOrderStatusCount] = useState<any>({ newOrders: 0, openOrders: 0, closedOrders: 0, partially_cancelledOrders: 0, cancelledOrders: 0, pendingOrders: 0, cancellation_in_progressOrders: 0, custom_approval_in_progressOrders: 0, emi_approval_in_progressOrders: 0, rejectedOrders: 0 });
    const [ordersFilter, setOrdersFilter] = useState<any>({ filterData: [] });
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [totalOrdersAmount, setTotalOrdersAmount] = useState<any>();
    const [cashOrders, setCashOrders] = useState<any>([]);
    const [orderCashPerDay, setOrderCashPerDay] = useState({ perDayOrdersAmountInCash: 0 });
    const [message, setMessage] = useState("");
    const [availableCash, setAvailableCash] = useState();
    const [flag, setFlag] = useState(false);
    const [tableFalg, setTableFlag] = useState(false);
    const [getAcknowledgementsState, setgetAcknowledgementsState] = useState<any>([]);

    let OrderCash = 0;
    let orderCashObservable = new BehaviorSubject(0);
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
    console.log(loggedInUser, "loggedInUser")



    const getData = async (fromDateFilter: any, toDateFilter: any, date = new Date()) => {

        try {
            let fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
            let passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
            let toUnix = passingToDate + 86399;

            let toDayDate = new Date(date.getTime());
            toDayDate.setDate(date.getDate());
            let toDateUnix = moment(toDayDate, "DD/MM/YYYY").startOf('day').unix();

            const ordersByDate = await ahllbillingService.getOrdersByDateAndFacility(loggedInUser?.decodedTokenInfo?.facility?.facilityId, toDateUnix);

            let filteredCashOrders = ordersByDate?.data?.orders?.map((order: any) => {
                let pays = order?.payments?.filter((pay: any) => pay?.paymentGateway === 'Cash');
                return pays
            }).filter((pay: any) => pay !== undefined)

            filteredCashOrders = Array.prototype.concat.apply([], filteredCashOrders);

            if (filteredCashOrders?.length > 0) {
                OrderCash = filteredCashOrders?.reduce((accumulator: any, item: any) => {
                    return Number(accumulator) + Number(item?.paymentAmount / 100);
                }, 0);
                orderCashObservable.next(OrderCash);
            };


            const orderStatus = await AHLLBilling.getOrderList(
                loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                fromUnix,
                toUnix
            );
            setOrdersFilter(orderStatus);
            console.log(orderStatus?.data?.orders?.length, "OrdersStatus")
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

            const newOrdersCount = orderStatus?.data?.orders?.filter((newOrders: any) => newOrders?.status === MedexOrderStatus?.NEW);
            const openOrdersCount = orderStatus?.data?.orders?.filter((openOrders: any) => openOrders?.status === MedexOrderStatus?.OPEN);
            const closedOrdersCount = orderStatus?.data?.orders?.filter((closedOrders: any) => closedOrders?.status === MedexOrderStatus?.CLOSED);
            const partially_cancelledOrdersCount = orderStatus?.data?.orders?.filter((partiallyCancelledOrders: any) => partiallyCancelledOrders?.status === MedexOrderStatus?.PARTIALLY_CANCELLED);
            const cancelledOrdersCount = orderStatus?.data?.orders?.filter((cancelledOrders: any) => cancelledOrders?.status === MedexOrderStatus?.CANCELLED);
            const pendingdOrdersCount = orderStatus?.data?.orders?.filter((pendingOrders: any) => pendingOrders?.status === MedexOrderStatus?.PENDING);
            const cancellation_in_progressOrdersCount = orderStatus?.data?.orders?.filter((cancellation_in_progress: any) => cancellation_in_progress?.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS);
            const custom_approval_in_progressOrdersCount = orderStatus?.data?.orders?.filter((custom_approval_in_progress: any) => custom_approval_in_progress?.status === MedexOrderStatus?.CUSTOM_APPROVAL_IN_PROGRESS);
            const emi_approval_in_progressOrdersCount = orderStatus?.data?.orders?.filter((emi_approval_in_progress: any) => emi_approval_in_progress?.status === MedexOrderStatus?.EMI_APPROVAL_IN_PROGRESS);
            const rejectedOrdersCount = orderStatus?.data?.orders?.filter((rejectedOrders: any) => rejectedOrders?.status === MedexOrderStatus?.REJECTED);

            //This State Returns The Every Type Of Orders Count like ex: Retail:200 , custome : 199 , corporate : 23
            setOrderTypeCount({ ...orderTypeCount, retail: retailOrderTypeCount?.length, custom: customOrderTypeCount?.length, corporate: corporateOrderTypeCount?.length });
            //This State Returns The Every statusType  Of Orders Count like ex: Retail:200 , custome : 199 , corporate : 23
            setOrderStatusCount({ ...orderStatusCount, newOrders: newOrdersCount?.length, openOrders: openOrdersCount?.length, closedOrders: closedOrdersCount?.length, partially_cancelledOrders: partially_cancelledOrdersCount?.length, cancelledOrders: cancelledOrdersCount?.length, pendingOrders: pendingdOrdersCount?.length, cancellation_in_progressOrders: cancellation_in_progressOrdersCount?.length, custom_approval_in_progressOrders: custom_approval_in_progressOrdersCount?.length, emi_approval_in_progressOrders: emi_approval_in_progressOrdersCount?.length, rejectedOrders: rejectedOrdersCount?.length });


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
    console.log(orderCashPerDay, "orderscashhhh");


    const lastWeekOrdersHandler = async (date = new Date()) => {
        console.log(epochDate, "epochdata");
        let testDate = new Date();
        testDate.setDate(testDate.getTime());
        let toDateUnix11 = moment(testDate, "DD/MM/YYYY").startOf('day').unix();

        const preDate = new Date(date.getTime());
        preDate.setDate(date.getDate() - 1);
        let toDateUnix = moment(preDate, "DD/MM/YYYY").startOf('day').unix();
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

    // const cardDataHandler = (event: any) => {

    //     if (event === MedexOrderStatus?.OPEN) {
    //         const openOrders: any = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.OPEN);
    //         setOrdersFilter({ ...ordersFilter, filterData: openOrders });
    //         setStus(MedexOrderStatus?.OPEN);
    //     }
    //     if (event === MedexOrderStatus?.CANCELLED) {
    //         const cancelledOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CANCELLED);
    //         setOrdersFilter({ ...ordersFilter, filterData: cancelledOrders });
    //         setStus(MedexOrderStatus?.CANCELLED);
    //     }
    //     if (event === MedexOrderStatus?.PENDING) {
    //         const pendingdOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.PENDING);
    //         setOrdersFilter({ ...ordersFilter, filterData: pendingdOrders })
    //         setStus(MedexOrderStatus?.PENDING);
    //     }
    //     if (event === MedexOrderStatus?.CANCELLATION_IN_PROGRESS) {
    //         const cancellationProgressdOrers = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CANCELLATION_IN_PROGRESS);
    //         setOrdersFilter({ ...ordersFilter, filterData: cancellationProgressdOrers });
    //         setStus(MedexOrderStatus?.CANCELLATION_IN_PROGRESS);
    //     }
    //     if (event === MedexOrderStatus?.CLOSED) {
    //         const closedOrders = allOrders?.filter((orders: any) => orders?.status === MedexOrderStatus?.CLOSED);
    //         closedOrders?.map((res: any) => {
    //             res?.payments?.map((res1: any) => {
    //                 if (res1?.paymentMethod === 'Cash') {
    //                     // totalAmount = totalAmount + res1?.paymentAmount / 100;
    //                     let amount = totalAmount + res1?.paymentAmount / 100;
    //                     setTotalAmount(amount);
    //                     console.log(amount, totalAmount, "amountsec")
    //                 }
    //             })
    //         })
    //         setOrdersFilter({ ...ordersFilter, filterData: closedOrders });
    //         setStus(MedexOrderStatus?.CLOSED);

    //     }
    // }


    const ordersStatusChart = {

        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        xAxis: {
            data: [`${MedexOrderStatus?.NEW}`, `${MedexOrderStatus?.OPEN}`, `${MedexOrderStatus?.CLOSED}`, `${MedexOrderStatus?.CANCELLED}`, `${MedexOrderStatus?.PENDING}`]
        },
        yAxis: {},
        series: [
            {
                type: 'bar',
                data: [
                    {
                        value: orderStatusCount?.newOrders,
                        itemStyle: {
                            color: '#91cc75',
                            borderType: 'none',
                            opacity: 0.5,
                            barBorderRadius: 5,
                            borderWidth: 1,
                            borderColor: '#91cc75',
                            shadowColor: '#91cc75',
                            shadowBlur: 1
                        }
                    },

                    {
                        value: orderStatusCount?.openOrders,
                        itemStyle: {
                            color: '#3498db',
                            borderType: 'none',
                            opacity: 0.5,
                            barBorderRadius: 5,
                            borderWidth: 1,
                            borderColor: '#3498db',
                            shadowColor: '#3498db',
                            shadowBlur: 1
                        }
                    },
                    {
                        value: orderStatusCount?.closedOrders,
                        itemStyle: {
                            color: '#07bc0c',
                            borderType: 'none',
                            opacity: 0.5,
                            barBorderRadius: 5,
                            borderWidth: 1,
                            borderColor: '#07bc0c',
                            shadowColor: '#07bc0c',
                            shadowBlur: 1
                        }
                    },
                    {
                        value: orderStatusCount?.cancelledOrders,
                        itemStyle: {
                            color: '#e74c3c',
                            borderType: 'none',
                            opacity: 0.5,
                            barBorderRadius: 5,
                            borderWidth: 1,
                            borderColor: '#e74c3c',
                            shadowColor: '#e74c3c',
                            shadowBlur: 1
                        }
                    },

                    {
                        value: orderStatusCount?.pendingOrders,
                        itemStyle: {
                            color: '#f1c40f',
                            borderType: 'none',
                            opacity: 0.5,
                            barBorderRadius: 5,
                            borderWidth: 1,
                            borderColor: '#f1c40f',
                            shadowColor: '#f1c40f',
                            shadowBlur: 1
                        }
                    },
                ],

            }
        ]


    };
    const names: any = ["partially_cancelled ", "cancellation_in_progress", "custom_approval_in_progress", "emi_approval_in_progress"];

    const ordersStatusChart1 = {

        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            },
            formatter: (params: any) => {
                console.log(params, "params")
                return `${names[Number(params[0].axisValue) - 1]} <br/>
                    ${params[0].data}
                `;
            },
        },

        xAxis: {
            data: [`1`, `2`, '3', `4`]
        },
        yAxis: {},
        series: [
            {
                type: 'bar',
                data: [
                    orderStatusCount?.partially_cancelledOrders,
                    orderStatusCount?.cancellation_in_progressOrders,
                    orderStatusCount?.custom_approval_in_progressOrders,
                    orderStatusCount?.emi_approval_in_progressOrders,
                    {
                        itemStyle: {
                            color: '#91cc75',
                            shadowColor: '#91cc75',
                            borderType: 'none',
                            opacity: 0.5
                        }
                    },
                ],
                itemStyle: {
                    barBorderRadius: 5,
                    borderWidth: 1,
                    borderType: 'solid',
                    borderColor: '#73c0de',
                    shadowColor: '#5470c6',
                    shadowBlur: 1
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
                name: 'Orders Count',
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
                name: 'Orders Amount',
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


    const gettingTodayAknowledgementHandler = async () => {
        const responseData = await ahllCashAcknowledgmentService.getAcknowledgementsBydayTocurrent(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
        setTableFlag(true);
        setgetAcknowledgementsState(responseData?.data?.acknowledgeData);
    }

    const convertTimeStampToDate = (unix: any) => {
        return moment.unix(unix).format('lll');
    }

    const [open, setOpen] = useState(false);

    const acknowledgeHandler = async () => {

        let acknowledgeDateAndTime = moment().unix();
        if (Number(availableCash) === Number(orderCashPerDay?.perDayOrdersAmountInCash)) {

            const acknowledgementSchema = {
                "acknowledge": {
                    "clientId": loggedInUser?.clientId,
                    "facilityInfo": {
                        "facilityId": loggedInUser?.decodedTokenInfo?.facility?.facilityId,
                        "facilityName": loggedInUser?.decodedTokenInfo?.facility?.facilityName,
                        "facilityType": loggedInUser?.decodedTokenInfo?.facility?.facilityType,
                    },
                    "expectedCash": orderCashPerDay?.perDayOrdersAmountInCash,
                    "availableCash": Number(availableCash),
                    "totalCash": orderCashPerDay?.perDayOrdersAmountInCash,
                    "cashAcknowledgeTimeStamp": Number(acknowledgeDateAndTime),
                    "acknowledgeStatus": "acknowledged",
                    "acknowledgedBy": {
                        "resourceId": loggedInUser?.decodedTokenInfo?.sub,
                        "name": `${loggedInUser?.user_metadata?.fullName}`,
                        "email": `${loggedInUser?.user_metadata?.emailId}`
                    }
                }
            }
            await ahllCashAcknowledgmentService.createCashAknowledgeDetails(acknowledgementSchema).then(async (res: any) => {
                if (res?.data?.status === "Success") {
                    setFlag(false);
                    setMessage("Submited Success !");
                    setOpen(true);
                    gettingTodayAknowledgementHandler();
                }
            });
        } else {
            alert("False");
        }
    }


    useEffect(() => {
        setOrdersFilter([]);
        gettingTodayAknowledgementHandler();
        getData(fromDateFilter, toDateFilter);
        lastWeekOrdersHandler();
        orderCashObservable.subscribe((val: any) => {
            console.log(val, "vsalusf")
            setOrderCashPerDay({ ...orderCashPerDay, perDayOrdersAmountInCash: val });
        })

    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId ? loggedInUser?.decodedTokenInfo?.facility?.facilityId : null, fromDateFilter, toDateFilter, tableFalg]);

    return (
        <div className="-mt-6  bg-gray-100 h-screen">
            <div className='flex mb-10 mt-6  py-5 w-96'>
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
                <div className=" absolute z-10 shadow-lg flex ml-20 ">
                    <DateRangePicker
                        ranges={date}
                        onChange={(e: any) => handleSelect(e)}
                        months={2}
                        direction="horizontal"
                    />
                </div>
            )}
            <div className='flex  justify-around max-h-full  mt-5 mb-4 pb-4' >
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
            <div className='grid grid-cols-2 mt-10 p-0 h-2/5 '>
                <div >
                    <h1 className='text-center mb-8'>ORDERS BY COUNT </h1>

                    <ReactEcharts option={totalOrdersType} />
                </div>
                <div  >
                    <h1 className=' text-center mb-8'>ORDERS BY AMOUNT </h1>

                    <ReactEcharts option={amountByOrdersType} />
                </div>
            </div>
            <div className='grid grid-cols-2 bg-gray-100 p-0 h-2/5 '>
                <div >
                    <ReactEcharts option={ordersStatusChart} />
                </div>
                <div >
                    <ReactEcharts option={ordersStatusChart1} />
                </div>
            </div>
            <div className='py-2  grid grid-cols-3 gap-2 mx-1 '>
                <div className=' border shadow-md h-56 p-5 rounded text-center'>
                    <div>
                        <h1 className=' text-gray-600 text-base leading-tight font-medium mb-2'>Collected Cash</h1>
                        <p className='text-gray-700 text-4xl mb-4 pt-2 font-bold'>{`₹  ${orderCashPerDay?.perDayOrdersAmountInCash}`}</p>
                    </div>
                    <div>
                        <button
                            type="button"
                            onClick={() => setFlag(true)}
                            className={`${flag ? "pointer-events-none w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-200 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm" : " w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"}`}
                        >Acknowledge</button>
                    </div>
                </div>
                {flag && (<div className=' border h-56  p-5 shadow-md rounded '>
                    <div className='text-center pt-5'>
                        <h1 className=' text-gray-600 text-base leading-tight font-medium '>Please Enter Available Cash In Desk</h1>
                    </div>
                    <div className='flex  items-center justify-center pt-5'>
                        <input onChange={(e: any) => setAvailableCash(e.target.value)} type="text" className="form-control self-center block ml-2 px-3 py-2 w-52 text-xs font-normal text-gray-500 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out m-0 focus:text-gray-700 focus:bg-white focus:border-primary-600 focus:outline-none" />
                        <button
                            type="button"
                            onClick={acknowledgeHandler}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-500 text-base font-medium text-white hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                        >Submit </button>
                        <button
                            type="button"
                            onClick={() => setFlag(false)}
                            className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-400 sm:ml-3 sm:w-auto sm:text-sm"
                        >Cancle </button>
                    </div>
                    <div className='text-center mt-2'>
                        <small>Note: Ensure Desk Cash with Paid Orders  Cash</small>
                    </div>
                </div>
                )}
                {tableFalg && getAcknowledgementsState?.length > 0 ? (<div className='col-span-2 border h-56  shadow-md rounded'>
                    <div className="my-0">
                        <div className="flex flex-col">
                            <div className=" overflow-x-auto sm:-mx-6 lg:-mx-8">
                                <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
                                    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                        <table className="min-w-full divide-y divide-gray-300">
                                            <thead className="bg-gray-50">
                                                <tr>
                                                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                                                        Name
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        Total
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        Time
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        Email
                                                    </th>
                                                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                                                        AvailableCash
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200 bg-white">
                                                {getAcknowledgementsState?.map((content: any, idx: any) => (
                                                    <tr key={content.acknowledgedBy?.name}>
                                                        <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                                                            {content.acknowledgedBy?.name}
                                                        </td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{content?.totalCash}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{convertTimeStampToDate(content?.cashAcknowledgeTimeStamp)}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{content?.acknowledgedBy?.email}</td>
                                                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">{content?.availableCash}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>) : ""}
                <AlertMesseages message={message} open={open} setOpen={setOpen} />
            </div>
        </div >
    )
}
export default OrderStatus;

{/* <div className='col-span-2 border h-56 p-5 shadow-md rounded'>2</div> */ }
