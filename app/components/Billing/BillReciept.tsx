import React from "react";
import Image from "next/image";
import style from "./Billing.module.css";

function BillReciept() {
  return (
    <div>
      <div className="flex justify-end">
        <h1 className="mr-4">LOGO</h1>
      </div>
      <div>
        <div className="flex justify-center border-t-4 border-grey-700">
          <h1 className="justify-center my-5 font-bold text-2xl">Bill Of Supply</h1>
        </div>
        <div className="p-3">
          <div className="grid grid-cols-12 gap-6">
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Name </p>:<b> Mrs. SOMASREE</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}> Mobile No. </p>:
                    <b> +917044229811</b>
                  </li>
                  {/* <li className={style.container_li}>
                    <p className={style.container_b}>Email Id</p>:
                    <b> niteshtagadghar3@gmail.com</b>
                  </li> */}
                  <li className={style.container_li}>
                    <p className={style.container_b}>Address</p>:
                    <b> HYD </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>UHID</p>:
                    <b>RKON.0000040384 </b>
                  </li>
                  <br />
                </ul>
              </div>
            </div>
            <div className="sm:col-span-3 lg:col-span-6">
              <div className="flex items-center">
                <ul className={style.container_ul}>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Bill No </p>:
                    <b> RKON-OCS-208691</b>
                  </li>
                

                  <li className={style.container_li}>
                    <p className={style.container_b}>Bill/Reg Date </p>:
                    <b>  17.11.2021 19:37</b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Referred by</p>:
                    <b> Dr. V PADMINI SILPA </b>
                  </li>
                  <li className={style.container_li}>
                    <p className={style.container_b}>Emp No/Auth Code</p>:
                    <b> NaN </b>
                  </li>
                  <br />
                </ul>
              </div>
            </div>
          </div>
        </div>
         <div className="px-4 sm:px-6 lg:px-8">
    
      <div className="mt-8 flex flex-col">
        <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
          <div className="inline-block min-w-full py-2 align-middle md:px-1 lg:px-0">
            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
              <table className="min-w-full divide-y divide-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                      #
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Department
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Description Of Service
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    SAC Code
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Qty
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Rate
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Gross Value
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Discount
                    </th>
                    <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                    Net Value
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 bg-white">
                    <tr>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-500">1</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">OP Consultation</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">Dr. V PADMINI SILPA</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"> 999312</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">1</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">700.00</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500"> 700.00</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">0.00</td>
                      <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">70.00</td>
                    </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
      </div>
      <div className="grid grid-cols-4 px-0">
        <div className="col-span-3">
          <div className=" sm:px-6 lg:px-8">
            <div className="mt-8 flex flex-col">
              <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
                <div className="inline-block min-w-full py-2 align-middle md:px-2 lg:px-1">
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6">
                          Payments
                          </th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Receipt No
                          </th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Mode
                          </th>
                          <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                          Amount
                          </th>

                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 bg-white">
                        <tr>
                          <td className="whitespace-nowrap px-6 py-4  text-sm text-gray-500">17-11-2021</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">RKONRCA162562</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">Debit Card</td>
                          <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">700.00</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 mt-5 m-auto">
          <div className="m-auto">
          <div className="my-3 font-bold">Bill Amount</div>
          <div className="my-3 font-bold ">Total Discount</div>
          <div className="my-3 font-bold">Patient Payment</div>
          <div className="my-3 font-bold">Patient Due</div>
          </div>
          <div className="m-auto"> 
          <div  className="my-3">: 700.00</div>
          <div className="my-3">: 0.00</div>
          <div className="my-3">: 700.00</div>
          <div className="my-3">: 0.00</div>

          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 mt-5 px-2">
          <div className="grid grid-cols-3">
            <div><h2  className="font-bold text-lg">Received with thanks</h2> </div>
            <div><p>: Seven Hundred Rupees only</p></div>
          </div>
          <div className="grid grid-cols-3">
            <div><h2 className="font-bold text-lg">Authorized Signature</h2></div>
            <div><p>: (Anjali Singh)</p></div>
          </div>
        </div>
    </div>
  );
}

export default BillReciept;
{
  /* <div className="px-4 sm:px-6 lg:px-8">
<div className=" flex flex-col">
  <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
    <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                #
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Department
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Description Of Service
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                SAC Code
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Qty
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Rate
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Gross Value
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Discount
              </th>
              <th
                scope="col"
                className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900"
              >
                Net Value
              </th>
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                OP Consultation
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                Dr. V PADMINI SILPA
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                999312
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                1
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                700.0
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                700.0
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                0.0
              </td>
              <td className="relative whitespace-nowrap py-4 pl-3 pr-4 text-right text-sm font-medium sm:pr-6">
                700.0
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
</div>
<div className="flex justify-around">
<div className="">
  <div className="mt-8 flex flex-col">
    <div className="-my-2 -mx-4 overflow-x-auto sm:-mx-6 lg:-mx-8">
      <div className="inline-block min-w-full py-2 align-middle md:px-6 lg:px-8">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                #
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Department
              </th>
            </tr>
          </thead>
          <tbody className="bg-white">
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                OP Consultation
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</div>
</div>
</div>
<div>flex 2</div> */
}
