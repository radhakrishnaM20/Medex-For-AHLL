import React, { useEffect, useState } from "react"
import employerSettings from "../../services/employer.service"
import { useRouter } from "next/router";

const PackageList = () => {
    const router = useRouter()
    const [packagelist, setPackageList] = useState([])
    const packageList = async()=>{
        const list = await employerSettings.getPackages()
        setPackageList(list?.data?.Packages)
    }

    useEffect(()=>{
        packageList()
    },[])

    return(
<>
<div className="h-full w-full px-4 sm:px-8 lg:px-8">
        <div className="sm:flex sm:items-center">
          <div className="sm:flex-auto">
            <h1 className="text-xl m-4 font-semibold text-gray-900">
              Packages Dashboard
            </h1>
          </div>
          <div className='flex justify-end p-5 '>
        <button
          type="button"
          onClick={(e) => router.push("/corporate/packages")}
          className="relative inline-flex items-center bg-indigo-600 py-2 pl-3 pr-4 border border-transparent rounded-l-md shadow-sm text-white"

        >{"Add Package"}
          </button>
      </div>

          <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none">
            {/* <button
            type="button"
            className="inline-flex items-center m-4 justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 sm:w-auto"
          >
            Add Deposit
          </button> */}
          </div>
        </div>
        <div className="max-h-full w-full overflow-hidden">
        <div className="h-full px-2 py-5 sm:px-3">
          <div className="-my-2 overflow-x-auto" style={{ maxHeight: "76vh" }}>
            <div className="inline-block min-w-full py-2 align-middle md:px-1">
              <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-white">
                    <tr>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sno
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                       Package Id
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider "
                      >
                        Package Name
                      </th>

                     

                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Package Amount
                      </th>
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Sponsorship percent
                      </th>
                     
                     
                      
                     
                      <th
                        scope="col"
                        className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Edit Package
                      </th>
                    </tr>
                  </thead>
                  {packagelist ? packagelist.map((contest:any,idx:any)=>(
                  <tbody className="divide-y divide-gray-200 bg-white">
                    <tr key={idx}>
                    <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                              {idx + 1}
                            </td>
                            <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                              {contest?.packageId}
                            </td>
                            <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.packageName}
                            </td>
                            <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.packageAmount}
                            </td>
                            <td className="px-6 py-4  text-center whitespace-nowrap text-sm text-gray-500">
                            {contest?.sponsorshipPercent}
                            </td>
                            <td
                          className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                          onClick={() => {
                            router.push({
                                pathname: "/corporate/packages",
                                query: { packageId: contest?.packageId },
                              })
                          }}
                        >
                          <a
                            href="#"
                            className="text-indigo-600 hover:text-indigo-900"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-6 w-6"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </a>{" "}
                        </td>
                    </tr>



                  
                  </tbody>
                    ))
                    :null}
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
</>
    )
}


export default PackageList