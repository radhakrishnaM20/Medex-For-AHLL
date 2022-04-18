import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
import * as XLSX from "xlsx";
import iamService from "../../services/iam.service";
import moment from "moment";
import router from "next/router";
const Preregistration: NextPage = () => {
    const [value2, setValue2] = useState("indv");
    const [ExcelData, SetExcelData] = useState<any>([]);

    let validReg = '';
    let problemrecords = 0;
    let duplicaterecords = 0;
    let validrecords = 0;
    let totalrecords = 0;
    let insertData='';
    let uploadRemarks = '';
  
    const validRegData=[''];
    const onChange = (e: any) => {
        const [file] = e.target.files;
        const reader = new FileReader();
        reader.onload = (evt: any) => {
            const bstr = evt.target.result;
            const wb = XLSX.read(bstr, { type: "binary" });
            const wsname = wb.SheetNames[0];
            const ws = wb.Sheets[wsname];
            //console.log(XLSX.readFile.name);
            const data = XLSX.utils.sheet_to_json(ws, { header: 1 });
            SetExcelData(data);
            console.log(data);
            console.log("Data Length" + data.length);

        };
        reader.readAsBinaryString(file);
    };
    const saveBulkData = async()=>
    {
        let pdob;
       // alert("Insert Data :: "+validRegData);
       // alert("No of users :: "+validRegData.length);
        validRegData.forEach(async (regdata) => {
            if(regdata!='')
            {
                let data=regdata.split("|")
            //    alert("Title :: "+data[0]);
            pdob = new Date(moment(data[5]).format("YYYY-MM-DD")).valueOf() / 1000;
                let bulkregobject = {
                    appUserInfo: {
                      name: data[0] + "." + data[1] + " " + data[2] + " " + data[3],
                      firstName: data[1],
                      middleName: data[2],
                      lastName: data[3],
                      email: data[8],
                      mobileNumber: data[9],
                      alternativeMobileNumber: "N/A",
                      age: data[6] + "," + data[7],
                      zipcode: data[15],
                      city: data[12],
                      title: data[0],
                      dobInEpoch:pdob,
                      gender: data[4],
                      dp: "N/A",
                      centerId: "10",
                      personalInfo: {
                        relationType: "N/A",
                        relativeName: "N/A",
                        mothersMaidenName: "N/A",
                        religion: "N/A",
                        maritalStatus: "N/A",
                      },
                      identificationDetails: {
                        aadharNumber: "N/A",
                        addressProof: "N/A",
                      },
                      personalIdentificationMarks: "N/A",
                      incomeGroup: "N/A",
                      citizenship: "N/A",
                      permanentAddress: {
                        address: data[11],
                        address1: data[10],
                        state: data[13],
                        pincode: data[15],
                        nationality: "N/A",
                        country: data[14],
                      },
                      temporaryAddress: {
                        address: data[11],
                        address1: data[10],
                        state: data[13],
                        pincode: data[15],
                        nationality: "N/A",
                        country: data[14],
                      },
                      isCurrentAddressPermanent: false,
                      heightInCm: "N/A",
                      weightInKg: "N/A",
                      bmi: 0,
                      bloodGroup: "N/A",
                      communication: "N/A",
                      employment: true,
                      isPriorityCase: true,
                      capturePicture: "NO",
                    },
                  };

                 //alert(JSON.stringify(bulkregobject));
                 console.log(pdob);
                     //********** Calling Patient Registration API *******//
    const res = await iamService.addUser(bulkregobject);
    const result = JSON.parse(JSON.stringify(res.data));
    let appUserId = res.data.user.appUserId;
    alert("appUserId :: "+appUserId);


            }
          })


          router.push("/registration/Thankyou?noofrecords="+(validRegData.length-1));
    }
    return (
        <>
            <div className="mx-auto pt-6 sm:px-6 lg:px-8 h-full">
                <div className="mx-auto h-full">
                    <div className="bg-white px-4 py-4 shadow rounded-lg mb-2">
                        <div className="space-y-4 sm:flex sm:items-center sm:space-y-0 sm:space-x-10">
                            <div className="flex items-center">
                                <input
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                    type="radio"
                                    name="radio1"
                                    value="indv"
                                    id="indv"
                                    checked={value2 === "indv"}
                                    onChange={(e) => setValue2(e.currentTarget.value)}
                                />
                                <label htmlFor="indv" className="ml-3 block text-sm font-medium text-gray-700">Individual</label>
                            </div>

                            <div className="flex items-center">
                                <input
                                    className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300"
                                    type="radio"
                                    value="Bulk"
                                    id="Bulk"
                                    name="radio1"
                                    checked={value2 === "Bulk"}
                                    onChange={(e) => setValue2(e.currentTarget.value)}
                                />
                                <label htmlFor="Bulk" className="ml-3 block text-sm font-medium text-gray-700">Bulk</label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            {value2 === "Bulk" && (
                <div className="mx-auto py-2 sm:px-6 lg:px-8 h-full">
                    <div className="mx-auto h-full">
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-1 sm:p-6">
                                <form className="sm:flex sm:items-center">
                                    <div className="w-full sm:max-w-xs">
                                        <label htmlFor="bulk" className="mb-3 block text-md font-medium text-gray-700">Patient Bulk Upload</label>
                                        <input type="file" onChange={onChange} />
                                    </div>

                                </form>
                                <div className="overflow-hidden">
                                    <div className="py-5">
                                        <div className="-my-2 overflow-x-auto bg-white rounded-md">
                                            <div className="inline-block min-w-full py-2 align-middle md:px-1">
                                                <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                                    <table className="min-w-full divide-y divide-gray-200">
                                                        <thead>
                                                            <tr>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >S No</th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Is Valid
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Is Duplicate
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Upload Remarks
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Title
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    First name
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Middle name
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Last Name
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Gender
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    DOB
                                                                </th>
                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Age
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Years
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Email id
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Mobile No
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Address
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Area
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    City
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    State
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Country
                                                                </th>

                                                                <th
                                                                    scope="col"
                                                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                                >
                                                                    Pincode
                                                                </th>
                                                            </tr>
                                                        </thead>

                                                        <tbody className="divide-y divide-gray-200 bg-white">
                                                            {

                                                                ExcelData?.map((exldata: any, idx: any) => (

                                                                    exldata.length > 0 && idx > 0 ? (
                                                                        totalrecords++,
                                                                        <>

                                                                            <tr key={idx} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>

                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {idx}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {
                                                                                        (exldata[6] === undefined || exldata[6] === null || exldata[6] === 0 || exldata[9] === undefined || exldata[9] === null) ? (
                                                                                            problemrecords++, validReg = 'No'
                                                                                        ) : (validrecords++, validReg = 'Yes')
                                                                                    }
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {
                                                                                        (exldata[6] === undefined || exldata[6] === null || exldata[6] === 0 || exldata[9] === undefined || exldata[9] === null) ? (//duplicaterecords++,
                                                                                            validReg = 'No') : (validReg = 'Yes')
                                                                                    }
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {
                                                                                        (exldata[6] === undefined || exldata[6] === null || exldata[6] === 0 || exldata[9] === undefined || exldata[9] === null) ? (uploadRemarks = 'Data Problem Age Or Mobile No') : (uploadRemarks = 'N/A')
                                                                                    }
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[0]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[1]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[2]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[3]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[4]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[5]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[6]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[7]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[8]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[9]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[10]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[11]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[12]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[13]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[14]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[15]}
                                                                                </td>
                                                                                <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                                                                    {exldata[16]}
                                                                                </td>
                                                                            </tr>
                                                                            {validReg==="Yes"? (
                                                                             insertData=exldata[0]+"|"+exldata[1]+"|"+exldata[2]+"|"+exldata[3]+"|"+exldata[4]+"|"+exldata[5]+"|"+exldata[6]+"|"+exldata[7]+"|"+exldata[8]+"|"+exldata[9]+"|"+exldata[10]+"|"+exldata[11]+"|"+exldata[12]+"|"+exldata[13]+"|"+exldata[14]+"|"+exldata[15],
                                                                             validRegData.push(insertData)
                                                                            ):("")}
                                                                        </>                                                                         
                                                                    ) : ("")

                                                                ))
                                                            }
                                                        </tbody>
                                                        <tfoot>
                                                            <tr>
                                                                <td colSpan={20} className="px-6 py-1 text-sm font-medium text-gray-900">No. of Problematic Records:{problemrecords}</td>

                                                            </tr>
                                                            <tr>

                                                                <td colSpan={20} className="px-6 py-1 text-sm font-medium text-gray-900">No. of Duplicate Records:{duplicaterecords}</td>
                                                            </tr>
                                                            <tr>

                                                                <td colSpan={20} className="px-6 py-1 text-sm font-medium text-gray-900">No. of Valid Records:{validrecords}</td>
                                                            </tr>
                                                            <tr>

                                                                <td colSpan={20} className="px-6 py-1 text-sm font-medium text-gray-900">Total Records:{totalrecords}</td>
                                                            </tr>
                                                        </tfoot>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right py-4">
                                    <button
                                        type="button"
                                        className="mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                        onClick={saveBulkData}
                                    >
                                        Submit
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {value2 === "indv" && (
                <div className="mx-auto py-2 sm:px-6 lg:px-8 h-full">
                    <div className="mx-auto h-full">
                        <div className="bg-white shadow sm:rounded-lg">
                            <div className="px-4 py-1 sm:p-6">
                                <form className="sm:flex sm:items-center">
                                    <div className="w-full sm:max-w-xs">
                                        <label htmlFor="individual" className="sr-only">Individual</label>
                                        <input type="text" name="individual" id="individual" className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md" placeholder="Mobile No" />
                                    </div>
                                    <button type="submit" className="mt-3 w-full inline-flex items-center justify-center px-4 py-2 border border-transparent shadow-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm">
                                        Send SMS Link
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
export default Preregistration