

const ItemsList = ({
    tableItemData
}: any) => {

    return (
        <>
            <div className="flex flex-col border p-4">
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
                                            SL. NO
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


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            Item Price
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            TAX AMOUNT
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                        >
                                            NET VALUE
                                        </th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody className="bg-onPrimary divide-y divide-gray-200">
                                    {tableItemData?.length > 0 ?
                                        tableItemData?.map((item: any, idx: any) => (
                                            <tr>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {idx + 1}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.skuName}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.skuCode}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.skuType}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    {item?.unitPrice}
                                                </td>
                                                <td className="px-2 py-3 text-left text-xs font-medium  tracking-wider"
                                                >
                                                    No Items Added
                                                </td>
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
