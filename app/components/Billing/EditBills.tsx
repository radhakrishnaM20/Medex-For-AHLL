
import type { NextPage } from "next";
import BillingDetails from "../../components/Billing/billingDetails";
import styles from "../../styles/Home.module.css";
import BillTotal from "../../components/Billing/BillTotal";
import ItemsList from "../../components/Billing/ItemsList";
import Billinfo from "../../components/Billing/Billinfo";
// import OrdersList from '../../components/Billing/ordersList';

const EditBills: NextPage = () => {
  return (
    <div className={styles.container}>
      <div>
        <Billinfo />
      </div>
      <div>
        <BillingDetails />
      </div>
      <div className="mb-4">
        <ItemsList />
      </div>
      <div className="mb-4">
        <BillTotal />
      </div>
    </div>
  );
};

export default EditBills;

export async function orderByOrderId() {
  const res = await fetch(
    "https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=bbed0b2e-aa7b-4d7e-a612-1ee92121fadc"
  );
  const data = await res.json();
}


// import React from "react";
// import style from "./Billing.module.css";
// import { Router, useRouter } from "next/router";
// import Link from "next/link";
// import axios from "axios";
// import { useState, useEffect } from "react";

// function EditBills() {
//   const router = useRouter();
//   const [orderPrice, setOrderPrice] = useState("");
//   const [discount, setDiscount] = useState("");
//   const [staus, setStatus] = useState("");
//   const { orderId } = router.query;
//   console.log(orderId, "order id details");

//   const [gettingData, setGettingData] = useState<any>([]);

//   const getData = async () => {
//     try {
//       const GettingAxios = await axios
//         .get(
//           `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
//         )
//         .then((response) => {
//           const responseData = JSON.parse(JSON.stringify(response.data));
//           console.log(responseData?.ahllOrder, "response data");

//           //   console.log(responseData.ahllOrder);
//           // const ahllOrdersData = responseData.data.ahllOrder;
//           setGettingData(responseData.ahllOrder);
//         });
//     } catch (error: any) {
//       console.log(error.message);
//     }
//   };
//   useEffect(() => {
//     if (orderId) {
//       getData();
      
//     }
//   }, [orderId]);

// //   function onSubmit(data) {
// //     updateOrder(orderId, data);
    
// // }

// // function updateOrder(id, data){
// //   return userService.updateOrder
// // }

//   return (
//     <>
//       <fieldset className="p-3 border-r-4  w-2/5 text-sm sm:flex m-5 shadow-lg  ">
//         <form >
//           <table className="min-w-full divide-y divide-gray-200">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th
//                   scope="col"
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   OrderId
//                 </th>
//                 <th
//                   scope="col"
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   OrderDate
//                 </th>

//                 <th
//                   scope="col"
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   OrderPrice
//                 </th>
//                 <th
//                   scope="col"
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   DiscountAmount
//                 </th>
//                 <th
//                   scope="col"
//                   className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
//                 >
//                   Status
//                 </th>

//                 <th></th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               <tr>
//                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                   {gettingData?.orderId}
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                   {gettingData.orderDate}
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                   <input
//                     type="text"
//                     className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                     value={gettingData.orderPrice}
//                   />
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
//                   <input
//                     type="text"
//                     className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
//                     value={gettingData.discountAmount}
//                   />
//                 </td>
//                 <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                   <select className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500  shadow-sm sm:max-w-sm sm:text-sm border-gray-300 rounded-md">
//                     <option value="open" >{gettingData.status}</option>
//                     <option value="closed">closed</option>
//                     <option value="finalized">finalized</option>
//                     <option value="cancelled">cancelled</option>
//                   </select>
//                 </td>
//                 <td>
//                 <button 
//                 className=" px-6 py-4 inline-flex justify-center py-1 ml-3 px-3 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
//                   update
//                   </button>
//                   </td>
//               </tr>
//             </tbody>
//           </table>
//         </form>
//       </fieldset>
//     </>
//   );
// }

// export default EditBills;
