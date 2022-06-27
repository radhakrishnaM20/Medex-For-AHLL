//@ts-nocheck
import style from "./Billing.module.css";
// import AppUserId from "../../services/getAppUserId.service";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import {PaperClipIcon, PencilIcon} from "@heroicons/react/outline";
import {Pencil} from "heroicons-react";
import React from "react";

const BillInfo = ({ patientDetails }: any) => {
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const router = useRouter();

  let objOrderId = router.query.orderId;

  console.log(
    loggedInUser?.decodedTokenInfo?.facility?.facilityId,
    objOrderId,
    "logged in user id in billInfo"
  );

  return (
    <>
      <div className="p-4 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start sm:border-t sm:border-gray-200 sm:pt-5">
        <label htmlFor="country" className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2">
          Coorporate Package
        </label>
        <div className="mt-1 sm:mt-0 sm:col-span-7 inline-flex items-center">
          <select
              id="country"
              name="country"
              autoComplete="country-name"
              className="max-w-lg block focus:ring-indigo-500 focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
          >
            <option>United States</option>
            <option>Canada</option>
            <option>Mexico</option>
          </select>
          <div className="px-4">
            <a className="underline text-blue-800 mt-2 mr-2 cursor-pointer">
              View Items
            </a>
          </div>
        </div>
      </div>
    </>
  );
};

export default BillInfo;
