//@ts-nocheck
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import leadsService from "../../services/lead.service";
import Modal from "../Billing/Modal";
import ItemsList from "./ItemList";
import PatientInfo from "./patientInfo"
import Router from "next/router";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { LeadStatus } from "../../models/Lead";
import { MedexOrderStatus } from "../../models/MedexOrder";
import moment from "moment";
import NProgress from "nprogress";


function LeadsDashboard(medexUid: any) {
    const DEFAULT_DATE_RANGE: any = [
        moment().startOf("day"),
        moment().endOf("day"),
    ];

    const [leadList, setLeadList] = useState([])
    const [showModal, setShowModal] = useState(false);
    const [viewLead, setViewLead] = useState("")
    const [sourceView, setSourceView] = useState(false)
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [dateFilters, setDateFilters] = useState<any>({
        from: DEFAULT_DATE_RANGE[0].unix(),
        to: DEFAULT_DATE_RANGE[1].unix(),
    });
    const [selectedDateRanges, setSelectedDateRanges] =
        useState<any>(DEFAULT_DATE_RANGE);
    const list = async () => {
        let filters: any = {};
        const getAppScopes = await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.AHLL_APP_SCOPES
        );
        console.log(getAppScopes?.preferenceInfo?.appScopes, `getAppScopes`)
        let sourceFacilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId
        getAppScopes?.preferenceInfo?.appScopes.map((scopes: any) => {
            if (scopes === "create_leads") {
                filters["sourceFacilityId"] = sourceFacilityId
                setSourceView(true)
            }
            else {
                filters["facilityId"] = sourceFacilityId
                Object.assign(filters, dateFilters)
                setSourceView(false)
            }
        })

        console.log(filters, `filters123`)
        Promise.all([
            await leadsService.leadsList(filters)]).then(([leadsReponse]: any) => {
                NProgress.done();
                console.log("leadsReponse", leadsReponse?.data?.leads);
                setLeadList(leadsReponse?.data?.leads)
            })
            .catch((err) => {
                NProgress.done();
                const message = `Error Fetching Fulfillmets`;
                console.log(message, err);
                // toast.error(message);
            });
        // setLeadList(res?.data?.leads)
    }

    useEffect(() => {
        list()
    }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId])

    return (
        <>
            <div className="overflow-hidden">
                <div className="px-2 py-5 sm:px-3">
                    <div className="-my-2 overflow-x-auto" style={{ maxHeight: "800px" }}>
                        <div className="inline-block min-w-full py-2 align-middle md:px-1">
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                                <table className="min-w-full divide-y divide-gray-200">
                                    <thead className="bg-background">
                                        <tr>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Sno
                                            </th>


                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider "
                                            >
                                                Customer Name
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Mobile Number
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Preffered Time
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Preffered Facility
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Status
                                            </th>

                                            <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                view
                                            </th>
                                            {!sourceView ?
                                                <th
                                                    scope="col"
                                                    className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                                >
                                                    Convert
                                                </th>

                                                :  <th
                                                scope="col"
                                                className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                                            >
                                                Edit
                                            </th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 bg-white">
                                        {
                                            leadList?.length > 0 ?
                                                leadList?.map((res: any, idx: any) => (
                                                    <tr key={idx}>
                                                        <td className="text-left px-4 py-4 whitespace-nowrap text-sm text-gray-500">{idx + 1}</td>
                                                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">{res?.customerInfo?.fullName}</td>
                                                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">{res?.customerInfo?.phone}</td>
                                                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">{res?.preferedTime ? moment(res?.preferedTime * 1000)
                                                            .format('h:mm A MMMM Do, YYYY ') : ""}</td>
                                                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500">{res?.facilityInfo?.facilityName}</td>
                                                        <td className="text-left px-3 py-4 whitespace-nowrap text-sm text-gray-500"
                                                        >
                                                            <span
                                                                className={
                                                                    res?.leadStatus === LeadStatus.CREATED
                                                                        ? "bg-green-100 text-green-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-green-200 dark:text-green-900 capitalize"
                                                                        : res?.leadStatus === MedexOrderStatus.CONVERTED
                                                                            ? "bg-blue-100 text-blue-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-blue-200 dark:text-blue-800 capitalize"
                                                                            : "bg-purple-100 text-purple-800 text-sm font-medium mr-2 px-2.5 py-0.5 rounded-full dark:bg-purple-200 dark:text-purple-900 capitalize"
                                                                }
                                                            >{res?.leadStatus} </span>
                                                        </td>
                                                        <td
                                                            className="text-center px-3 py-4 whitespace-nowrap text-sm font-medium"
                                                        >
                                                            <button
                                                                onClick={() => {
                                                                    setViewLead(res)
                                                                    setShowModal(true)
                                                                }}
                                                            // className="cursor:alias bg-trasnparent hover:bg-blue-500 text-blue-500 hover:text-white font-normal font-sarif py-1 px-4 border border-blue-400 rounded w-20"
                                                            >
                                                                <div className="px-3 py-1 flex-nowrap ">
                                                                    <svg
                                                                        xmlns="http://www.w3.org/2000/svg"
                                                                        className="h-6 w-6"
                                                                        fill="none"
                                                                        viewBox="0 0 24 24"
                                                                        stroke="currentColor"
                                                                        strokeWidth="1"
                                                                    >
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                                                        />
                                                                        <path
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round"
                                                                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                                                        />
                                                                    </svg>
                                                                </div>
                                                            </button>
                                                        </td>
                                                        {!sourceView ?
                                                            <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                                <button
                                                                    disabled={res?.leadStatus === LeadStatus.CONVERTED}
                                                                    onClick={() => {
                                                                        Router.push({
                                                                            pathname: "../billing/retailBill",
                                                                            query: { leadId: res?.leadId },
                                                                        });
                                                                    }}
                                                                    className="text-primary-600 hover:text-primary-900"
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
                                                            </td>

                                                            :  <td className="text-center px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                            <button
                                                                disabled={res?.leadStatus === LeadStatus.CONVERTED}
                                                                onClick={() => {
                                                                    Router.push({
                                                                        pathname: "./createLead",
                                                                        query: { leadId: res?.leadId },
                                                                    });
                                                                }}
                                                                className="text-primary-600 hover:text-primary-900"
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
                                                        </td>}

                                                    </tr>
                                                )
                                                )
                                                :
                                                <td className="text-center py-4 ">No Data Found</td>
                                        }
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <Modal title="Leads" onClose={() => setShowModal(false)} show={showModal}>
                    <div>
                        <PatientInfo patientDetails={viewLead} />
                        <div>
                            <div className="w-full h-30" style={{ backgroundColor: "#f3f4f6" }}>
                                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                                        
                                    <dl className="grid grid-cols-2  gap-x-4 gap-y-4 sm:grid-cols-6">
                                        <div className="sm:col-span-1">
                                            <dt className="text-sm font-medium text-gray-500">
                                                Facility Name
                                            </dt>
                                            <dd className="mt-1 text-center mr-4 text-sm text-gray-900 inline-flex">
                                                <p>{viewLead?.facilityInfo?.facilityName}</p>
                                            </dd>
                                        </div>
                                        <div className="sm:col-span-2">
                                            <dt className="text-sm font-medium text-gray-500">
                                                Time
                                            </dt>
                                            <dd className="mt-1 text-center mr-4 text-sm text-gray-900 inline-flex">
                                                <p>{viewLead?.preferedTime ? moment(viewLead?.preferedTime * 1000)
                                                    .format('h:mm A MMMM Do, YYYY ') : ""}</p>
                                            </dd>
                                        </div>
                                    </dl>

                                </div>

                            </div>
                        </div>
                        <ItemsList tableItemData={viewLead?.lineItems} />
                    </div>

                </Modal>
            </div>
        </>
    );
}

export default LeadsDashboard;
