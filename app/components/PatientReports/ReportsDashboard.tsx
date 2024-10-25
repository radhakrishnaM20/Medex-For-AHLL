import { Select } from "antd";
import React, { useState } from "react";
import { Controller } from "react-hook-form";
import OrderListItems from "./OrderListItems";
import DroppableBox from "./Dropable";
import { Combobox } from "@headlessui/react";

function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}


const orderListItemsArr = [
    { id: "reportId1", content: 'OrderItem1' },
    { id: "reportId2", content: 'OrderItem2' },
    { id: "reportId3", content: 'OrderItem3' },
    { id: "reportId4", content: 'OrderItem4' },
    { id: "reportId5", content: 'OrderItem5' },
    { id: "reportId6", content: 'OrderItem6' },
    { id: "reportId7", content: 'OrderItem7' },
    { id: "reportId8", content: 'OrderItem8' }
];

const favouriteListArr = [
    {
        name: "FavListOne",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListTwo",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListThree",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListFour",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListFive",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListSix",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    },
    {
        name: "FavListSeven",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    }, {
        name: "FavListEight",
        orderListItems: [
            { id: "reportId1", content: 'FavListItem1' },
            { id: "reportId2", content: 'FavListItem2' },
            { id: "reportId3", content: 'FavListItem3' },
            { id: "reportId4", content: 'FavListItem4' },
            { id: "reportId5", content: 'FavListItem5' },
            { id: "reportId6", content: 'FavListItem6' },
            { id: "reportId7", content: 'FavListItem7' },
            { id: "reportId8", content: 'FavListItem8' }
        ]
    }
];


const ReportsDashboard = () => {

    const [selectedItemList, setSelectedItemList] = useState<any>([]);
    const [selectedFavList, setSelectedFavList] = useState();

    const handleDrop = (itemContent: any) => {
        setSelectedItemList([...selectedItemList, itemContent]);
    };

    const onSelectFavList = (item: any) => {
        setSelectedFavList(item);
        const selectedList = favouriteListArr.find((list) => list.name === item);
        let ItemName: any;
        ItemName = selectedList?.orderListItems?.flatMap((listitems: any) => (listitems.content))
        setSelectedItemList([...selectedItemList, ...ItemName])
    };


    const getFavListOnSelection = async (e: any) => {
    };

    const removeTemplateFromTestMap = async (item: any, idx: number) => {
        // console.log(item, selectedItemList?.id, "selectedItemList")
        selectedItemList?.splice(
            selectedItemList?.findIndex(
                (r: any) => r === item
            ),
            1
        );
    };


    return (
        <>
            <div className="-mt-6 h-screen">
                <div className="col-span-8 sm:col-span-8 lg:col-span-8">
                    <div className="text-left" style={{ minHeight: "350px" }}>
                        <h1 className="py-4 pb-4 pt-3 text-xl bg-[#fbbf24] mt-5 text-center font-sm text-mt-50">
                            Transactional Report
                        </h1>
                        <div className="flex">
                            <div className="flex items-center pl-2">
                                <div className="display: inline-block">
                                    <OrderListItems orderListItemsArr={orderListItemsArr} />
                                </div>
                            </div>
                            <div className="flex items-center mb-6 mt-5">
                                <div className="w-full pl-8">
                                    <DroppableBox onDrop={handleDrop}>
                                        {selectedItemList.map((item: any, index: any) => (
                                            <div key={index} className="flex bg-white p-2 mb-2 rounded">
                                                {item} <div
                                                    className="flex relative before:z-10 before:absolute before:left-6 before:-top-3 before:w-max before:max-w-xs before:-translate-x-10 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-6 after:-top-3 after:h-0 after:w-0 after:-translate-x-4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                    data-tip="Delete Item"
                                                    onClick={() => removeTemplateFromTestMap(item, index)}
                                                >
                                                    <a
                                                        href="#"
                                                        className="text-primary-600 hover:text-primary-900 transition duration-10 ease-in-out"
                                                        title="Delete"
                                                    >
                                                        <svg
                                                            xmlns="http://www.w3.org/2000/svg"
                                                            fill="none"
                                                            viewBox="0 0 24 24"
                                                            strokeWidth="1.5"
                                                            stroke="#ff0000"
                                                            className="w-5 h-5"
                                                        >
                                                            <path
                                                                strokeLinecap="round"
                                                                strokeLinejoin="round"
                                                                d="M6 18L18 6M6 6l12 12"
                                                            />
                                                        </svg>
                                                    </a>
                                                </div>
                                            </div>
                                        ))}
                                    </DroppableBox>
                                </div>
                            </div>
                            <div>
                                <legend className="py-4 pb-4 text-center text-base font-lg text-gray-900 text-mt-50 text-base font-bold leading-6">Fav List</legend>
                                <div className="relative w-80 ml-20  rounded-md h-10 border border-gray-300 px-3 py-2 shadow-sm focus-within:border-indigo-600 focus-within:ring-1 focus-within:ring-indigo-600">
                                    <Combobox
                                        onChange={(item: any) => {
                                            onSelectFavList(item);
                                        }}
                                        name="list"
                                        value={selectedFavList}
                                    >
                                        <Combobox.Input
                                            id="list"
                                            type="text"
                                            placeholder="Select your favs..."
                                            onChange={(e: any) => {
                                                getFavListOnSelection(e);
                                            }}
                                            className="block w-full h-6 -mt-1 border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"
                                        />
                                        <Combobox.Options className="overflow-y-auto h-80">
                                            {favouriteListArr?.map((item: any, idx: any) => (
                                                <Combobox.Option
                                                    key={idx}
                                                    value={item?.name}
                                                    className={({ active }) =>
                                                        classNames(
                                                            "relative hover:bg-indigo-600 hover:text-white text-gray-900 cursor-default select-none py-2 pl-3 pr-9 bg-gray-50 rounded-md z-50",
                                                            active
                                                                ? "hover:bg-indigo-600 hover:text-white text-gray-900 bg-gray-50"
                                                                : "text-gray-900 bg-gray-50"
                                                        )
                                                    }
                                                >
                                                    {({ active, selected }) => (
                                                        <>
                                                            <li>
                                                                <div className="flex overflow-x-auto">
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div className="text-sm pl-6 pt-2">
                                                                            <span className="text-sm">
                                                                                {item?.name}
                                                                            </span>
                                                                        </div>
                                                                    </span>
                                                                </div>
                                                            </li>
                                                            {selected && (
                                                                <span
                                                                    className={classNames(
                                                                        "absolute inset-y-0 right-0 flex items-center pr-4",
                                                                        active
                                                                            ? "text-white"
                                                                            : "text-indigo-600"
                                                                    )}
                                                                ></span>
                                                            )}
                                                        </>
                                                    )}
                                                </Combobox.Option>
                                            ))}
                                        </Combobox.Options>
                                    </Combobox>
                                </div>
                            </div>
                        </div>
                        <div className="flex">
                            <div className=" mt-5 ml-10 sm:mt-6 mr-5">
                                <button
                                    type="button"
                                    className=
                                    " mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Create Report
                                </button>
                            </div>
                            <div className=" mt-5 ml-5 sm:mt-6 mr-5">
                                <button
                                    type="button"
                                    className=
                                    " mr-4 items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    Create Favourite
                                </button>
                            </div>
                        </div>
                        <div className="-my-2 sm:-mx-6 lg:-mx-8 pb-12">
                            <div className="py-2 align-middle sm:px-6 lg:px-8">
                                <div className="overflow-x-auto h[42rem] border-b border-gray-200 sm:rounded-lg shadow-lg">
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div >
        </>
    );
}

export default ReportsDashboard