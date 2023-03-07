import moment from "moment";
import React, { useEffect, useState } from "react";
import campService from "../../services/camp.service";
import { TrashIcon, PencilAltIcon, EyeIcon } from "@heroicons/react/outline";
import { useRouter } from "next/router";
import Router from "next/router";

function AllCamps() {
  const router = useRouter();
  const [allCamps, setAllCamps] = useState([]);

  useEffect(() => {
    getAllCamps();
  }, []);

  const getAllCamps = async () => {
    const callingCamps = await campService.getCampCollection();
    console.log(callingCamps?.data?.campCollection, "calling camps");
    setAllCamps(callingCamps?.data?.campCollection);
  };

  console.log(allCamps, "all camps");

  const timeStampToDateFormat = (timeStamp: any) => {
    return moment.unix(timeStamp).format("MM/DD/YYYY");
  };

  const deleteCamp = async (campId: any) => {
    console.log(campId, "camp in delete");
    await campService.deleteCamp(campId);
    getAllCamps();
  };

  const routeToPage = (campId: any, isEditable: boolean) => {
    Router.push({
      pathname: "./createCamp",
      query: { campId: campId, isEditable: isEditable },
    });
  };

  return (
    <div className="-mt-16 h-screen">
      <div className="flex justify-end mt-2 mr-2">
        <button
          className="bg-blue-500 hover:bg-blue-400 text-white mt-16 font-bold py-2 px-4 border-b-4 border-blue-700 hover:border-blue-500 rounded"
          onClick={() => router.push("./createCamp")}
        >
          New Camp
        </button>
      </div>
      <div className="rounded overflow-hidden shadow-lg mt-3 mb-3  grid grid-cols-6 gap-3 ">
        {allCamps?.map((camp: any) => (
          <div className=" border  s shadow-md hover:shadow-xl mb-2 cursor-pointer mx-2 rounded-lg col-span-2 ">
            <div className="px-6 py-4  ">
              <div className="font-bold text-xl  text-center ">
                {camp.campName}
              </div>
              <div className="flex justify-between mb-2 mt-2 text-gray-500">
                <p>{timeStampToDateFormat(camp.fromDate)}</p>
                <p>{timeStampToDateFormat(camp.toDate)}</p>
              </div>

              <div>
                <div className="flex">
                  <p className="">Camp Location : </p>
                  <p className="font-bold text-md "> {camp.campLocation}</p>
                </div>
                {console.log(camp, "camp rendering")}

                <div className="flex">
                  <p>Camp Size : </p>
                  <p className="font-bold text-md ">{camp.campSize}</p>
                </div>
                <div className="flex">
                  <p>Performing Centre : </p>
                  <p className="font-bold text-md ">
                    {camp.performingCentre?.map(
                      (facility: any) => `${facility.facilityName},`
                    )}
                  </p>
                </div>
              </div>
            </div>
            <div className="px-6 pt-4 pb-2 flex justify-between ">
              <div className="flex">
                <EyeIcon
                  className=" mr-1.5 h-8 w-6 mt-3  text-sky-500"
                  aria-hidden="true"
                  onClick={() => routeToPage(camp?.campId, false)}
                />
                <PencilAltIcon
                  className=" mr-1.5 h-8 w-6 mt-3  text-sky-500"
                  aria-hidden="true"
                  onClick={() => routeToPage(camp?.campId, true)}
                />
              </div>
              <div>
                {console.log(camp, "camp befor delete")}
                <TrashIcon
                  className=" mr-1.5 h-8 w-6 mt-3  text-red-500"
                  aria-hidden="true"
                  onClick={() => deleteCamp(camp.campId)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AllCamps;
