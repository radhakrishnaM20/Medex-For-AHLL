import axios from "axios";
import Link from "next/link";

const RecentOrders = () => {

    const callAPI = async () => {
        
            const res = await axios.get(`https://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=1655424000&endEpoch=1655510400`);
            console.log("API data",res);
    
    };
  return (
<section aria-labelledby="recent-hires-title">
                  <div className="rounded-lg bg-white overflow-hidden shadow">
                    <div className="p-6">
                      <h2 className="text-base font-medium text-gray-900" id="recent-hires-title">
                        Recent Orders
                      </h2>

                      <div className="flow-root mt-6">
                        <ul role="list" className="-my-5 divide-y divide-gray-200">
                          
                            <li  className="py-4">
                              <div className="flex items-center space-x-4">
                                
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">name</p>
                                  <p className="text-sm text-gray-500 truncate"> orderId</p>
                                </div>
                                <div>
                                  <a
                                    className="inline-flex items-center shadow-sm px-2.5 py-0.5 border border-gray-300 text-sm leading-5 font-medium rounded-full text-gray-700 bg-white hover:bg-gray-50"
                                  >
                                    View
                                  </a>
                                </div>
                              </div>
                            </li>
                          
                        </ul>
                      </div>
                      <div className="mt-6">
                        <Link href={{pathname: '/billing/openBill',}}> 
                        <a
                          className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                        >
                          View all
                        </a></Link>
                        

                        <button onClick={callAPI}>Make API Call</button>
                      </div>
                    </div>
                  </div>
                </section>  )
}

export default RecentOrders