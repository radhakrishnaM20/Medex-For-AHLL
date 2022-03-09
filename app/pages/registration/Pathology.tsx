import { NextPage } from "next";
import { useState } from "react";
import pathologydata from "../../public/data/pathology.json"
const Pathology :NextPage =()=>{
const [pathlogytestid, Setpathlogytestid] = useState ("");
const [pathlogyCategoryTitle, SetpathlogyCategoryTitle] = useState("");
const [pathlogytestname, Setpathlogytestname] = useState("");
const [pathlogyspecimentype, Setpathlogyspecimentype] = useState("");
const [pathlogytestcost, Setpathlogytestcost] = useState("");

const showCategorydetails =async (testcd:any) => {
let testdt = testcd.split("|");
Setpathlogytestid(testdt[0]);
SetpathlogyCategoryTitle(testdt[1]);
Setpathlogytestname(testdt[2]);
Setpathlogyspecimentype(testdt[3]);
Setpathlogytestcost(testdt[4]);  
}

// add more functionality

const [testArr, setTestArr] = useState([]);

  const deleteRow = async (index:any, e:any) => {
    let data = testArr;
    data.splice(index, 1);

    setTestArr([...data]);
  };
 
  const addRow = async (e:any) => {  
    let obj1 = {
      id: 1,
      pathlogyCategoryTitle:pathlogyCategoryTitle,
      pathlogytestname: pathlogytestname,
      pathlogyspecimentype: pathlogyspecimentype,
      pathlogytestcost:pathlogytestcost
    };
    let data = testArr;
    data.push(obj1);
    setTestArr([...data]);
  };


return(

    <>
    <div className="bg-white overflow-hidden sm:rounded-lg mt-5">
    <div className="px-4 py-5 sm:px-6">

       <h3 className="text-lg leading-6 font-medium text-gray-900"> Radiology Booking </h3>    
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
                             value={pathlogyCategoryTitle}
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
                            value={pathlogyspecimentype}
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
                            value={pathlogytestcost}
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
              {item.radtestname}
              </td>
              <td className="px-3 py-1 text-sm text-gray-500">           
                {item.radCategoryTitle}
             </td>
             <td className="px-3 py-1 text-sm text-gray-500">           
                {item.radspecimentype}
             </td>
             <td className="px-3 py-1 text-sm text-gray-500">           
                {item.radtestcost}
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