import React from "react";
import { useState } from "react"
import * as XLSX from "xlsx";
import Model from "../Billing/Modal";
import { useForm, Controller } from "react-hook-form";
import SpotRegistration from "./SpotRegistration";
import SingleRegistration from './SingleRegistration'


function BulkRegistration() {
  const {
    handleSubmit,
    control,
    getValues,
    reset,
    formState: { errors },
  } = useForm();
  const [tableData, setTableData] = useState([]);
  const [selectedFile, setSelectedFile] = useState()
   const [showModal, setShowModal] = useState(false);
  const [agreementName, setAgreementName] = useState("");
  const [packageName, setPackageName] = useState("");
  const [centerName, setCenterName] = useState("");
  const [salutation, setSalutation] = useState("")
  const [fname, setFName] = useState("");
  const [mName, setMName] = useState("");
  const [lName, setLName] = useState("");
  const [DateOfBirth, setDateOfBirth] = useState(new Date());
  const [gender, setGender] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [email, setEmail] = useState("")
  const [empCode, setEmpCode] = useState("");
  const [Dept, setDept] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bp, setBP] = useState("");
  const [singleRegistrationData,setSingleRegistrationData]=useState({})


  const processData = (dataString: any) => {
    const dataStringLines = dataString.split(/\r\n|\n/);
    const headers = dataStringLines[0].split(
      /,(?![^"]*"(?:(?:[^"]*"){2})*[^"]*$)/
    );

    const list: any = [];
    for (let i = 1; i < dataStringLines.length; i++) {
      const row = dataStringLines[i].split(
        /,(?![^"]*"(?:(?:[^"]*"){2})*[^"]*$)/
      );
      if (headers && row.length == headers.length) {
        const obj: any = {};
        for (let j = 0; j < headers.length; j++) {
          let d: any = row[j];
          if (d.length > 0) {
            if (d[0] == '"') d = d.substring(1, d.length - 1);
            if (d[d.length - 1] == '"') d = d.substring(d.length - 2, 1);
          }
          if (headers[j]) {
            obj[headers[j]] = d;
          }
        }

        if (Object.values(obj).filter((x) => x).length > 0) {
          list.push(obj);
        }

      }
      setTableData(list)
      console.log("list of data", list)
    }

  };

  const handleFileUpload = (e: any) => {
    setSelectedFile(e.target.files[0]);

    const files = e.target.files[0];

    console.log("fileName", e.target.files[0])
    const reader = new FileReader();
    reader.onload = (evt: any) => {
      /* Parse data */
      const bstr = evt.target.result;
      const wb = XLSX.read(bstr, { type: "binary" });
      /* Get first worksheet */
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      /* Convert array of arrays */
      const data = XLSX.utils.sheet_to_csv(ws);
      processData(data);
      console.log("DDDDDDDDDDDDDDDDDDDDDDDDD", data)
    };
    reader.readAsBinaryString(files);
  };

  // const convertToJson = async (headers: any, data: any) => {
  //   const rows: any = [];
  //   data.forEach(async (row: any) => {
  //     let rowData: any = {}
  //     row.forEach(async (element: any, index: any) => {
  //       rowData[headers[index]] = element;
  //     })
  //     console.log("rowDaya", rowData)
  //   });
  //   setTableData(rows)
  //   return rows
  // }


  const modelOpen = (e: any) => {
    setShowModal(true)
  }

  const modelClose = (e: any) => {
    setShowModal(false)
  }
 
  return (
    <div className="">
      <h1 className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5">Bulk Registration Page</h1>
      <div className="flex justify-center">
        <div className="mb-3 w-96">
          <label className="form-label inline-block mb-2 text-gray-900">Please select Excel Sheet to Upload</label>
          <input
            onChange={handleFileUpload}
            accept=".csv,.xlsx,.xls"
            className="form-control
    block
    w-full
    px-3
    py-1.5
    text-base
    font-normal
    text-gray-700
    bg-white bg-clip-padding
    border border-solid border-gray-300
    rounded
    transition
    ease-in-out
    m-0
    focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none" type="file" id="formFile" />
        </div>
      </div>
      {tableData?.length ? (
        <div >
          <div className="flex flex-col">
            <div className="overflow-x-auto sm:-mx-6 lg:-mx-8">
              <div className="py-4 inline-block min-w-full sm:px-6 lg:px-8">
                <div className="overflow-hidden">
                  <table className="min-w-full text-center">
                    <thead className="bg-shadow-md bg-green-900 text-white p-2  text-center font-bold">
                      <tr>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Sr No.
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Manpower
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Quantity
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          cost
                        </th>
                        <th
                          scope="col"
                          className="text-sm font-medium text-white px-6 py-4"
                        >
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {console.log(tableData, "table data in map")}
                      {tableData?.map((item: any, idx: any) => (
                        <tr className="bg-white border-b">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {idx + 1}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.NAME}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.AGE}
                          </td>
                          <td className="text-sm text-gray-900 font-light px-6 py-4 whitespace-nowrap">
                            {item.GENDER}
                          </td>
                          <td className="text-sm text-gray-900 text-center  font-light px-6 py-4 whitespace-nowrap">
                            <div
                              className="relative before:z-10 before:absolute before:left-1/2 before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/2 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:left-1/2 after:-top-3 after:h-0 after:w-0 after:-translate-x-1/2 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                              data-tip="Delete"
                            >
                              <button>
                                <a href="#">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-6 w-6 fill-error"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                </a>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>) : null}

      <button className="ml-5 bg-shadow-md bg-green-900 text-white p-2  text-center font-bold mb-5" onClick={()=>setShowModal(true)} >
        Spot Registration
                        {console.log(singleRegistrationData,'setSingleRegistrationData')}
     <SingleRegistration 
      open={showModal}
      setOpen={setShowModal}
      setSingleRegistrationData={setSingleRegistrationData}
     />

     </button>
    </div >

  );
}

export default BulkRegistration