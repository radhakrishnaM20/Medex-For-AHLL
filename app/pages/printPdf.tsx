import React, { useState } from "react";
import { MultiSelect } from "react-multi-select-component";

const printPdf =  () => {

  return (
    <>
      <div className="divide-y-2 pb-10 m-6">
        <div>
          <div className="font-semibold text-xl mt-4 ml-3 text-gray-600">
            Customer Details:
          </div>
          <div className="ml-3 pt-2 pb-3 grid grid-cols-2 gap-2 w-full">
            <div className="text-sm text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">UHID: </span>
              ABC1234
            </div>
            <div className="text-md text-gray-700 pt-3 pb-1">
              <span className="text-lg text-gray-500">Name:</span>
              R.jyothi
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Email: </span>
              jyothi@gmail.com
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Age: </span>
              24
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Gender: </span>
              female
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Phone: </span>
              987654321
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Center: </span>
              KPHB
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Order Id: </span>
              medex@1234
            </div>
            <div className="text-md text-gray-700 pt-2 pb-1">
              <span className="text-lg text-gray-500">Address: </span>
              warangal
            </div>
          </div>
        </div>
        <div className="ml-3 pt-3 pb-3 grid grid-cols-2 gap-4 w-full">
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Referred By: </span>
            doctor
          </div>
          <div className="text-md text-gray-700 pt-2 pb-1">
            <span className="text-lg text-gray-500">Referrer Name: </span>
            dr.meghanath
          </div>
        </div>
        <table className="min-w-full divide-y divide-gray-300 w-full">
          <thead className="bg-gray-50">
            <tr className="pl-3">
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                S.NO
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Item Details
              </th>
              <th
                scope="col"
                className="py-3.5 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Unit Price
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Quantity
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                {" "}
                Gross Value
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Tax Amount
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                CGST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                SGST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                GIST Rate
              </th>
              <th
                scope="col"
                className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
              >
                Net Value
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
            <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
             <tr>
              <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 sm:pl-6">
                1
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500">
                item name
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-10 text-gray-500">
                unitprice
              </td>
              <td className="whitespace-nowrap px-3 py-4 text-sm pl-14 text-gray-500">
                quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                unitprice*quantity
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                taxamount
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                tax group %
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                group taxes
              </td>
              <td className="whitespace-nowrap px-3 py-4  text-sm pl-8 text-gray-500">
                net value
              </td>
            </tr>
          </tbody>
        </table>
        <div className="border-t border-b">
          <div class="grid grid-cols-2 divide-x-2 mt-2">
            <div className="ml-4 pt-2">
              <span className="text-base font-normal text-gray-900">
                Total Amount
              </span>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  120
                </div>
              </dd>
            </div>
            <div className="pl-6 -mt-2 pt-4">
              <span className="text-base font-normal text-gray-900">
                Amount Paid
              </span>
              <dd className="mt-1 flex justify-between items-baseline md:block lg:flex">
                <div className="flex items-baseline text-2xl font-semibold">
                  <span className="mr-2 text-sm font-medium text-gray-500">
                    INR
                  </span>
                  100
                </div>
              </dd>
            </div>
          </div>
        </div>
        <div>
          <div className="">
            <table>
              <thead className="bg-gray-50">
                <tr className="pl-3">
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Payments Settlements
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Receipt No
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Mode
                  </th>
                  <th
                    scope="col"
                    className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 sm:pl-6"
                  >
                    Amount Paid
                  </th>
                </tr>
              </thead>
              <tr>
                <td className="whitespace-nowrap px-3 py-4 pl-6 text-sm text-gray-500">
                  20/09/2022
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm pl-6 text-gray-500">
                  123456
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-sm pl-6 text-gray-500">
                  gpay
                </td>
                <td className="whitespace-nowrap px-3 py-4  text-sm pl-6 text-gray-500">
                  payment %
                </td>
              </tr>
            </table>
            <div>Amount in Rupees:</div>
            <div className="text-sm text-gray-500">payment/100</div>
          </div>
        </div>
         <div className="flex justify-between my-4 mx-1">
            <div className="mb-2 mt-4"></div>
            <div className="text-gray-500">
              <span>Bill amount : </span>
              1000
              <br />
              <span>Total Discount : </span>
              100
              <br />
              <span>Patient Payment : </span>
              900
              <br />
              <p className="pt-4 mb-16 text-gray-500">{`Authorized Signature`}</p>
            </div>
          </div>
        <div className="flex justify-between ">
          {/* <div className="flex divide-x mt-4">
            <div className="col my-4 mr-1 self-center">
              <img
                className="w-30 h-30 "
                src="https://www.apolloclinic.com/assets/images/logo.png"
              ></img>
            </div>
            <div className="grid grid-cols-1 my-4 ">
              <p className="text-xs text-gray-500">kondapur</p>
              <p className="text-xs text-gray-500">
                Address : 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana
              </p>
              <h1 className="text-xs text-gray-500 mb-1">
                APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED
              </h1>
              <p className="text-xs text-gray-500 mb-1">
                Visit Us:www.apollocradle.com || Write to us
                :Kondapur@apollocradle.com
              </p>
              <p className="text-xs text-gray-500">
                Regd.Office : 1-10-162/2 , Kondapur , Hyderabad , 500090,
                Telangana
              </p>
            </div>
          </div> */}
          {/* <div className="mt-8 border-l-4 border-gray-300">
            <h1 className="text-sm text-gray-500 ml-2">
              GSTIN:36AADCN1803G1ZU
            </h1>
            <p className="text-xs text-gray-500 ml-2">
              Address: 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana
            </p>
          </div> */}
        </div>
      </div>
    </>
  );
};

export default printPdf;



