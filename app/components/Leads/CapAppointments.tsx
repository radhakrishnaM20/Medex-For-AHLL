import moment from "moment";
import React, { Fragment, useEffect, useState } from "react";
import { useRouter } from "next/router"; //Router,
import { dateNew } from "../../components/Billing/ReUsableFunctions";
import { useAppSelector } from "../../redux/hooks";
import Loader from "../../components/Billing/Loader";
import ordersService from "../../services/orders.service";
import CapViewPopup from "./CapViewPopup";
import Model from "../Billing/model";

const CapAppointments = ({ appUserDisplayId }: any) => {
    const router = useRouter()
    const [appoitmentsList, setAppointmentsList] = useState<any>([]);
    const [loading, setLoading] = useState(false);
    const [viewPopupState, setViewPopupState] = useState(false);
    const [bookAppointmentData, setBookAppointmentData] = useState("");
    const [consultationDoctorData, setConsultationDoctorData] = useState<any>({});
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [capAppointmentData, setCapAppointmentData] = useState("");
    const [openModal, setOpenModal] = useState(false);
    const getAppointmentsByUser = async () => {
        setOpenModal(()=>true);
        setLoading(true);
        const medexUser = await ordersService.getCAPAppointmentsAppUserDisplayId(loggedInUser?.decodedTokenInfo?.facility?.facilityId, appUserDisplayId,loggedInUser?.decodedTokenInfo?.authToken);
        setAppointmentsList(
            medexUser?.data?.capOrders?.sort((a: any, b: any) => b?.appointmentDate - a?.appointmentDate)
        );
        setLoading(false);
        setOpenModal(()=>false);
    };
    useEffect(() => {
        getAppointmentsByUser();
    }, [appUserDisplayId, loggedInUser?.decodedTokenInfo?.facility?.facilityId]);

   
    const openViewPopup = (res: any) => {
        setViewPopupState(true);
        setCapAppointmentData(() => res)
      };
    return (
        <>
        <Model onClose={() => setOpenModal(false)} show={openModal} />
            {loading ? (
                <Loader open={loading} setOpen={setLoading} />
            ) : (
                <div className="pt-6 py-5">
                    <div className="md:rounded-lg -mt-[17px] max-h-[25rem] overflow-y-scroll">
                        <table className="w-full divide-y divide-gray-200 bg-white shadow ring-1 ring-black ring-opacity-5 mb-6">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Sno
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Appointment ID
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Appointment Date
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                       H.B Order ID
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        UHID
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Name
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Mobile.No
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Bill.No
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Created At
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Employer Name
                                    </th>

                                    <th
                                        scope="col"
                                        className="text-left px-14 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Status
                                    </th>
                                    <th
                                        scope="col"
                                        className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider"
                                    >
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 bg-white">
                                {appoitmentsList.sort()?.map((appopintmentData: any, idx: any) => (
                                    <tr key={idx}>
                                        <>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {idx + 1}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.capAppointmentDisplayId ? appopintmentData?.capAppointmentDisplayId : appopintmentData?.capAppointmentId ? appopintmentData?.capAppointmentId : "--"}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500 whitespace-nowrap">
                                                {moment(appopintmentData?.preferedTime * 1000).format('DD-MM-YYYY')}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500 whitespace-nowrap">
                                                {appopintmentData?.hbOrderId}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.customerInfo?.uhid}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.customerInfo?.fullName}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.customerInfo?.phone}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.billedInfo?.orderBillId?appopintmentData?.billedInfo?.orderBillId:'--'}
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {
                                                    moment(appopintmentData?.metaInfo?.updatedAt * 1000).format('DD-MM-YYYY')
                                                }
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {
                                                    appopintmentData?.employerInfo?.employerName
                                                }
                                            </td>
                                            <td className="text-left px-6 py-4 text-sm font-medium text-gray-500">
                                                {appopintmentData?.status}
                                            </td>

                                            <td className="text-left px-6 py-4 text-sm font-medium text-cyan-500">
                                                <div className="space-x-3 space-y-3">
                                                    <div
                                                        className="relative before:z-10 before:absolute before:-left-[1rem] before:-top-3 before:w-max before:max-w-xs before:-translate-x-1/4 before:-translate-y-full before:rounded-lg before:bg-gray-700 before:px-2 before:py-1.5 before:text-white before:invisible before:content-[attr(data-tip)] after:z-10 after:absolute after:-left-[1px] after:-top-3 after:h-0 after:w-0 after:-translate-x-1/4 after:border-8 after:border-t-gray-700 after:border-l-transparent after:border-b-transparent after:border-r-transparent after:invisible hover:before:visible hover:after:visible"
                                                        data-tip="Open order"
                                                    >
                                                        <button onClick={() => openViewPopup(appopintmentData)}
                                                            className="text-indigo-600 "
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                className="h-6 w-6 hover:fill-slate-300 "
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                stroke="currentColor"
                                                            >
                                                                <path d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>
                                        </>
                                    </tr>
                                ))}
                                {appoitmentsList.length === 0 ? (
                                    <tr>
                                        {" "}
                                        <td
                                            className="px-6 py-4 text-sm font-medium text-500 text-start"
                                            colSpan={6}
                                        >
                                            No Orders Found
                                        </td>{" "}
                                    </tr>
                                ) : (
                                    ""
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            <div>
        <CapViewPopup
          open={viewPopupState}
          setOpen={setViewPopupState}
          capAppointmentData={capAppointmentData}
        //   convertToOrder={convertToOrder}
        />
      </div>
        </>
    );
};
export default CapAppointments;

function isFloat(num: number) {
    return typeof num === "number" && !Number.isInteger(num)
}
