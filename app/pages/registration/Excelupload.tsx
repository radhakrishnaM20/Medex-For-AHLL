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
         

                  


                    </div>
                </div>
            </div>



            </>       
            )        
        }
export default Excelupload



