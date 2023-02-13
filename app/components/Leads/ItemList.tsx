
import { useState, useEffect, useCallback } from "react";

const ItemsList = ({
    tableItemData,
    setTableItemData
}: any) => {
    const [alertMessageStatus, setAlertMessageStatus] = useState(false);
    const [alertMessage, setAlertMessage] = useState("");

    console.log("leads lineitems", tableItemData)

  const deleteItems = async (itemId: any, e: any) => {
        e.preventDefault();

        if (tableItemData?.length > 1) {
            console.log("tabledata",tableItemData)
            let newTableItemData = tableItemData?.filter((value: any) => {
                if (value.itemId !== itemId
                ) {
                    return value;
                }
            });
            setTableItemData(newTableItemData);
        } else {
            setAlertMessageStatus(true);
            setAlertMessage("you cannot delete all items...!");
        }
    };
    return (
        <>
            <div className="flex flex-col border rounded-lg mt-2">
                <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 ">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-background">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-4 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            S.NO
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Name
                                        </th>

                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Code
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Type
                                        </th>


                                        {/* <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Price
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            ACTIONS
                                        </th> */}


                                    </tr>
                                </thead>
                                <tbody className="bg-onPrimary divide-y divide-gray-200">
                                    {console.log("tableItemData", tableItemData)}
                                    {tableItemData?.length > 0 ?
                                        tableItemData?.map((item: any, idx: any) => (
                                            <tr>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {idx + 1}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.itemName ? item?.itemName : item?.skuName }
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.itemCode ? item?.itemCode : item?.skuCode }
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.itemType ? item?.itemType: item?.skuType}
                                                </td>
                                                {/* <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {isNaN(item?.price)?0:item?.price}
                                                </td> */}
                                                {/* <td>
                                                    <button
                                                        onClick={(e) =>
                                                            deleteItems(item?.itemId, e)
                                                        }
                                                        style={{
                                                            pointerEvents: "initial",
                                                        }}
                                                    >
                                                        <a href="#">
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-6 w-6 fill-error"
                                                                viewBox="0 0 20 20"
                                                            >
                                                                <path
                                                                    fillRule="evenodd"
                                                                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                                                    clipRule="evenodd"
                                                                />
                                                            </svg>
                                                        </a>
                                                    </button>
                                                </td> */}

                                            </tr>))
                                        :

                                        <tr>
                                            <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                            >
                                                No Items Added
                                            </td>
                                        </tr>
                                    }



                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

        </>
    );
};
export default ItemsList;
