import type { NextPage } from 'next'
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import axios from 'axios';

function ProductLists() {
    const router = useRouter();
    const [allproducts, setallproducts] = useState([]);

    const deleteProd = async (productId: any) => {
        try {
            const objval = confirm('Are you sure want to delete this record ....?');
            if (objval) {
                const response = await axios.delete(`${process.env.APIBase_URL}api/products/productwise?productId=${productId}`) //process.env.APIBase_URL + 'productlist?ProductId='
                    .then(function (response:any) {
                        alert('Record deleted successfully...!');                        
                        console.log(response.data);
                    })
            }
        } catch (error) {
            console.log(error);
            return { error };
        };
    }
    const productsData = async () => {
        try {
            const response1 = await axios.get(`${process.env.APIBase_URL}api/products/productwise`)
            .then((response1:any) => {
                console.log(JSON.parse(JSON.stringify(response1.data)));
                const resData=JSON.parse(JSON.stringify(response1.data));
                setallproducts(resData);               
              })
                .catch((err:any) => {
                  alert(err);
                  console.log(err);
                }); //process.env.APIBase_URL + 'productlist'
         

        } catch (error) {
            console.log(error);
            return { error };
        };
    }

    useEffect(() => {
        //setallproducts(productsRepo.getAll());
        console.log('getall');
        productsData();
    }, []);

    const AddProduct = async () => {
        router.push('product');
    }
    const EditProd = async (productid: any) => {
        router.push(`productedit/${productid}`);
    }
    const viewProd = async (productid: any) => {
        router.push(`productedit/view/${productid}`);
    }

    return (
        <>
            <div>
                <h1 className="text-3xl  text-gray-500" >Product(s) List</h1>
                <div style={{"width":"100%", "overflow":"auto"}}>                  
                    <table className='w-full border;table-layout: auto;'>
                        <thead className='bg-gray-50'>
                            <tr>
                                <th className='px-6 py-2 text-xs text-gray-500'>Prod.Id
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Prod.Name
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Prod.Code
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Supplier
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>SKU
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Category
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Quantity
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>UnitPrice
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>MSRP
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>AvailableSize
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>Discount
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>AvailableColors
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>UnitWeight
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>UnitsInStock
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>UnitsinOrder
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>ReOrderLevel
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                    ProductAvailable
                                </th><th className='px-6 py-2 text-xs text-gray-500'>
                                    DiscountAvailable
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                    Ranking
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                    Note
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                </th>
                                <th className='px-6 py-2 text-xs text-gray-500'>
                                </th>
                            </tr>
                        </thead>
                        <tbody className='bg-white'>
                            {
                                allproducts ? allproducts.map((contest: any, idx: any) => {
                                    return (
                                        <tr key={idx} className='whitespace-nowrap'>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.productId}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.productName}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.productCode}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.supplier}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.sKU}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.category}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.quantity}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.unitPrice}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.msrp}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.availableSize}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.discount}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.availableColors}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.unitWeight}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.unitsInStock}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.unitsinOrder}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.reOrderLevel}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.productAvailable}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.discountAvailable}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.ranking}
                                            </td>
                                            <td className='px-6 py-4 text-sm text-gray-500'>
                                                {contest?.note}
                                            </td>
                                            <td className='px-6 py-4'>
                                                <button className="bg-indigo-500 text-white active:bg-indigo-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" onClick={() => EditProd(contest?.productId)} >
                                                    <span>Edit</span>
                                                </button>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <button className="bg-pink-500 text-white active:bg-pink-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" onClick={() => deleteProd(contest?.productId)} >
                                                    <span>Delete</span>
                                                </button>
                                            </td>
                                            <td className='px-6 py-4'>
                                                <button className='text-white bg-yellow-400 hover:bg-yellow-500 focus:ring-4 focus:ring-yellow-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center mr-2 mb-2 dark:focus:ring-yellow-900' onClick={() => viewProd(contest?.productId)} >
                                                    <span>View</span>
                                                </button>
                                            </td>
                                        </tr>
                                    )
                                }) : null
                            }
                        </tbody>
                    </table>
                </div>
                <div>
                    <button className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" id="btnSubmit" name="Submit" onClick={() => AddProduct()}>Add Product</button>
                </div>
            </div>
        </>
    )
}
export default ProductLists
// export async function getStaticProps() {
//     try {
//         const response1 = await axios.get(process.env.APIBase_URL + 'productlist')
//         console.log(response1.data.message)
//         return {
//             props: {
//                 allproducts: response1.data.message,
//             }
//         }
//     } catch (error) {
//         console.log(error);
//         return { error };
//     };
// }

// export async function getStaticPaths() {

//     return {
//         paths: allproducts.map((prod) => {
//             return {
//                 params: {
//                     productId: prod.ProductId,
//                 }
//             }
//         }),
//         fallback:false
//     }
// }