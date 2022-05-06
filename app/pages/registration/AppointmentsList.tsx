import { NextPage } from "next";
import directAppointment from "../../services/doctorappointment.sevice";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import Router, { useRouter } from "next/router";
const AppointmentsList: NextPage = () => {
    const [AppntList, setApplist] = useState<any>([]);
    const router = useRouter();
    //code for fetching booked appointments list
    const AppointmentsList = async () => {
        let data = {
            startDate: 1646118912,
            patientId: router.query.appuserid,
        };
        const appointmentListResult = await directAppointment.listAppointments(
            data
        );
        setApplist(appointmentListResult.data.data);
    };

    useEffect(() => {
        AppointmentsList();
    }, []);
    return (
        <>
            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">           
                    <div className="-my-2 overflow-x-auto" style={{ maxHeight: "400px" }}>
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-white">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Sno
                                            </th>
                                          
                                          
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Appointment Id
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Date/Time
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Appointment Type
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Speciality
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Status
                                            </th>
                                            {/* <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Reason
                                            </th> */}
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                               Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {AppntList.map((Appdata: any, idx: any) => (
                                            <tr key={idx}>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {idx + 1}
                                                </td>
                                               
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                     {Appdata?.appointmentId}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                     {moment(new Date(Appdata?.scheduleAt * 1000)).utc(true).format("DD-MM-YYYY hh:mm:ss")}                                                    
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.bookingType}
                                                </td>
                                             
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.requestedSpeciality}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.status}
                                                </td>
                                                {/* <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.declineInfo?.reason}
                                                </td> */}
                                                <td className="px-6 py-4 text-sm font-medium text-cyan-500">
                                                                <button className="mr-2 text-indigo-600 " >
                                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
  <path strokeLinecap="round" strokeLinejoin="round" d="M17 14v6m-3-3h6M6 10h2a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2zm10 0h2a2 2 0 002-2V6a2 2 0 00-2-2h-2a2 2 0 00-2 2v2a2 2 0 002 2zM6 20h2a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z" />
</svg>
                                                                </button>
                                                            </td>
                                            </tr>
                                        ))}
                                        {AppntList.length === 0 ? (<tr> <td className="px-6 py-4 text-sm font-medium text-500 text-center" colSpan={6} >No Appointments Found</td>  </tr>) : ("")}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )

}
export default AppointmentsList