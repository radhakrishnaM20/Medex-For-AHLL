import React, { useState } from "react";
import * as XLSX from "xlsx";

export default function ReadExcel() {
    const [ExcelData, SetExcelData] = useState<any>([]);
  const onChange = (e:any) => {
    const [file] = e.target.files;
    const reader = new FileReader();
    reader.onload = (evt:any) => {
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      //console.log(XLSX.readFile.name);
      const data = XLSX.utils.sheet_to_json(ws, {header:1});
      SetExcelData(data);
      console.log(data);
      console.log("Data Length"+data.length);
      
    };
    reader.readAsBinaryString(file);
  };
  return (
      <>
    <div>
      <input type="file" onChange={onChange} />
    </div>
    <div>
        {/* {ExcelData} */}
        <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
                                    <tr>
                                                              
                                    </tr>  
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
    {
         ExcelData.map((exldata: any, idx:any) => (

            exldata.length>0 && idx>0? (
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
    </>
  );
}