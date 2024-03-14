import React from "react";


const OrderListItems = ({ orderListItemsArr }: any) => {
    const handleDragStart = (e: any, id: any, itemName: any) => {
        e.dataTransfer.setData('itemId', id);
        e.dataTransfer.setData('itemName', itemName);
    };

    return (
        <>
            <legend className="py-4 pb-4 text-center text-base font-lg text-gray-900 text-mt-50 text-base font-bold leading-6">Order List</legend>
            <section aria-labelledby="recent-hires-title">
                <div className="rounded-lg bg-white overflow-scroll border">
                    <div className="p-10">
                        <div className="flow-root">
                            <ul role="list" className="-my-8 divide-y divide-gray-200">
                                <div className="mt-4 divide-y divide-gray-200 border-b border-t border-gray-200">
                                    {orderListItemsArr.map((item: any) => (
                                        <div
                                            key={item.id}
                                            draggable
                                            onDragStart={(e) => handleDragStart(e, item.id, item?.content)}
                                            className="bg-white p-2 mb-2 rounded cursor-pointer"
                                        >
                                            <div className="text-sm font-base">{item.content}</div>
                                        </div>
                                    ))}
                                </div>
                            </ul>
                        </div>
                    </div>
                </div>
            </section>


            {/* <div className="bg-gray-200 p-4 rounded">
                {orderListItemsArr.map((item: any) => (
                    <div
                        key={item.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, item.id, item?.content)}
                        className="bg-white p-2 mb-2 rounded cursor-pointer"
                    >
                        {item.content}
                    </div>
                ))}
            </div> */}
        </>
    )
}

export default OrderListItems;