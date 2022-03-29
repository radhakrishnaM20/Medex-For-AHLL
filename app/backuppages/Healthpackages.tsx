import { NextPage } from "next";

const Healthpackages :NextPage =()=>{

return(

    <>
 
 <div className="p-3 bg-indigo-200 bg-opacity-25">
 <div className="bg-white overflow-hidden sm:rounded-lg">
    <div className="px-4 py-5 sm:px-6">

       <h3 className="text-lg leading-6 font-medium text-gray-900"> Health Packages </h3>    

                    <div className="mt-2">
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label
                            htmlFor="Gender"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Doctor Name
                          </label>
                          <select
                            id="doctitle"
                            name="doctitle"
                            autoComplete="doctitle"
                            //value={Gender}

                           
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          >
                            <option value="">Select</option>
                           
                          </select>
                        </div>

                        <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                          <label
                            htmlFor="Full Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Specialization
                          </label>
                          <input
                            type="text"
                            name="specialization"
                            id="specialization"
                            // value={FName}
                            autoComplete="address-level1"
                          
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>

                        <div className="col-span-12 sm:col-span-6 lg:col-span-4">
                          <label
                            htmlFor="Full Name"
                            className="block text-sm font-medium text-gray-700"
                          >
                            Consultation fee
                          </label>
                          <input
                            type="text"
                            name="fee"
                            id="fee"
                         
                            autoComplete="address-level1"
                           
                            className="mt-1 block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                            required
                          />
                        </div>
                      </div>
                    </div>
                
    </div>
    </div>
  </div>
  
    
    </>
)

}
export default Healthpackages