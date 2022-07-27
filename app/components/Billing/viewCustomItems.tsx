//@ts-nocheck
import { useEffect, useState } from "react";
import { MedexOrderType } from "../../models/MedexOrder";
import { Sku_Type } from "../../models/MedexSku";
import skuservice from "../../services/sku.service";


function ViewCustomItems({ }: any) {
    
    const [filteredSku, setFilteredSku] = useState([])
    const [sortSku, setSortSku] = useState([])
    const skuList = async () => {
        const skuData = await skuservice.getSkudata()

        console.log(skuData?.data, `skuData`)



        skuData?.data?.sku.filter((items: any) => {
            if (items.skuType === Sku_Type.ITEM)
                filteredSku.push(items)

        })
        setFilteredSku([...filteredSku])
        setSortSku([...filteredSku]);
    }
    console.log(filteredSku, `filtered Items`)
    useEffect(() => {
        skuList()
    }, [])


    const filterFunction = (e: any) => {
        if (e.target.value === "A") {
            const sortedData = filteredSku.sort(function (a: any, b: any) {
                return a.skuName.localeCompare(b.skuName);
            })
            setSortSku([...sortedData]);
        }
        if (e.target.value === "Z" || e.target.value === "") {
            const sortedData = filteredSku.sort(function (a: any, b: any) {
                return b.skuName.localeCompare(a.skuName);
            })
            setSortSku([...sortedData]);
        }

    }



    return (
        <div>


            <div className="w-52">
                <select onChange={(e) => filterFunction(e)}>
                    <option value="">-- Sort --</option>
                    <option value="A">A-Z</option>
                    <option value="Z">Z-A</option>

                </select>
                <table className="w-full divide-y  divide-gray-200">

                    <thead className="bg-gray-50">
                        <tr>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider flex"
                            >
                                Item Code
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                                Item Name
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                                Group
                            </th>
                            <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                            >
                                sub Group
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y  divide-gray-200">
                        {filteredSku ?
                            filteredSku.map((res: any, idx: any) => {
                                return (
                                    <tr key={idx}>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                            {res?.skuCode}
                                        </td>
                                        <td className="px-6 py-4 w-12 text-left text-sm text-gray-500">
                                            {res?.skuName}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                            {res?.skuGroup?.skuGroupName}
                                        </td>
                                        <td className="px-6 py-4 text-left whitespace-nowrap text-sm text-gray-500">
                                            {res?.skuSubGroup?.skuSubGroupName}
                                        </td>
                                    </tr>
                                )
                            })



                            : null}

                        
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ViewCustomItems;
