import axios from "axios";
import { useState, useEffect } from "react";
import conetnt from "../../services/content.service";


const Filter = ({ tableItemData, setTableItemData, setItemPrice, setQty, qty, serviceTypeData }: any) => {
    const [data, setData] = useState([]);
    const [filterData, setFilterData] = useState("");
    const [packageBooking, setPackageBooking] = useState(false);
    const [dataFetch, setDatFetch] = useState([]);
    const [dropDownData, setDropDownData] = useState();

    const OnServiceType = async (e: any) => {
        let val: any = e.target.value
        setDropDownData(val);
    };
    console.log("dropDownData", dropDownData);
    const searchItems = async (e: any) => {
        e.preventDefault();
        if (e.target.value.length > 0) {
            let contentData = {
                "serviceId": dropDownData,
                "locationId": dropDownData === "d14aa47c-50c0-49fe-977b-c2c3ba7e5bc6" ? "medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2" : "93dc406e-fe05-44a5-bbef-6e8af1fa7c57",
                "searchText": e.target.value
            }
            console.log("b", contentData)
            const searchResult = await conetnt.searchItemData(contentData)
            setData(searchResult.data.ahllItems);
            console.log(`search Data:${searchResult.data.ahllItems}`);
        }
        else {
            setData([]);
        }

    };

    async function serviceTypes() {
        const serviceTypeData = await conetnt.getServiceType()
        setDatFetch(serviceTypeData.data.serviceTypes);
        console.log("ItemResults==>", serviceTypeData.data.serviceTypes);
    };
    useEffect(() => {
        serviceTypes();
    }, []);
    const getData = (e: any) => {
        const val = e.target.value;
        if (val === "packagebooking") {
            setPackageBooking(true);
        }
    };

    function filterFun(e: any) {
        searchItems(e);
    }
    console.log(dataFetch, "Datafetch")
    const addFilteredItems = async (items: any) => {
        let compareId: any; let indx = 0;
        let itemStatus: boolean = false;
        tableItemData ? tableItemData.map((res: any, idx: any) => {
            compareId = res?.itemDetails?.itemDetailsId;
            console.log(`comparedId:${compareId} and itemsId:${items?.itemDetails?.itemDetailsId}`);
            if (res?.itemDetails?.itemDetailsId === items?.itemDetails?.itemDetailsId) {
                itemStatus = true;
                const delconfirm = confirm("Are you sure want to Add Another ...!");
                if (delconfirm) {
                    tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
                    console.log(`tableItemData length:${tableItemData.length}`);
                }
            }
        }) : null;

        if (!itemStatus) {
            let newItem = {
                itemId: items?.itemId,
                serviceType: {
                    serviceTypeId: items?.serviceType?.serviceTypeId,
                    serviceTypeName: items?.serviceType?.serviceTypeName,
                },
                itemDetails: {
                    itemDetailsId: items?.itemDetails?.itemDetailsId,
                    itemDetailsName: items?.itemDetails?.itemDetailsName,
                    itemDetailsSpecification: items?.itemDetails?.itemDetailsSpecification,
                },
                location: {
                    locationId: items?.location?.locationId,
                    locationName: items?.location?.locationName,
                },
                price: items?.price,
                quantity: 1,
                isPaymentRequired: "true",
                isRemoved: "false",
                others: "",
            };

            console.log(`new item:${newItem}`);

            tableItemData.push(newItem);
        }

        setItemPrice(
            tableItemData.reduce(function (accumulator: any, item: any) {
                return Number(accumulator) + Number(item.price * item.quantity);
            }, 0)
        );
        console.log(`tableItemData length final:${tableItemData.length}`);
        setTableItemData(tableItemData);
        return tableItemData;
    };

    return (
        <div>
            <form>
                <select id="serviceType"
                    onChange={(e) => OnServiceType(e)}
                    className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                >
                    <option value="-1">Select One</option>
                    {dataFetch.map((contest: any, idx: any) => {
                        return <option key={contest?.serviceTypeId} value={contest?.serviceTypeId}>{contest?.serviceType}</option>
                    })}

                </select>
                <input
                    type="text" onKeyUp={(e) => filterFun(e)}
                    placeholder="Search Here.."
                    className="form-control
        block
        w-full
        px-3
        py-3
        text-base
        font-normal
        text-gray-700
        bg-white bg-clip-padding
        border border-solid border-gray-300
        rounded
        transition
        ease-in-out
        my-5
        ml-2
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"

                />
            </form>

            <ul
                role="list"
                className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
                {data
                    ? data
                        .map((eachitems: any) => {
                            return (
                                <li
                                    key={eachitems.itemId}
                                    onClick={() => {
                                        addFilteredItems(eachitems);
                                    }}
                                    className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200"
                                >
                                    <div className="w-full flex items-center justify-between p-6 space-x-6">
                                        <div className="flex-1 truncate">
                                            <div className="flex items-center space-x-3">

                                                <h3 className="text-gray-900 text-sm font-medium truncate">
                                                    {eachitems?.itemDetails?.itemDetailsName}
                                                </h3>
                                                <p className="flex-shrink-0 inline-block px-2 py-0.5 text-green-800 text-xs font-medium bg-green-100 rounded-full">
                                                    {eachitems?.itemDetails?.itemDetailsSpecification}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            )
                        })

                    : null}
            </ul>
        </div>
    );
};

export default Filter;
