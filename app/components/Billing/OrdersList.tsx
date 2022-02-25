import axios from "axios";
// import { env } from "process";
import Router from "next/router";
import { Fragment, useEffect, useState } from "react";

const OrdersList = () => {
    const [gettingData, setGettingData] = useState<any>([]);
    const sNo = 1;
    const getData = async () => {
        try {
            const GettingAxios = await axios
                .get("https://payments.play.medeintegra.dev/orders/ahll/getOrder")
                .then((response) => {
                    const responseData = JSON.parse(JSON.stringify(response.data));
                    console.log(responseData);
                    console.log(responseData.ahllOrder);
                    // const ahllOrdersData = responseData.data.ahllOrder;
                    setGettingData(responseData.ahllOrder);
                });
        } catch (error: any) {
            console.log(error.message);
        }
    };
    useEffect(() => {
        getData();
    }, [setGettingData]);

    return (
        <>
            {/* <ul>
           {gettingData.map((contest,idx)=>{
               return(
                   <div>
               {contest?.visitId}
               </div>
               )
           })}
        </ul> */}
            <div className="flex flex-col min-w-full mt-4">
                <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
                    <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
                        <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            S.No
                                        </th>

                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            OrderId
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            OrderDate
                                        </th>


                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            OrderPrice
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            DiscountAmount
                                        </th>
                                        <th
                                            scope="col"
                                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                        >
                                            Status
                                        </th>


                                        <th scope="col" className="relative px-6 py-3">
                                            <span className="sr-only">Edit</span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {
                                        gettingData ? gettingData.map((contest: any, idx: any) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{idx + 1}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderId}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderDate}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.orderPrice}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{contest?.discountAmount}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{contest?.status}</td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <a href="#" className="text-indigo-600 hover:text-indigo-900">
                                                        Edit
                                                    </a>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                    <a href="#" className="text-indigo-600 hover:text-indigo-900">
                                                        View
                                                    </a>
                                                </td>
                                            </tr>

                                        )

                                        ) : null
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
/* This example requires Tailwind CSS v2.0+ */
// const people = [
//     { name: 'Jane Cooper', title: 'Regional Paradigm Technician', role: 'Admin', email: 'jane.cooper@example.com' },

//   ]

//   export default function Example() {
//     return (
//       <div className="flex flex-col">
//         <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
//           <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
//             <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
//               <table className="min-w-full divide-y divide-gray-200">
//                 <thead className="bg-gray-50">
//                   <tr>
//                     <th
//                       scope="col"
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                     >
//                       Name
//                     </th>
//                     <th
//                       scope="col"
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                     >
//                       Title
//                     </th>
//                     <th
//                       scope="col"
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                     >
//                       Email
//                     </th>
//                     <th
//                       scope="col"
//                       className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                     >
//                       Role
//                     </th>
//                     <th scope="col" className="relative px-6 py-3">
//                       <span className="sr-only">Edit</span>
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody className="bg-white divide-y divide-gray-200">
//                   {people.map((person) => (
//                     <tr key={person.email}>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{person.name}</td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{person.title}</td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{person.email}</td>
//                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{person.role}</td>
//                       <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                         <a href="#" className="text-indigo-600 hover:text-indigo-900">
//                           Edit
//                         </a>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </div>
//       </div>
//     )
//   }

export default OrdersList;
