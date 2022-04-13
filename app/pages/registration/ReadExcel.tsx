import React, { useState } from "react";
import * as XLSX from "xlsx";

export default function ReadExcel() {
  const [ExcelData, SetExcelData] = useState<any>([]);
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
  return (
    <>
      <div>
        <input type="file" onChange={onChange} />
      </div>



      <div className="inline-block min-w-full py-2 align-middle md:px-1">
        <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th>S No</th>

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
                ExcelData.map((exldata: any, idx: any) => (

                    
                    
                  exldata.length > 0 && idx > 0 ? (
                    
                    <>
                      <tr key={idx} className={idx % 2 === 0 ? undefined : 'bg-gray-50'}>
                        <td className="px-6 py-1 text-sm font-medium text-gray-900">
                          {idx}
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
                    </>
                  ) : (
                    ""
                  )

                ))
              }
            </tbody>

          </table>
        </div>
      </div>


      <div className="text-right">
        <button
          type="button"
          className="mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 sm:mt-0 sm:col-start-1 sm:text-sm"

        >
          Cancel
        </button>

        <button
          type="submit"

          className="bg-indigo-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Submit
        </button>


      </div>

    </>
  );
}