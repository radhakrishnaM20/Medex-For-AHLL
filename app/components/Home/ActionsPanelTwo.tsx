import React, { useEffect } from "react";
import {
    AcademicCapIcon,
    BadgeCheckIcon,
    CalendarIcon,
    CashIcon,
    ClockIcon,
    ExclamationCircleIcon,
    ReceiptRefundIcon,
    DocumentReportIcon,
    ShoppingCartIcon,
    ViewListIcon,
    CubeIcon,
    UsersIcon,
    UserGroupIcon,
    ClipboardListIcon,
} from "@heroicons/react/outline";
import { SearchCommandPalette } from "./SearchCommandPalette";
import { useState } from "react";
import { CollectionOutline } from "heroicons-react";
import { useRouter } from "next/router";
import { useAppSelector } from "../../redux/hooks";
import config from "../../config";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";

const actions = [

    {
        name: "Billing",
        href: "/billing/openBill",
        icon: ShoppingCartIcon,
        current: false,
        value: "billing",
    },
    {
        name: "Fulfillment",
        href: "/fulfillments/dashboard",
        icon: CashIcon,
        current: false,
        value: "fullfillment",
    },
    {
        name: "Emr Studio",
        href: config.getEmrStudioUrl(),
        icon: CalendarIcon,
        current: false,
        value: "emr_studio",
    },
    {
        name: "Scm",
        href: config.getScmUrl(),
        icon: ReceiptRefundIcon,
        current: false,
        value: "scm",
    },
    {
        name: "Masters",
        href: "https://medex-play-iam.web.app",
        icon: AcademicCapIcon,
        current: false,
        value: "masters",
    },
    {
        name: "Approval Desk For User",
        href: "/cancellation/cancellationDashboard",
        icon: ExclamationCircleIcon,
        current: false,
        value: "approvals",
    },
    {
        name: "Approval Desk For All",
        href: "/commanApprovalDashboard/commanApproval",
        icon: ExclamationCircleIcon,
        current: false,
        value: "approvals",
    },
    {
        name: "Discount Plans",
        href: "/discountPlan/getAllDiscountPlans",
        icon: CollectionOutline,
        current: false,
        value: "discount_plans",
    },
    {
        name: "Orders Charts",
        href: "/billing/OrdersStatusPage",
        icon: ReceiptRefundIcon,
        current: false,
        value: "ordersChart",
    },
    {
        name: "Regenerate Invoice Dashboard",
        href: "/regenerateBill/regenerateBill",
        icon: DocumentReportIcon,
        current: false,
        value: "regenerateInvoice",
    },
    {
        name: "Leads",
        href: "/leads/dashboard",
        icon: UserGroupIcon,
        current: false,
        value: "leads",
    },

    {
        name: "Phlebo",
        href: "/phlebo/phleboDashboard",
        icon: ReceiptRefundIcon,
        current: false,
        value: "phlebo",
    },
    {
        name: "Sample Transfer",
        href: "/phlebo/sampleTransfer",
        icon: ShoppingCartIcon,
        current: false,
        value: "phlebo",
    },
    {
        name: "Radiology Dashboard",
        href: "/Radiology/radilogyDashboard",
        icon: ReceiptRefundIcon,
        current: false,
        value: "radiologyDashBoard",
    },
    {
        name: "Cardiology Dashboard",
        href: "/cardiology/cardiologyDashboard",
        icon: ReceiptRefundIcon,
        current: false,
        value: "cardiologyDashBoard",
    },
    {
        name: "Sub Group Configration",
        href: "/sku/skuSubgroup",
        icon: ReceiptRefundIcon,
        current: false,
        value: "skuGroupConfig",
    },
    {
        name: "Reports Dashboard",
        href: "/reportDashboard/reportDashboard",
        icon: DocumentReportIcon,
        current: false,
        value: "reportsDashboard",
    },
    {
        name: "MIS Reports",
        href: "/reports/reportsExample",
        icon: DocumentReportIcon,
        current: false,
        value: "misDashboard",
    },

    {
        name: "Registered User Dashboard",
        href: "/dashboard/registeredUserDashboard",
        icon: ReceiptRefundIcon,
        current: false,
        value: "registered_users",
    },
    {
        name: "Refund Dashboard",
        href: "/refundDashboard/refundDashboard",
        icon: ReceiptRefundIcon,
        current: false,
        value: "refundDashBoard",
    },
    {
        name: "Deposits",
        href: "/Deposits/depositDashboard",
        icon: CollectionOutline,
        current: false,
        value: "deposits",
    },
    {
        name: "Templates Dashboard",
        href: "/specialityTemplates/templatesDashboard",
        icon: ClipboardListIcon,
        current: false,
        value: "templates",
    },
    {
        name: "Scm Dashboard",
        href: "/scm/scmDashboard",
        icon: CubeIcon,
        current: false,
        value: "scmTemplate",
    },

    {
        name: "RateCard Approval",
        href: "/rateCardApprovalDashBoard/approvalDashboard",
        icon: CollectionOutline,
        current: false,
        value: "ratecard_approvals",
    },
    {
        icon: ReceiptRefundIcon,
        name: "Invoice DashBoard",
        href: "/invoiceDashBoard/invoiceDashBoard",
        iconForeground: "text-purple-700",
        iconBackground: "bg-purple-50",
        value: "invoiceDashboard",
    },
    {
        name: "Temporal",
        href: config.getTemporalInfo(),
        icon: DocumentReportIcon,
        current: false,
        value: "temporal",
    },
];

const secondaryActions = [
    {
        icon: AcademicCapIcon,
        name: "Masters",
        href: "https://medex-play-iam.web.app",
        iconForeground: "text-orange-700",
        iconBackground: "bg-orange-50",
        value: "masters",
    },
    {
        icon: ExclamationCircleIcon,
        name: "Approval Desk For User",
        href: "/cancellation/cancellationDashboard",
        iconForeground: "text-red-700",
        iconBackground: "bg-red-50",
        value: "approval_desk",
    },
    {
        icon: ExclamationCircleIcon,
        name: "Approval Desk For All",
        href: "/commanApprovalDashboard/commanApproval",
        iconForeground: "text-red-700",
        iconBackground: "bg-red-50",
        value: "approval_desk",
    },

    {
        icon: CollectionOutline,
        name: "Discounts",
        href: "/discountPlan/getAllDiscountPlans",
        iconForeground: "text-orange-700",
        iconBackground: "bg-orange-50",
        value: "discounts",
    },
    {
        name: "Doctor Tariff Plan",
        href: "/DoctorTariffPlan/createDoctorTariffPlan",
        icon: CollectionOutline,
        current: false,
    },
    {
        icon: ViewListIcon,
        name: "Doctor Tariff List",
        href: "/DoctorTariffPlan/getAllDoctorTariffPlan",
        iconForeground: "text-red-700",
        iconBackground: "bg-red-50",
    },
    {
        icon: ViewListIcon,
        name: "Credit Notes",
        href: "/billing/creditNoteList",
        iconForeground: "text-red-700",
        iconBackground: "bg-red-50",
        value: "credit_notes",
    },
    {
        icon: CubeIcon,
        name: "Scm Dashboard",
        href: "/scm/scmDashboard",
        iconForeground: "text-red-700",
        iconBackground: "bg-red-50",
        value: "scmTemplate",
    },
];

function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
}

const ActionsPanelTwo = () => {
    const [searchField, setSearchField] = useState(false);
    const [show, setShow] = useState(false);
    const [open, setOpen] = useState(true);
    const router = useRouter();
    // const loggedInUser: any = useAppSelector((state) => state?.preferences);
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [firstActionList, setFirstActionList] = useState([]);
    const [secActionList, setSecondActionList] = useState([]);


    // const exchangeToken = localStorage.getItem("exchangeToken");

    function SearchModalViewHandler(action: any) {
        // console.log(action, "action data");
        // console.log(action.name, action.name === "Registration");
        switch (action.name) {
            case "Registration":
                // console.log("Opening registration ");
                setSearchField(!searchField);
                setShow(true);
                break;
            default:
                router.push(action.href);
                break;
        }
    }
    let getScopes: any = [];

    getScopes = useAppSelector(
        (state: any) => state?.preferences
    );

    useEffect(() => {
        if (getScopes?.length > 0) {
            const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.AHLL_APP_SCOPES);

            const firstScopesToDisplay: any = [];
            const secondaryScopesToDisplay: any = [];

            let userPreferences = getScopes?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)


            const navPreferences = userPreferences && userPreferences.preferenceInfo ?
                Object.keys(userPreferences.preferenceInfo).map((key) => ({
                    key: key,
                    value: userPreferences.preferenceInfo[key]
                })) :
                [];


            actions.map((allScopes) => {
                navPreferences?.map((scopes: any) => {
                    if (scopes?.key === allScopes?.value && scopes?.value?.isEnabled) {
                        firstScopesToDisplay.push(allScopes);

                    }
                });
            });
            console.log(`firstScopesToDisplay`, config.getTemporalInfo())
            secondaryActions?.map((secAction) => {
                let objexist = scopesFromPreference?.[0]?.preferenceInfo?.appScopes?.filter((preferenceScopes: any) => preferenceScopes === secAction?.value);
                // console.log(objexist, objexist.length, "loggedInUserPreferences----");
                if (objexist?.length > 0) {
                    secondaryScopesToDisplay.push(secAction);
                }
                // scopesFromPreference?.[0]?.preferenceInfo?.appScopes?.map((preferenceScopes: any) => {
                //   console.log(preferenceScopes, secAction?.value,"loggedInUserPreferences----")
                //   if (preferenceScopes == secAction?.value) {
                //     secondaryScopesToDisplay.push(secAction);
                //   }
                // });
            });
            setFirstActionList(() => firstScopesToDisplay);
            setSecondActionList(() => secondaryScopesToDisplay);
        }

        // if (exchangeToken) {
        //   getScopesFromPreference();
        // }
    }, [getScopes, getScopes?.length]);

    const getScopesFromPreference = async () => {
        const getScopes: any = useAppSelector(
            (state: any) => state?.preferences
        );
        const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.AHLL_APP_SCOPES);


        const firstScopesToDisplay: any = [];
        const secondaryScopesToDisplay: any = [];
        actions.map((frstAction) => {
            scopesFromPreference?.map((preferenceScopes: any) => {
                if (preferenceScopes == frstAction?.value) {
                    firstScopesToDisplay.push(frstAction);
                }
            });
        });
        secondaryActions.map((secAction) => {
            scopesFromPreference?.map((preferenceScopes: any) => {

                if (preferenceScopes == secAction?.value) {
                    secondaryScopesToDisplay.push(secAction);
                }
            });
        });
        // console.log(

        //   scopesFromPreference,actions,
        //   "action scopes to disoplay"
        // );

        setFirstActionList(firstScopesToDisplay);
        setSecondActionList(secondaryScopesToDisplay);
    };
    return (
        <div>
            <SearchCommandPalette
                show={show}
                setShow={setShow}
                setSearchField={setSearchField}
            />
            <div className="flex justify-start pt-16 h-[100%] mb-4 pb-4">
                <div className="block relative p-4 rounded shadow-md bg-white w-[50%] ml-4">
                    <label
                        htmlFor="title"
                        className="absolute -top-4 left-2 -mt-px inline-block bg-black text-xs font-medium text-gray-900"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className=" size-14">
                            <rect x="0" y="0" width="24" height="24" fill="black" />
                            <rect x="0.5" y="0.5" width="23" height="23" stroke="black" strokeWidth="1.5" fill="none" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4h3m3 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" stroke="white" />
                        </svg>
                    </label>
                    <div className="ml-[70%]">
                        <span className="text-gray-400 text-base text-sm leading-tight font-medium mb-2">
                            Orders
                        </span>
                        <h5 className="text-gray-900 pt-1 text-md font-bold mb-2">
                            Retail
                        </h5>
                    </div>
                </div>
                <div className="block relative p-4 rounded shadow-md bg-white w-[50%] ml-4">
                    <label
                        htmlFor="title"
                        className="absolute -top-4 left-2 -mt-px inline-block bg-white  text-xs font-medium text-gray-900"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-14">
                            <rect x="0" y="0" width="24" height="24" fill="#2196f3" />
                            <rect x="0.5" y="0.5" width="23" height="23" stroke="#2196f3" strokeWidth="1.5" fill="none" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4h3m3 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" stroke="white" />
                        </svg>
                    </label>
                    <div className="ml-[70%]">
                        <span className="text-gray-400 text-base text-sm leading-tight font-medium mb-2">
                            Orders
                        </span>
                        <h5 className="text-gray-900 pt-1 text-md font-bold mb-2">
                            Corporate
                        </h5>
                    </div>
                </div>
                <div className="block relative p-4 rounded shadow-md bg-white w-[50%] ml-4">
                    <label
                        htmlFor="title"
                        className="absolute -top-4 left-2 -mt-px inline-block bg-white  text-xs font-medium text-gray-900"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-14">
                            <rect x="0" y="0" width="100" height="100" fill="#16a34a" />
                            <rect x="0.5" y="0.5" width="100" height="100" stroke="#16a34a" strokeWidth="1.5" fill="none" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4h3m3 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" stroke="white" />
                        </svg>

                    </label>
                    <div className="ml-[70%]">
                        <span className="text-gray-400 text-base text-sm leading-tight font-medium mb-2">
                            Deposits
                        </span>
                        <h5 className="text-gray-900 pt-1 text-md font-bold mb-2">
                        Deposits
                        </h5>
                    </div>
                </div>
                <div className="block relative p-4 rounded shadow-md bg-white w-[50%] ml-4">
                    <label
                        htmlFor="title"
                        className="absolute -top-4 left-2 -mt-px inline-block bg-white  text-xs font-medium text-gray-900"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-14">
                            <rect x="0" y="0" width="100" height="100" fill="#e11d48" />
                            <rect x="0.5" y="0.5" width="100" height="100" stroke="#e11d48" strokeWidth="1.5" fill="none" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4h3m3 0a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" stroke="white" />
                        </svg>

                    </label>
                    <div className="ml-[70%]">
                        <span className="text-gray-400 text-base text-sm leading-tight font-medium mb-2">
                        Orders
                        </span>
                        <h5 className="text-gray-900 pt-1 text-md font-bold mb-2">
                            CAP 
                        </h5>
                    </div>
                </div>
            </div>
            <section
                aria-labelledby="quick-links-title"
                className="flex flex-col gap-y-8"
            >
                <div className="rounded-lg bg-gray-50 overflow-hidden border divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
                    <h2 className="sr-only" id="quick-links-title">
                        Quick links
                    </h2>
                    {/* {firstActionList?.map((action: any, actionIdx) => (
                        <div
                            onClick={() => SearchModalViewHandler(action)}
                            key={action.name}
                            className={classNames(
                                actionIdx === 0
                                    ? "rounded-tl-lg rounded-tr-lg sm:rounded-tr-none"
                                    : "",
                                actionIdx === 1 ? "sm:rounded-tr-lg" : "",
                                actionIdx === firstActionList.length - 2
                                    ? "sm:rounded-bl-lg"
                                    : "",
                                actionIdx === firstActionList.length - 1
                                    ? "rounded-bl-lg rounded-br-lg sm:rounded-bl-none"
                                    : "",
                                "flex flex-row justify-between items-center cursor-pointer group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-cyan-500"
                            )}
                        >
                            <div className="flex flex-row items-center gap-4">
                                <div>
                                    <span
                                        className={classNames(
                                            action.iconBackground,
                                            action.iconForeground,
                                            "rounded-lg inline-flex p-3 ring-4 ring-white"
                                        )}
                                    >
                                        <action.icon className="h-6 w-6" aria-hidden="true" />
                                    </span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium">{action.name}</h3>
                                </div>
                            </div>
                            <div
                                className="pointer-events-none top-6 right-6 text-gray-300 group-hover:text-gray-400"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-6 w-6"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                </svg>
                            </div>
                        </div>
                    ))} */}
                </div>

                {secActionList?.map((action: any, actionIdx) => (
                    <>
                        <div className={actionIdx === 2 ? "rounded-lg bg-gray-50 overflow-hidden border divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px" : "rounded-lg bg-white grid-cols-2 divide-y-none overflow-hidden border-none sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px"}>
                            <div
                                onClick={() => SearchModalViewHandler(action)}
                                key={action.name}
                                className={classNames(
                                    actionIdx === 0
                                        ? "rounded-tl-lg rounded-tr-lg sm:rounded-tr-none"
                                        : "",
                                    actionIdx === 1 ? "sm:rounded-tr-lg" : "",
                                    actionIdx === actions.length - 2 ? "sm:rounded-bl-lg" : "",
                                    actionIdx === actions.length - 1
                                        ? "rounded-bl-lg rounded-br-lg sm:rounded-bl-none"
                                        : "",
                                    "flex flex-row justify-between items-center cursor-pointer group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-cyan-500"
                                )}
                            >
                                <div className="flex flex-row items-center gap-4">
                                    <div>
                                        <span
                                            className={classNames(
                                                action.iconBackground,
                                                action.iconForeground,
                                                "rounded-lg inline-flex p-3 ring-4 ring-white"
                                            )}
                                        >
                                            <action.icon className="h-6 w-6" aria-hidden="true" />
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-medium">{action.name}</h3>
                                    </div>
                                </div>
                                <div
                                    className="pointer-events-none top-6 right-6 text-gray-300 group-hover:text-gray-400"
                                    aria-hidden="true"
                                >
                                    <svg
                                        className="h-6 w-6"
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </>
                ))}
            </section>
        </div>
    );
};

export default ActionsPanelTwo;
