import { NextPage } from "next";

const Bookappointment :NextPage =()=>{

return(

    <>
    
    <div className="bg-white shadow overflow-hidden sm:rounded-lg mt-5">
    <div className="px-4 py-5 sm:px-6">

       <h3 className="text-lg leading-6 font-medium text-gray-900"> Appointment Booking </h3>
       
    <div className="mt-2">
                      <div className="grid grid-cols-12 gap-6 mb-3">
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Name : 
                          </label>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Gender : 
                          </label>
                        </div>
                        <div className="col-span-6 sm:col-span-3 lg:col-span-4">
                          <label className="block text-sm font-medium text-gray-700">
                            Mobile No : 
                          </label>
                        </div>
                      </div>
                    </div>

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
                    <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                  <button
                    type="button"
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:col-start-1 sm:text-sm"
                   
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:col-start-2 sm:text-sm"
                  
                  >
                    Save
                  </button>
                </div>

    </div>
    </div>

   


    
    
    </>
)

}
export default Bookappointment