import React from 'react'

function ActionCentre() {
  return (
    <div>
         <div>
        <div className="flex px-4 mb-4">
          <p className="mt-2">Set Conducting Doctor As </p>
          <div>
            <select
              name=""
              id=""
              className="z-10 ml-4  cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
            >
              <option value="" hidden>
                Select
              </option>
              <option value="">1</option>
              <option value="">2</option>
              <option value="">3</option>
            </select>
          </div>
          <div className="flex ml-4 mt-2">
            <p>Complete All</p>
            <input
              type="checkbox"
              className="ml-2 mt-1 rounded cursor-pointer"
            />
          </div>
          <div className="flex ml-4 mt-2">
            <p>Validate All</p>
            <input
              type="checkbox"
              className="ml-2 mt-1 rounded cursor-pointer"
            />
          </div>
        </div>
        <div className="flex justify-between">
          <div className="flex mb-4 ">
            <div className="px-4">
              <button className="bg-transparent hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded">
                Save
              </button>
              <button className="bg-transparent ml-4 hover:bg-blue-500 text-blue-700 font-semibold hover:text-white py-1 px-4 border border-blue-500 hover:border-transparent rounded">
                Save & Print
              </button>
            </div>
            {/* <p className="mt-2">|</p> */}
            <div className="mt-2 flex ml-2">
              <a className="text-blue-500 cursor-pointer ">Manage Reports</a>
            </div>
            <p className=" mt-2 px-3">|</p>
            <div className="mt-2 flex ">
              <a className="text-blue-500 cursor-pointer ">
                Radiology Report List
              </a>
            </div>
          </div>
          <div className="mr-6 mb-4">
            <select
              name=""
              id=""
              className="z-10 cursor-pointer  bg-white divide-y divide-gray-100 rounded-lg shadow w-44 dark:bg-gray-700"
            >
              <option value="" hidden>
                Select
              </option>
              <option value="">1</option>
              <option value="">2</option>
              <option value="">3</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ActionCentre