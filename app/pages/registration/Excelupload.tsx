import { NextPage } from "next";
import { useState, useEffect, useRef } from "react";
import {OutTable, ExcelRenderer} from 'react-excel-renderer';
import Router,{useRouter} from "next/router";

const Excelupload: NextPage = () => {

  const [fileObject, setFileObject] = useState("");
  const [data, setData] = useState([]);

// const hiddenFileInput = useRef(null);
useEffect(() => {
  if (fileObject) {
    ExcelRenderer(fileObject, (err:any, resp:any) => {
      if (err) {
        console.log(err);
      } else {
        const modifyData = resp.rows?.slice(1)?.map((itm:any, index:any) => ({
          //time have a problem
         // trDate: new Date(itm[0] * 1000)?.toUTCString() || "",
          // trDate: itm[0] || "",
          title: itm[0] || "",
          fname: itm[1] || "",
          mname: itm[2] || "",
          lname: itm[3] || "",
          gender: itm[4] || "",
          dob: itm[5] || "",
          age: itm[6] || "",
          years: itm[7] || "",
          email: itm[8] || "",
          mobile: itm[9] || "",
          address: itm[10] || "",
          area: itm[11] || "",
          city: itm[12] || "",
          state: itm[13] || "",
          country: itm[14] || "",
          pincode: itm[15] || ""  

        }));
        setData(modifyData);
        // resp?.rows?.map()
        // console.log(resp);
      }
    });
  }
}, [fileObject]);

    return (
            <>    
             <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">  
                    <div className="-my-2 overflow-x-auto bg-white p-3 rounded-md">
                    <input
        type="file"
        onChange={(e:any) => {
          setFileObject(e.target.files[0]);
        }}
        // ref={hiddenFileInput}
        // style={{ display: "none" }}
        // accept='.csv, .ods, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel'
      />

                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                <thead>
          <tr>
            {/* {data[0]?.map((head) => (
              <th>{head}</th>
            ))} */}                         <th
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
        {/* ))} */}
       
          <tbody className="divide-y divide-gray-200 bg-white">
          {data?.map((item:any) => (
            <tr>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.title}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.fname}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.mname}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.lname}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.gender}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.dob}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.age}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.years}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.email}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.mobile}</td>

              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.address}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.area}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.city}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.state}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.country}</td>
              <td className="px-6 py-1 text-sm font-medium text-gray-900">{item?.pincode}</td>
           
            </tr>
      
        ))}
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
                    </div>
                </div>
            </div>



            </>       
            )        
        }
export default Excelupload



