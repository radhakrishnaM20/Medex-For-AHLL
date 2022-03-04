import { useForm } from 'react-hook-form';
import Link from 'next/link';
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from "next/router";

export default function ProductView({ response, id }: any) {
    const router = useRouter();
    const [allproducts, setallproducts] = useState(response);
    const EditProd = async (productid: any) => {
        router.push(`productedit/${productid}`);
    }
    return (
        <>
            <div className="bg-white shadow overflow-hidden sm:rounded-lg sm:px-1">
                <div className="ml-4 mt-4 flex items-center justify-between flex-wrap sm:flex-nowrap">
                    <div className="ml-4 mt-2">
                        <h1 className="text-lg leading-6 font-medium text-gray-900">View/Update Product Details</h1>
                    </div>
                    <div className="ml-4 -mt-2 flex-shrink-0 sm:px-1">
                        <Link href="/products/productlist" ><a className="bg-amber-500 text-white active:bg-amber-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150"><span>Product(s) List</span></a></Link>
                    </div>
                </div>
                <div className="border-t border-gray-200">
                    <dl>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Product Name :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.productName : ''}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Product Code :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts ? allproducts.productCode : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Supplier :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts?.supplier}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">SKU :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{allproducts?.sKU}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Category :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts?.category}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Quantity :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts?.quantity}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Unit Price :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.unitPrice : ''}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">MSRP :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.msrp : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Available Size :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts?.availableSize}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Discount :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.discount : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Available Colors :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts?.availableColors}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Unit Weight :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.unitWeight : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Units In Stock :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">   {allproducts ? allproducts.unitsInStock : ''}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Units In Order :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">  {allproducts ? allproducts.unitsinOrder : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">ReOrder Level : </dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">   {allproducts ? allproducts.reOrderLevel : ''}</dd>
                        </div>
                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Product Available :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts?.productAvailable}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Discount Available : </dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts?.discountAvailable}</dd>
                        </div>

                        <div className="bg-white px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Ranking :</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts ? allproducts.ranking : ''}</dd>
                        </div>
                        <div className="bg-gray-50 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Note : </dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2"> {allproducts ? allproducts.note : ''}</dd>
                        </div>
                        <div className="bg-white px-4 px-4 py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500"> </dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                                <button className="bg-indigo-500 text-white active:bg-indigo-600 font-bold uppercase text-xs px-4 py-2 rounded shadow hover:shadow-md outline-none focus:outline-none mr-1 mb-1 ease-linear transition-all duration-150" onClick={() => EditProd(allproducts ?.productId )} >
                                    <span>Edit</span>
                                </button>
                            </dd>
                        </div>

                    </dl>
                </div>
            </div>

        </>
    )

}