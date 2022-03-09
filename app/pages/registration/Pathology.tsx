import { NextPage } from "next";
import { useState } from "react";
import pathologydata from "../../public/data/pathology.json"
const Pathology :NextPage =()=>{
const [testid, Setradtestid] = useState ("");
const [CategoryTitle, SetradCategoryTitle] = useState("");
const [testname, Setradtestname] = useState("");
const [specimentype, Setradspecimentype] = useState("");
const [testcost, Setradtestcost] = useState("");
const [pathTotalAmount, SetPathTotalAmount] = useState("0");

const showCategorydetails =async (testcd:any) => {
let testdt = testcd.split("|");
Setradtestid(testdt[0]);
SetradCategoryTitle(testdt[1]);
Setradtestname(testdt[2]);
Setradspecimentype(testdt[3]);
Setradtestcost(testdt[4]);  
}


// add more functionality

const [testArr, setTestArr] = useState<any>([]);

  const deleteRow = async (index:any, e:any) => {
    let data = testArr;
    //const pathltestprice = Object.entries(testArr[index]);
    //alert(objectArray[4][1]);
    // objectArray.forEach(([key, value]) => {
    //   console.log(key); // 'one'
    //   console.log(value); // 1
    // });

    let tprice=Object.entries(testArr[index])[4][1];
    data.splice(index, 1);
    setTestArr([...data]);
//    const result=Number(pathTotalAmount)-Number(tprice) as any;
    SetPathTotalAmount(Number(pathTotalAmount)-Number(tprice) as any);
    
  };
 
  const addRow = async (e:any) => {  
    let pathobj = {
      id: 1,
      pathcategorytitle:CategoryTitle,
      pathtestname: testname,
      pathspecimentype: specimentype,
      pathtestcost:testcost
    };
    let textexists="false";
    let data = testArr;
     let objectArray = Object.entries(data);
 
     objectArray.forEach(([key, value]) => {
     // console.log(key); // 'one'
      //console.log(value); // 1
    //  alert("Test Name : "+Object.entries(value)[2][1]);
      if(Object.entries(value)[2][1]==testname)
      {
        alert("Already added test details. Try another one...");
        textexists="true";
      }     
    }); 
    if(textexists=="false")
    {
    data.push(pathobj);
    setTestArr([...data]);    
    SetPathTotalAmount(Number(pathTotalAmount)+Number(testcost) as any);
    }
  };


return(

    <>
    <div className="bg-white overflow-hidden sm:rounded-lg mt-5">
    <div className="px-4 py-5 sm:px-6">

       <h3 className="text-lg leading-6 font-medium text-gray-900"> Pathology Booking </h3>    
                    <div className="mt-2">
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-3">
                          <label
                            htmlFor="Test Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Test Name
                          </label>
                          <select
                            id="textn"
                            name="textn"
                            autoComplete="Test Name"                             
                            onChange={(e) => showCategorydetails(e.target.value)}                          
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          >
                             <option value="">Select</option>
                             {pathologydata.PathologyTestsInfo.map((item: any, idx: any) => (
                              <option
                              value={
                                item?.testid +
                                "|" +
                                item?.CategoryTitle +
                                "|" +
                                item?.testname +
                                "|" +
                                item?.specimentype +
                                "|" +
                                item?.testcost
                                }
                              >
                              {item?.testname}
                              </option>
                              ))}
                                                 
                          </select>
                        </div>

                        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                          <label
                            htmlFor="Test Category"
                            className="block text-sm font-medium text-gray-700"
                          >
                           Test Category
                          </label>
                          <input
                            type="text"
                            name="textc"
                            id="textc"
                         
                            autoComplete="Test Category"
                             value={CategoryTitle}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>

                        <div className="col-span-12 sm:col-span-6 lg:col-span-3">
                          <label
                            htmlFor="Specimen Type"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Specimen Type
                          </label>
                          <input
                            type="text"
                            name="fee"
                            id="fee"
                            value={specimentype}
                            autoComplete="Specimen Type"
                           
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>

                        <div className="col-span-12 sm:col-span-6 lg:col-span-2">
                          <label
                            htmlFor="Cost"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Cost
                          </label>
                          <input
                            type="text"
                            name="fee"
                            id="fee"
                         
                            autoComplete="Cost"
                            value={testcost}
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>



                        <div className="col-span-12 sm:col-span-6 lg:col-span-1">
                         
                        <button
                    type="button" onClick={(e) => addRow(e)}
                    className="mt-6 bg-yellow-500 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                  
                  >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
</svg>
                  </button>
                        </div>


                      </div>
                    </div>



                    <div className="mt-3 overflow-x-auto">
        <div className="inline-block min-w-full py-2 align-middle md:px-1 lg:px-1">
          <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
            <table className="min-w-full divide-y divide-gray-300">
              <thead className="bg-gray-50">
                <tr>
                <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Test Name</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Test Category</th>                
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Specimen Type</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">Cost</th>
                  <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900">
                   Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white">
                
              {testArr.map((item:any, index:any) => (
        <tr key={item.id}x-description="Odd row">
          <td className="px-3 py-1 text-sm text-gray-500">           
              {item.pathtestname}
              </td>
              <td className="px-3 py-1 text-sm text-gray-500">           
                {item.pathcategorytitle}
             </td>
             <td className="px-3 py-1 text-sm text-gray-500">           
                {item.pathspecimentype}
             </td>
             <td className="px-3 py-1 text-sm text-gray-500">           
                {item.pathtestcost}
             </td>
              <td className="px-3 py-1 text-sm text-gray-500">
                  

                 <button
                    type="button"
                    onClick={e => deleteRow(index, e)}
                    className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-1 py-1 bg-white text-base font-medium text-red-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                   
                  >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
</svg>
                  </button>


              </td>
          
        
        </tr>
      ))}
        <tr>
          <td>Total Amount(in Rs.):{pathTotalAmount}</td>
        </tr>


               
                
              </tbody>
            </table>
          </div>
        </div>
      </div>




                    <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    className="mt-3 mr-2 inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                   
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="bg-cyan-600 border border-transparent rounded-md shadow-sm py-2 px-4 inline-flex justify-center text-sm font-medium text-white hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500"
                  
                  >
                    Save
                  </button>
                </div>

    </div>
    </div>
    
    
    </>
)

}
export default Pathology

