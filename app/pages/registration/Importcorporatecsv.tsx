import { NextPage } from "next";
import React, { Fragment, useEffect, useState } from "react";
import * as XLSX from "xlsx";
import iamService from "../../services/iam.service";
import moment from "moment";
import router from "next/router";
import SendURLSMS from "../../services/sendsms.service";
import { useForm } from "react-hook-form";
import { registerLocale } from "react-datepicker";

function ImportCorpCsv() {
  const [value2, setValue2] = useState("indv");
  const [ExcelData, SetExcelData] = useState<any>([]);
  const [mobileno, setmobileno] = useState<any>("");
  const { register, formState, handleSubmit } = useForm();
  const { errors } = formState;
  let validReg = "";
  let problemrecords = 0;
  let duplicaterecords = 0;
  let validrecords = 0;
  let totalrecords = 0;
  let insertData = "";
  let uploadRemarks = "";
  const validRegData = [""];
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
  //**********Save Upload CSV Data**********//
  const saveCSVdata = async () => {
    validRegData.forEach(async (corpdata) => {
      if (corpdata != "") {
        let data = corpdata.split("|");

        let AddCorporateObj = {
          employerName: data[0],
          contactInfo: {
            spoc: data[1],
            phoneNumber: data[2],
            email: data[3],
            address: data[4],
          },
          isActive: data[5],
        };

        const result = await iamService.createCorporate(AddCorporateObj);
      }
    });
    router.push("/registration/Corporatemanagement");
  };

  return (
    <div className="mx-auto py-2 sm:px-6 lg:px-8 h-full">
      <div className="mx-auto h-full">
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-1 sm:p-10">
            <form onSubmit={handleSubmit(saveCSVdata)}>
              <div className="w-full sm:max-w-xs">
                <label
                  htmlFor="bulk"
                  className="mb-3 block text-md font-medium text-gray-700"
                >
                  Corporate Upload
                </label>

                <input
                  type="file"
                  id="filename"
                  {...register("filename", {
                    required: "Upload required file",
                  })}
                  onChange={onChange}
                  className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
                <div className="invalid-feedback text-sm text-red-500">
                  {errors.filename?.message}
                </div>
              </div>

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
                              >
                                S No
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Is Valid
                              </th>
                              {/* <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                Is Duplicate
                              </th> */}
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
                                Corporate Name
                              </th>
                              <th
                                scope="col"
                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                              >
                                SPOC Name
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
                                Email id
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
                                Is Active
                              </th>
                            </tr>
                          </thead>

                          <tbody className="divide-y divide-gray-200 bg-white">
                            {ExcelData?.map((exldata: any, idx: any) =>
                              exldata.length > 0 && idx > 0
                                ? (totalrecords++,
                                  (
                                    <>
                                      <tr
                                        key={idx}
                                        className={
                                          idx % 2 === 0
                                            ? undefined
                                            : "bg-gray-50"
                                        }
                                      >
                                        <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                          {idx}
                                        </td>
                                        <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                          {exldata[2] === undefined ||
                                          exldata[2] === null ||
                                          exldata[2] === 0 ||
                                          exldata[3] === undefined ||
                                          exldata[3] === null
                                            ? (problemrecords++,
                                              (validReg = "No"))
                                            : (validrecords++,
                                              (validReg = "Yes"))}
                                        </td>
                                        {/* <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                          {
                                            //exldata[2] === undefined ||
                                            //exldata[2] === null ||
                                            //exldata[2] === 0 ||
                                            exldata[3] === undefined ||
                                            exldata[3] === null //duplicaterecords++,
                                              ? (validReg = "No")
                                              : (validReg = "Yes")
                                          }
                                        </td> */}
                                        <td className="px-6 py-1 text-sm font-medium text-gray-900">
                                          {exldata[2] === undefined ||
                                          exldata[2] === null ||
                                          exldata[2] === 0 ||
                                          exldata[3] === undefined ||
                                          exldata[3] === null
                                            ? (uploadRemarks =
                                                "Data Problem Age Or Mobile No")
                                            : (uploadRemarks = "N/A")}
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
                                      </tr>
                                      {validReg === "Yes"
                                        ? ((insertData =
                                            exldata[0] +
                                            "|" +
                                            exldata[1] +
                                            "|" +
                                            exldata[2] +
                                            "|" +
                                            exldata[3] +
                                            "|" +
                                            exldata[4] +
                                            "|" +
                                            exldata[5]),
                                          validRegData.push(insertData))
                                        : ""}
                                    </>
                                  ))
                                : ""
                            )}
                          </tbody>
                          <tfoot>
                            <tr>
                              <td
                                colSpan={20}
                                className="px-6 py-1 text-sm font-medium text-gray-900"
                              >
                                No. of Problematic Records:{problemrecords}
                              </td>
                            </tr>
                            {/* <tr>
                              <td
                                colSpan={20}
                                className="px-6 py-1 text-sm font-medium text-gray-900"
                              >
                                No. of Duplicate Records:{duplicaterecords}
                              </td>
                            </tr> */}
                            <tr>
                              <td
                                colSpan={20}
                                className="px-6 py-1 text-sm font-medium text-gray-900"
                              >
                                No. of Valid Records:{validrecords}
                              </td>
                            </tr>
                            <tr>
                              <td
                                colSpan={20}
                                className="px-6 py-1 text-sm font-medium text-gray-900"
                              >
                                Total Records:{totalrecords}
                              </td>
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
                  type="submit"
                  className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  //onClick={saveCSVdata}
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ImportCorpCsv;
