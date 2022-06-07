import { NextPage } from "next";
import { useRouter } from 'next/router';
import React from "react";
import { useEffect, useRef, useState, useLayoutEffect } from 'react';
import { useForm } from 'react-hook-form';
import skuservice from '../../services/sku.service';

const Skuadd: NextPage = () => {



    const { register, handleSubmit, formState } = useForm()
    const { errors } = formState
    let router = useRouter();
    const [status, setStatus] = React.useState(0) // 0: no show, 1: show yes, 2: show no.

    const radioHandler = (status: any) => {
        setStatus(status);
    };
    const [Skulist, SetSkulist] = useState([]);
    const displaySkulist = async () => {
        const Result = await skuservice.getSkudata();
        const result = JSON.parse(JSON.stringify(Result));
        //  console.log(result?.data?.sku)
        SetSkulist(result?.data?.sku);
    };

    useEffect(() => {
        displaySkulist();
    }, []
    );

    const saveSKUInfo = async () => {
        var inputs: any = document.getElementsByName('testchbox');
        let itemstr = [];
        for (let i = 0; i < inputs.length; i++) {
            const skuitemdtls = JSON.stringify(Skulist[i]);
            if (inputs[i].checked == true) {
                //inputs[i].checked = true;
                itemstr.push(skuitemdtls);
            }
        }
        alert("Insert String :: " + itemstr);
    }

    const checkallSKUS = async () => {
        var inputs: any = document.getElementsByName('testchbox');
        const selallsku = document.getElementById("selectallskus") as HTMLInputElement;
        if (selallsku.checked == true) {
            for (let i = 0; i < inputs.length; i++) {
                const skuitemdtls = JSON.stringify(Skulist[i]);
                inputs[i].checked = true;
                //   itemstr.push(skuitemdtls);
            }
        }
        else {
            for (let i = 0; i < inputs.length; i++) {
                inputs[i].checked = false;
            }
        }
    }

    const checkoneSKU = async (skuid: any) => {
        var inputs: any = document.getElementsByName('testchbox');
        const selallsku = document.getElementById("testchbox" + skuid) as HTMLInputElement;
        if (selallsku.checked == true) {
            inputs[skuid].checked = true;
        }
    }
    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="py-4 rounded-lg mb-2">
                        <div className='mx-auto'>
                            <div className='max-full mx-auto'>
                                <h2 className='text-lg leading-6 font-medium text-gray-900 mb-3'>Add SKU</h2>
                                <div className='bg-white  overflow-hidden sm:rounded-lg mb-2'>
                                    <div className='px-4 py-5 sm:px-6'>
                                        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-2 lg:-mx-2" style={{ maxHeight: 300 }} >
                                            <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-2">
                                                <div className='overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg'>
                                                    <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                                        <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                                            <th scope="col" className="px-6 py-3"> <input type="checkbox" onChange={checkallSKUS} id="selectallskus" name="selectallskus" /> </th>
                                                            <th scope="col" className="px-6 py-3">Test Id</th>
                                                            <th scope="col" className="px-6 py-3">Test Name</th>
                                                            <th scope="col" className="px-6 py-3">Service Group Name</th>
                                                            <th scope="col" className="px-6 py-3">Service Sub Group Name</th>
                                                            <th scope="col" className="px-6 py-3">Unit Charge</th>
                                                        </thead>
                                                        <tbody>
                                                            {Skulist?.map((skudata: any, idx) => (
                                                                <tr
                                                                    key={idx}
                                                                    className={idx % 2 === 0 ? undefined : "bg-gray-50"}
                                                                >
                                                                    <td className="px-6 py-3 text-sm font-medium text-gray-900">
                                                                        <input type="checkbox" id={"testchbox" + idx} name={"testchbox"} value={idx} onChange={(e) => checkoneSKU(idx)} />
                                                                    </td>
                                                                    <td className="px-6 py-4">{skudata.test_id}</td>
                                                                    <td className="px-6 py-4">{skudata.TestName}</td>
                                                                    <td className="px-6 py-4">{skudata.ServiceGroupName}</td>
                                                                    <td className="px-6 py-4">{skudata.ServiceSubGroupName}</td>
                                                                    <td className="px-6 py-4">{skudata.UnitCharge}</td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className='w-100 text-right'>
                                    <button className='mt-5 cursor-pointer bg-indigo-700 shadow appearance-none border rounded py-2 px-3 text-gray-100 mb-3 leading-tight focus:outline-none focus:shadow-outline' name='submit' onClick={saveSKUInfo} >Submit</button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </>
    )

}
export default Skuadd