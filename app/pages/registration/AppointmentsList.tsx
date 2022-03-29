import { NextPage } from "next";
import directAppointment from "../../services/doctorappointment.sevice";
import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
const AppointmentsList: NextPage = () => {
    const [AppntList, setApplist] = useState<any>([]);
    //code for fetching booked appointments list
    const AppointmentsList = async () => {
        let data = {
            startDate: 1646118912,
            patientId: localStorage.getItem("appuserid"),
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
            <div className="bg-white overflow-hidden">
                <div className="px-4 py-5 sm:px-6">            
                    <div className="-my-2 overflow-x-auto" style={{ maxHeight: "400px" }}>
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-gray-50">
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
                                                Appointment Type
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
                                                Appointment Id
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
                                            <th
                                                scope="col"
                                                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Reason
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
                                                    {Appdata?.bookingType}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                     {moment(new Date(Appdata?.scheduleAt * 1000)).utc(true).format("YYYY-MM-DD hh:mm:ss")}                                                    
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                     {Appdata?.appointmentId}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.requestedSpeciality}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.status}
                                                </td>
                                                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                    {Appdata?.declineInfo?.reason}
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