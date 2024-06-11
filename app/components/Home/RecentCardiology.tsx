import React from "react";
import Link from "next/link";
import { useEffect, useState } from "react";
import Router from "next/router";
import { Bar } from 'react-chartjs-2';
import { dateNew } from "../Billing/ReUsableFunctions";
import { CardiologyStatus, MedexOrderStatus, medexOrderStatusDisplayName, MedexOrderType } from "../../models/MedexOrder";
import { useAppSelector } from "../../redux/hooks";
import radiologyService from "../../services/radiology.service";
import cardiologyService from "../../services/cardiology.service";

const RecentCardiology = () => {

    const [radiologyData, setRadiologyData] = useState<any>();

    let currentTimeStamp = Math.floor(new Date().getTime() / 1000);
    let date: any = new Date();
    date.setHours(0, 0, 0, 0);
    let startTimeStamp = date / 1000;

    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );

    useEffect(() => {
        getDiagnosisItems();
    }, [loggedInUser]);

    const getDiagnosisItems = async () => {
        let filters: any = {};
        filters["facilityId"] =
            loggedInUser?.decodedTokenInfo?.facility?.facilityId;

        if (loggedInUser?.decodedTokenInfo?.facility?.facilityId === undefined) {
            return
        } else {
            const getCollection = await cardiologyService.cardiologyTests(filters);
            const top = getCollection?.data?.data.sort((a: any, b: any) => b?.metaInfo?.updatedAt - a?.metaInfo?.updatedAt);// filtered.sort();
            let arr = [];
            for (let i = 0; i < 6; i++) {
                if (top[i]) arr.push(top[i]);
            }
            setRadiologyData(arr);
        }
    };

    return (
        <div className="flex w-[99%] bg-white shadow-lg overflow-hidden rounded">
            <div className="p-6 w-full">
                <h2
                    className="text-base font-medium text-gray-900"
                    id="recent-hires-title"
                >
                    Cardiology
                </h2>
                <div className="flow-root mt-6">
                    <ul role="list" className="-my-5 divide-y divide-gray-200">
                        <table className="w-full">
                            <thead>
                                <tr>
                                    <th className="font-bold text-sm text-secondary-500">Customer Name</th>
                                    <th className="font-bold text-sm text-secondary-500">Bill Date</th>
                                    <th className="font-bold text-sm text-secondary-500">Test</th>
                                    <th className="font-bold text-sm text-secondary-500">Status</th>
                                </tr>
                            </thead>
                            <tr>
                                <td colSpan={4}>
                                    <hr />
                                </td>
                            </tr>
                            <tbody>
                                {radiologyData && radiologyData.map((res: any, idx: any) => (
                                    <tr key={idx}>
                                        <td className="text-sm text-center pt-4 text-gray-500 capitalize">
                                            {res?.customerInfo?.fullName}
                                        </td>
                                        <td className="text-sm text-center pt-4 text-gray-500">
                                            {dateNew(res?.metaInfo?.createdAt)}
                                        </td>
                                        <td className="text-sm text-center pt-4 text-gray-500">
                                            {res.testName}
                                        </td>
                                        <td className="text-center pt-4">
                                        <span
                          className={
                            res?.status === CardiologyStatus.PENDING
                              ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              :  res?.status === CardiologyStatus.REPORT_CANCELLED || res?.status === CardiologyStatus.CANCELLED
                              ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                              :res?.status === CardiologyStatus.PATIENT_ARRIVED
                              ? "bg-yellow-100 text-yellow-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-yellow-200 dark:text-yellow-900 capitalize"
                              : res?.status === CardiologyStatus.REPORT_DRAFTED
                              ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                              : res?.status ===
                                CardiologyStatus.REPORT_SIGNED_OFF
                              ? "bg-green-200 text-green-900 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                              : res?.status ===
                                  CardiologyStatus.REPORT_REVERTED_FOR_ADDENDUM ||
                                res?.status ===
                                  CardiologyStatus.REPORT_REVERTED_FOR_AMENDMENT
                              ? "bg-red-100 text-red-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-red-200 dark:text-red-900 capitalize"
                              : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                          }
                        >
                          {res?.status === 'cancel' ? "cancelled":res?.status}
                        </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </ul>
                </div>
                <div className="mt-6">
                    <Link href={{ pathname: "/cardiology/cardiologyDashboard" }}>
                        <a className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                            View all
                        </a>
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default RecentCardiology;