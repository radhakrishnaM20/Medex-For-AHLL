import axios from "axios";
import { Fragment, useEffect, useState } from "react";

const Filter = () => {

    const [itemResults, setItemResults] = useState("");
    const [data, setData] = useState([]);


    const searchItems = async () => {

        const searchResult: any = await axios.get(`https://8d9f-183-82-1-143.ngrok.io/Item/ahll/getItem`);

        setData(searchResult.data.ahllProduct);
        console.log("ItemResults ===>", searchResult.data.ahllProduct);
        console.log(data);

    }

    useEffect(() => {
        searchItems();
    }, [])
    return (
        <div>
            <form>
                <input type="text" placeholder="Search Here.." className="form-control
        block
        w-80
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
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none" onChange={(e) => setItemResults(e.target.value)} />
            </form>
            <ul role="list" className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" >
                {
                    data ?
                        data.filter((rs) => rs.itemDetails?.itemDetailsName?.toLowerCase().includes(itemResults.toLowerCase())).map((items: any) => (
                            <li key={items.itemId} className="col-span-1 bg-white rounded-lg shadow divide-y divide-gray-200">
                                <div className="w-full flex items-center justify-between p-6 space-x-6">
                                    <div className="flex-1 truncate">
                                        <div className="flex items-center space-x-3">
                                            <h2 className="text-gray-900 text-sm font-medium truncate">{items?.itemDetails?.itemDetailsId}</h2>
                                            <h3 className="text-gray-900 text-sm font-medium truncate">{items?.itemDetails?.itemDetailsName}</h3>
                                            <p className="flex-shrink-0 inline-block px-2 py-0.5 text-green-800 text-xs font-medium bg-green-100 rounded-full">
                                                {items?.itemDetails?.itemDetailsSpecification}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        )) : null}
            </ul>
        </div>
    )
}
export default Filter;