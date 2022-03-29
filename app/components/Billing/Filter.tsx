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
        //setServiceId(serviceTypeVal);
        //setServiceName(val);
    };
    console.log("dropDownData", dropDownData);
    const searchItems = async (e: any) => {
        e.preventDefault();
        let contentData = {
            "serviceId": dropDownData,
            "locationId": "93dc406e-fe05-44a5-bbef-6e8af1fa7c57",
            "searchText": e.target.value
        }
        console.log("b", contentData)
        const searchResult = await conetnt.searchItemData(contentData)
        setData(searchResult.data.ahllItems);
    };

    async function serviceTypes() {
        const serviceTypeData = await conetnt.getServiceType()
        setDatFetch(serviceTypeData.data.serviceTypes);
        console.log("ItemResults==>", serviceTypeData.data.serviceTypes);
    };
    useEffect(() => {
        serviceTypes();
    },[]);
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
        tableItemData? tableItemData.map((res: any, idx: any) => {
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
        }):null;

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
        // console.log(`updated:${JSON.stringify(tableItemData)}`);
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
                        return <option value={contest.serviceTypeId}>{contest.serviceType}</option>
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
                                                {/* <h2 className="text-gray-900 text-sm font-medium truncate">
                                                    {eachitems?.itemDetails?.itemDetailsId}
                                                </h2> */}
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


// import { Fragment, useEffect, useState } from "react";

// const Filter = () => {

//     const [itemResults, setItemResults] = useState("");
//     const [data, setData] = useState([]);
//     const [booking, setBooking] = useState('');
//     const [filterData, setFilterData] = useState([]);
//     let bookingArray: any = ["consultation", "tests", "package"];

//     const searchItems = async () => {

//         const searchResult: any = await axios.get(`https://8d9f-183-82-1-143.ngrok.io/Item/ahll/getItem`);
//         setData(searchResult.data.ahllProduct);
//         console.log("ItemResults ===>", searchResult.data.ahllProduct);

//     }

//     const obj:any = {};
//     const getData = (e: any) => {
//         const val = e.target.value;
//         data.map((res:any)=>{
//             let dataType = res.serviceType;
//             if(val === dataType.serviceTypeName){
//                 console.log(res,"testing Data ");
//                 setData(res);
//             }
//         })

//         // for (let i = 0; i <= data.length - 1; i++) {
//         //     let newData = data[i].serviceType;
//         //     if (val === newData.serviceTypeName) {
//         //         newAr.push(data[i]);
//         //     }
//         // }
//     }
//     console.log(data ,"main Data")
//     useEffect(() => {
//         searchItems();
//     }, [])
//     return (
//         <div>
//             <form>
//                 <select onChange={(e) => getData(e)}
//                     id="serviceType"
//                     className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
//                 >
//                     <option value="">Select One</option>
//                     <option value="consultation">consultation</option>
//                     <option value="testbooking">testbooking</option>
//                     <option value="packagebooking">packagebooking</option>
//                 </select>
//                 <input type="text" placeholder="Search Here.." className="form-control
//         block
//         w-80
//         px-3
//         py-3
//         text-base
//         font-normal
//         text-gray-700
//         bg-white bg-clip-padding
//         border border-solid border-gray-300
//         rounded
//         transition
//         ease-in-out
//         my-5
//         ml-2
//         focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none" onChange={(e) => setItemResults(e.target.value)} />
//             </form>
//             <ul role="list" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" >
//                 {
//                     data ?
//                         data.filter((rs) => rs.itemDetails?.itemDetailsName?.toLowerCase().includes(itemResults.toLowerCase())).map((items: any) => (
//                             <li key={items.itemId} className="col-span-1 bg-white rounded-lg shadow divide-y divide-gray-200">
//                                 <div className="w-full flex items-center justify-between p-6 space-x-6">
//                                     <div className="flex-1 truncate">
//                                         <div className="flex items-center space-x-3">
//                                             <h2 className="text-gray-900 text-sm font-medium truncate">{items?.itemDetails?.itemDetailsId}</h2>
//                                             <h3 className="text-gray-900 text-sm font-medium truncate">{items?.itemDetails?.itemDetailsName}</h3>
//                                             <p className="flex-shrink-0 inline-block px-2 py-0.5 text-green-800 text-xs font-medium bg-green-100 rounded-full">
//                                                 {items?.itemDetails?.itemDetailsSpecification}
//                                             </p>
//                                         </div>
//                                     </div>
//                                 </div>
//                             </li>
//                         )) : null}
//             </ul>
//         </div>
//     )
// }
// export default Filter;
