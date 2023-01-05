import * as React from 'react';
import { useEffect, useState } from "react";
import fulfillmentService from "../../services/fulfillment.service";
import { useAppSelector } from "../../redux/hooks";
import moment from "moment";
import { MedexFulfillmentStatus } from "../../models/MedexOrder";
import { DateRangePicker } from "react-date-range";
import { addDays } from "date-fns";
import ReactEcharts from "echarts-for-react";
import "react-date-range/dist/styles.css"; // main style file
import "react-date-range/dist/theme/default.css"; // theme css file
import { ahllServiceTypes } from "../../models/MedexOrder";


const FulfillmentsCharts = () => {

    const [allFulfillmentData, setAllFulfillmentData] = useState<any>({
        totalOrders: 0,
        createdStateOrders: 0,
        fulfilledStateOrders: 0,
        cancelledStateOrders: 0,
        inProgressStateOrders: 0
    });
    const [ordersByserviceType, setOrdersByServiceType] = useState<any>({
        AHLL_LAB_TEST_SAMPLE_COLLECTION: 0,
        AHLL_OP_GP_CONSULTATION: 0,
        AHLL_MER_CONSULTATION: 0,
        AHLL_RADIOLOGY_CONSULTATION: 0,
        AHLL_CARDIOLOGY_CONSULTATION: 0,
        AHLL_OP_DENTAL_CONSULTATION: 0,
        AHLL_OP_SUGAR_CONSULTATION: 0
    });

    const [date, setDate] = useState([
        {
            startDate: new Date(),
            endDate: addDays(new Date(), 0),
            key: "selection",
        },
    ]);
    const [displayDatePicker, setDisplayDatePicker] = useState(false);
    const [fromDateFilter, setFromDateFilter] = useState(
        date?.[0]?.startDate.toLocaleDateString()
    );
    const [toDateFilter, setToDateFilter] = useState(
        addDays(date?.[0]?.endDate, 0).toLocaleDateString()
    );

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    console.log(loggedInUser, `loggedInUserloggedInUser`);
    //==============All Fulfillments Orders=============//

    async function handleSelect(ranges: any) {
        console.log(ranges, "rangesDatae");
        setDate([ranges?.selection]);
        let fromDate = ranges?.selection?.startDate.toLocaleDateString();
        let toDate = ranges?.selection?.endDate.toLocaleDateString();
        setFromDateFilter(fromDate);
        setToDateFilter(toDate);
        setDisplayDatePicker(false);
    }
    const getAllFulfillmentsHandler = async () => {
        const params = {
            facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
            'from': moment(fromDateFilter, "DD/MM/YYYY").unix(),
            "to": moment(toDateFilter, "MM/DD/YYYY").unix(),
        }

        const response = await fulfillmentService.getFulfillments(params);

        // Total  Orders
        const createdOrders = response?.data?.fulfillments?.filter((order: any) => order?.status === MedexFulfillmentStatus?.CREATED);
        const fulFilledOrders = response?.data?.fulfillments?.filter((order: any) => order?.status === MedexFulfillmentStatus?.FULFILLED);
        const cancelledOrders = response?.data?.fulfillments?.filter((order: any) => order?.status === MedexFulfillmentStatus?.CANCELLED);
        const inProgressOrders = response?.data?.fulfillments?.filter((order: any) => order?.status === MedexFulfillmentStatus?.INPROGRESS);

        setAllFulfillmentData({ ...allFulfillmentData, totalOrders: response?.data?.fulfillments?.length, createdStateOrders: createdOrders?.length, fulfilledStateOrders: fulFilledOrders?.length, cancelledStateOrders: cancelledOrders?.length, inProgressStateOrders: inProgressOrders?.length })

        // Ahll Service Type 
        const labTestSampleData = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo?.serviceType === ahllServiceTypes?.AHLL_LAB_TEST_SAMPLE_COLLECTION);
        const op_gp_consult_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_OP_GP_CONSULTATION);
        const mer_consult_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_MER_CONSULTATION);
        const radiology_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_RADIOLOGY_CONSULTATION);
        const cardiology_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_CARDIOLOGY_CONSULTATION);
        const op_dental_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_OP_DENTAL_CONSULTATION);
        const op_sugar_orders = response?.data?.fulfillments?.filter((labTestOrders: any) => labTestOrders?.itemInfo.serviceType === ahllServiceTypes?.AHLL_OP_SUGAR_CONSULTATION);
        console.log(op_gp_consult_orders?.length, "ordersByserviceTypeordersByserviceTypeordersByserviceType")

        setOrdersByServiceType(
            {
                ...ordersByserviceType,
                AHLL_LAB_TEST_SAMPLE_COLLECTION: labTestSampleData?.length,
                AHLL_OP_GP_CONSULTATION: op_gp_consult_orders?.length,
                AHLL_MER_CONSULTATION: mer_consult_orders?.length,
                AHLL_RADIOLOGY_CONSULTATION: radiology_orders?.length,
                AHLL_CARDIOLOGY_CONSULTATION: cardiology_orders?.length,
                AHLL_OP_DENTAL_CONSULTATION: op_dental_orders?.length,
                AHLL_OP_SUGAR_CONSULTATION: op_sugar_orders.length
            })
    }
    // console.log(allFulfillmentData, "allFulfillmentDataallFulfillmentData")

    //===============Echarts Data Starts============//

    const fulFillmentsChart = {
        title: {
            left: "top",
        },
        tooltip: {
            trigger: "item",
        },
        legend: {
            top: 100,
            right: "right",
        },
        series: [
            {
                name: "Orders Amount",
                type: "pie",
                radius: "76%",
                top: "20",
                right: "150",
                data: [
                    { value: allFulfillmentData?.totalOrders, name: `Total  : ${allFulfillmentData?.totalOrders}` },
                    { value: allFulfillmentData?.fulfilledStateOrders, name: `fulfilled  : ${allFulfillmentData?.fulfilledStateOrders}` },
                    { value: allFulfillmentData?.createdStateOrders, name: `Created  : ${allFulfillmentData?.createdStateOrders}` },
                    { value: allFulfillmentData?.cancelledStateOrders, name: `Cancelled Orders : ${allFulfillmentData?.cancelledStateOrders}` },
                    { value: allFulfillmentData?.inProgressStateOrders, name: `In Progress : ${allFulfillmentData?.inProgressStateOrders}` }
                ],
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: "rgba(0, 0, 0, 0.5)",
                    },
                },
            },
        ],
    };

    const fulfillmentServiceType = {
        title: {
            left: "top",
        },
        tooltip: {
            trigger: "item",
        },
        legend: {
            top: 100,
            right: "right",
        },
        series: [
            {
                name: "Orders Amount",
                type: "pie",
                radius: "76%",
                top: "20",
                right: "150",
                data: [
                    { value: ordersByserviceType?.AHLL_LAB_TEST_SAMPLE_COLLECTION, name: `LAB  : ${ordersByserviceType?.AHLL_LAB_TEST_SAMPLE_COLLECTION}` },
                    { value: ordersByserviceType?.AHLL_OP_GP_CONSULTATION, name: `OP_GP  : ${ordersByserviceType?.AHLL_OP_GP_CONSULTATION}` },
                    { value: ordersByserviceType?.AHLL_MER_CONSULTATION, name: `MER  : ${ordersByserviceType?.AHLL_MER_CONSULTATION}` },
                    { value: ordersByserviceType?.AHLL_RADIOLOGY_CONSULTATION, name: `RADIOLOGY : ${ordersByserviceType?.AHLL_RADIOLOGY_CONSULTATION}` },
                ],
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: "rgba(0, 0, 0, 0.5)",
                    },
                },
            },
        ],
    };
    const fulfillmentServiceType1 = {
        title: {
            left: "top",
        },
        tooltip: {
            trigger: "item",
        },
        legend: {
            top: 100,
            right: "right",
        },
        series: [
            {
                name: "Orders Amount",
                type: "pie",
                radius: "76%",
                top: "20",
                right: "150",
                data: [
                    { value: ordersByserviceType?.AHLL_CARDIOLOGY_CONSULTATION, name: `CARDIOLOGY  : ${ordersByserviceType?.AHLL_CARDIOLOGY_CONSULTATION}` },
                    { value: ordersByserviceType?.AHLL_OP_DENTAL_CONSULTATION, name: `OP_DENTAL  : ${ordersByserviceType?.AHLL_OP_DENTAL_CONSULTATION}` },
                    { value: ordersByserviceType?.AHLL_OP_SUGAR_CONSULTATION, name: `OP_SUGAR  : ${ordersByserviceType?.AHLL_OP_SUGAR_CONSULTATION}` },
                ],
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: "rgba(0, 0, 0, 0.5)",
                    },
                },
            },
        ],
    };
    //===============Echarts Data Ends============//

    useEffect(() => {
        getAllFulfillmentsHandler();
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId
        ? loggedInUser?.decodedTokenInfo?.facility?.facilityId
        : null,
        fromDateFilter,
        toDateFilter])


    return (
        <>
            <div className='max-h-[48rem] overflow-y-auto'>
                <div className="bg-[#d5dfd5] w-full ">
                    <div className="flex mb-10 mt-6  py-5 w-96 ">
                        <h5 className="self-center text-gray-900 text-base text-gray-600 leading-tight font-medium mb-2 ml-3">
                            Select Date :
                        </h5>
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
                        <div className="-mt-14 absolute z-10 shadow-lg flex ml-28">
                            <DateRangePicker
                                ranges={date}
                                onChange={(e: any) => handleSelect(e)}
                                months={2}
                                direction="horizontal"
                            />
                        </div>
                    )}
                </div>

                <div className="">
                    <h1 className="text-center mb-0 text-2xl font-bold">Today Orders </h1>
                    <div className='grid grid-cols-2  mt-10 p-0 h-2/5 mx-2 '>
                        <div className=''>
                            <ReactEcharts option={fulFillmentsChart} />
                        </div>
                        <div className=''>
                            <ReactEcharts option={fulFillmentsChart} />
                        </div>
                    </div>
                </div>

                <div className=" my-10">
                    <h1 className='text-center mb-0  text-2xl font-bold'>Orders By Service Type</h1>
                    <div className='grid grid-cols-2  mt-10 p-0 h-2/5 mx-2'>
                        <div className=''>
                            <ReactEcharts option={fulfillmentServiceType} />
                        </div>
                        <div className=''>
                            <ReactEcharts option={fulfillmentServiceType1} />
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
export default FulfillmentsCharts;