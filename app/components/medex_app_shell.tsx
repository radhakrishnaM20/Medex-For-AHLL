/* eslint-disable react/no-unknown-property */
//@ts-nocheck
import { GetServerSideProps, NextPage } from "next";
import { Fragment, useEffect, useState } from "react";
import { CheckCircleIcon, OfficeBuildingIcon } from "@heroicons/react/outline";
import packageInfo from "../package.json"
import {
  Dialog,
  Disclosure,
  Menu,
  Popover,
  Transition,
} from "@headlessui/react";
import {
  HomeIcon,
  MenuAlt1Icon,
  ViewListIcon,
  ShoppingBagIcon,
  XIcon,
  MenuIcon,
  BellIcon,
  ScaleIcon,
  CreditCardIcon,
  UserGroupIcon,
  DocumentReportIcon,
  CogIcon,
  CubeIcon,
  QuestionMarkCircleIcon,
  ShoppingCartIcon,
  AcademicCapIcon,
  BadgeCheckIcon,
  ReceiptRefundIcon,
  ExclamationCircleIcon,
  CalendarIcon,
  CashIcon,
  ShieldCheckIcon,
  PlusIcon,
  ClipboardListIcon,
} from "@heroicons/react/outline";
import { SearchIcon, SelectorIcon } from "@heroicons/react/solid";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { useAuth0 } from "@auth0/auth0-react";
import { useAppSelector } from "../redux/hooks";
import withAuthHoc from "./hoc/authHoc";
import { toast } from "react-toastify";
import NProgress from "nprogress";
import jwt_decode from "jwt-decode";
import { SearchCommandPalette } from "./Home/SearchCommandPalette";
import leadsService from "../services/lead.service";
import moment from "moment";
import {
  CollectionOutline,
  Exclamation,
  ExclamationOutline,
} from "heroicons-react";
import config from "../config";
import iamService from "../services/iam.service";
import { PREFERENCE_TYPES } from "../constants";
import {
  NovuProvider,
  PopoverNotificationCenter,
  NotificationBell,
  IMessage,
} from "@novu/notification-center";
// import { useUserIp } from "utils/useUserIp";

type Props = {
  ip: string;
};
const user = {
  name: "Chelsea Hagon",
  email: "chelsea.hagon@example.com",
  imageUrl:
    "https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
};

const userNavigation = [
  { name: "Your Profile", href: "/resource/profile" },
  { name: "Settings", href: "/resource/settings" },
];

const navigation = [
  { name: "Home", href: "/home", icon: HomeIcon, current: true, value: "home" },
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
    value: "fulfillments",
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
    name: "Approval Desk",
    href: "/cancellation/cancellationDashboard",
    icon: ExclamationCircleIcon,
    current: false,
    value: "approval_desk",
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
    value: "orders_charts",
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
    value: "sample_transfer",
  },
  {
    name: "Radiology Dashboard",
    href: "/Radiology/radilogyDashboard",
    icon: ReceiptRefundIcon,
    current: false,
    value: "radiology_dashboard",
  },
  {
    name: "Manage Reports",
    href: "/Radiology/radiologyReports",
    icon: ShoppingCartIcon,
    current: false,
    value: "radiology_reports",
  },
  {
    name: "Cardiology Dashboard",
    href: "/cardiology/cardiologyDashboard",
    icon: ReceiptRefundIcon,
    current: false,
    value: "cardiology_dashboard",
  },
  {
    name: "Manage Reports",
    href: "/cardiology/cardiologyReports",
    icon: ShoppingCartIcon,
    current: false,
    value: "cardiology_reports",
  },

  {
    name: "SignOff Reports",
    href: "/Radiology/signOffReports",
    icon: UserGroupIcon,
    current: false,
    value: "sign_off_reports",
  },
  {
    name: "Completed Reports",
    href: "/Radiology/completedReports",
    icon: CashIcon,
    current: false,
    value: "completed_reports",
  },
  {
    name: "SignOff cardio Reports",
    href: "/cardiology/signOffReports",
    icon: UserGroupIcon,
    current: false,
    value: "cardiology_sign_off_reports",
  },
  {
    name: "Completed cardio Reports",
    href: "/cardiology/completedReports",
    icon: CashIcon,
    current: false,
    value: "cardiology_completed_reports",
  },
  // {
  //   name: "Reports",
  //   href: "/reports/ahllservicetypereports",
  //   icon: PlusIcon,
  //   current: false,
  //   value: "reports",
  // },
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
    value: "speciality_template",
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
    value: "deposits",
  },
];
const secondaryNavigation = [
  { name: "Settings", href: "/resource/profile", icon: CogIcon },
  // please donot remove the below lines of code as they might be required later.
  // { name: "Help", href: "/resource/help", icon: QuestionMarkCircleIcon },
  // { name: "Privacy", href: "/resource/privacy", icon: ShieldCheckIcon },
];

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function MedeXAppShell({
  children,
  localLogin,
  localLogout,
  clearLocalStorage,
  removeAppshellHtml,
  props
}: any) {
  // const ip = useUserIp();
   console.log(props?.ip,"ip");
   alert(props?.ip);
  const DEFAULT_DATE_RANGE: any = [
    moment().startOf("day"),
    moment().endOf("day"),
  ];
  const router = useRouter();
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const preference: any = useAppSelector((state) => state.preferences);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth0();
  const [searchField, setSearchField] = useState(false);
  const [familyTag, setFamilyTag] = useState(false);
  const [show, setShow] = useState(false);
  const [sideNavBarFromScopes, setSideNavBarFromScopes] = useState([]);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [leads, setLeads] = useState(0);
  const [dateFilters, setDateFilters] = useState<any>({
    from: DEFAULT_DATE_RANGE[0].unix(),
    to: DEFAULT_DATE_RANGE[1].unix(),
  });
  const [open, setOpen] = useState(true);
  function SearchModalViewHandler() {
    setSearchField(!searchField);
    setShow(true);
    setFamilyTag(true);
  }
console.log(sideNavBarFromScopes,"sideNavBarFromScopes")
  let getScopes: any = [];

  getScopes = useAppSelector(
    (state: any) => state?.preferences
  );
  const getAhllAppScopes = async () => {
  
    if (getScopes?.length > 0) {
      const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.AHLL_APP_SCOPES);
     
      console.log(scopesFromPreference, "app scopes from preference");
      const scopesToDisplay: any = [];
      navigation.map((allScopes) => {
        scopesFromPreference?.[0]?.preferenceInfo?.appScopes?.map((preferenceScopes: any) => {
          if (preferenceScopes == allScopes?.value) {
            scopesToDisplay.push(allScopes);

          }
        });
      });
      setSideNavBarFromScopes(scopesToDisplay);
    }

  };

  // console.log({loggedInUser})

  const list = async () => {
    let filters: any = {};
    let sourceFacilityId = loggedInUser?.decodedTokenInfo?.facility?.facilityId;
    filters["leadStatus"] = "CREATED";
    filters["facilityId"] = sourceFacilityId;

    const statusCountFilters: any = { ...filters };
    ["status", "skip", "limit"].forEach(
      (param) => delete statusCountFilters[param]
    );
    Object.assign(filters, dateFilters);

    // console.log(filters, `filters123`);
    Promise.all([await leadsService.leadsList(filters)])
      .then(([leadsReponse]: any) => {
        NProgress.done();

        // setLeadList(leadsReponse?.data?.leads);
        setLeads(leadsReponse?.data?.leads.length);
        // console.log("lead count", leadsReponse?.data?.leads?.length);
      })
      .catch((err) => {
        NProgress.done();
        const message = `Error Fetching Fulfillmets`;
        // console.log(message, err);
        // toast.error(message);
      });
    // setLeadList(res?.data?.leads)
  };

  useEffect(() => {
    if (exchangeToken) {
      getAhllAppScopes();
      list();
    }
  }, [exchangeToken, leads,getScopes?.length]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // console.log('clearing storage called in app shell')
      return clearLocalStorage();
    }
    // Get exchange token and store user state
    if (isAuthenticated) {
      const obj: any = {};
      if (exchangeToken) {
        try {
          const decodedTokenInfo: any = jwt_decode(exchangeToken);
          obj.facilityId = decodedTokenInfo?.facility?.facilityId;
          obj.role = decodedTokenInfo?.role;
        } catch (err: any) {
          // console.log(err);
          toast.error("Invalid token. Logging out...");
          return localLogout();
        }
      }
      localLogin(obj).catch((err: any) => {
        // console.log("Error getting exchange token:", err);
        toast.error("Error getting exchange token");
        localLogout();
      });
    }
  }, [isAuthenticated, isLoading]);

  const supportHandler = () => {
    (function (d: any, t: any) {
      var BASE_URL = "https://support.hng.one";
      var g = d.createElement(t),
        s = d.getElementsByTagName(t)[0];

      g.src = BASE_URL + "/packs/js/sdk.js";
      g.defer = true;
      g.async = true;
      s.parentNode.insertBefore(g, s);
      g.onload = function () {
        //@ts-ignore
        window.chatwootSDK.run({
          websiteToken: "2Ww88XZJwMm79T99oy2mhyq1",
          baseUrl: BASE_URL,
        });
        //@ts-ignore
        window.$chatwoot.toggle("open");
      };
    })(document, "script");
  };
  // alert("hi");
  window.addEventListener("chatwoot:ready", supportHandler);

  const userdetails = {
    name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
    // email: 'chelsea.hagon@example.com',
    role: `#${loggedInUser?.roles?.[0]}`,
    facilityName: `${loggedInUser?.decodedTokenInfo?.facility?.facilityName}`,
  };
  // console.log(sideNavBarFromScopes, "userdetails ");
  return !removeAppshellHtml ? (
    <div className="min-h-full bg-white overflow-hidden">
      <div className="hidden lg:flex lg:items-center lg:justify-end xl:col-span-4  space-x-6 pt-2 mr-4 -mt-2 -mb-[11px]">
        <NovuProvider
          subscriberId={loggedInUser?.resourceId}
          applicationIdentifier={
            process.env.NEXT_PUBLIC_NOVU_APPLICATION_IDENTIFIER || ""
          }
          backendUrl={process.env.NEXT_PUBLIC_NOVU_API_URI}
          socketUrl={process.env.NEXT_PUBLIC_NOVU_SOCKET_URI}
        >
          <PopoverWrapper />
        </NovuProvider>
        <button
          onClick={supportHandler}
          className="text-sm font-medium text-gray-900 hover:underline"
        >
          Get Support
        </button>

        {/* <a
                     href="#"
                     className="ml-5 flex-shrink-0 bg-white rounded-full p-1 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
                  >
                   <span className="sr-only">View notifications</span>
                   <BellIcon className="h-6 w-6" aria-hidden="true" />
                  </a> */}

        {/* Profile dropdown */}

        <Menu as="div" className="flex-shrink-0 relative ml-1">
          <div>
            <Menu.Button className="bg-white rounded-full flex focus:outline-none focus:ring-2 focus:ring-offset-2">
              <span className="sr-only">Open user menu</span>
              {/* <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="#4c87cf"
                viewBox="0 0 24 24"
                stroke-width="1.5"
                stroke="currentColor"
                className="w-9 h-9 text-white  border-lg "
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
                />
              </svg> */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                stroke-width="1.5"
                stroke="currentColor"
                className="w-9 h-9 text-white "
              >
                <g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="User / User_Circle"> <path id="Vector" d="M17.2166 19.3323C15.9349 17.9008 14.0727 17 12 17C9.92734 17 8.06492 17.9008 6.7832 19.3323M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="#404040" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g>
              </svg>
            </Menu.Button>
          </div>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            {/* <Menu.Items className="origin-top-right absolute z-10 right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 py-1 focus:outline-none">
              {secondaryNavigation.map((item) => (
                <Menu.Item key={item.name}>
                  {({ active }) => (
                    <a
                      href={item.href}
                      className={classNames(
                        active ? "bg-gray-100" : "",
                        "block py-2 px-4 text-sm text-gray-700"
                      )}
                    >
                      {item.name}
                    </a>
                  )}
                </Menu.Item>
              ))}

              <Menu.Item>
                {({ active }) => (
                  <a
                    onClick={localLogout}
                    className={classNames(
                      active ? "bg-gray-100" : "",
                      "block py-2 px-4 text-sm text-gray-700"
                    )}
                  >
                    Logout
                  </a>
                )}
              </Menu.Item>

              <Menu.Item>
                {({ active }) => (
                  <p className={classNames(
                    active ? "bg-gray-100" : "",
                    "block py-2 px-4 text-sm text-gray-700"
                  )}>Version</p>
                )}
              </Menu.Item>
            </Menu.Items> */}
            <div className=" p-3 flex flex-col origin-top-right absolute z-10 right-0 mt-1 w-96 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 py-1 focus:outline-none">
              <div className="flex items-center justify-center mb-3">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  stroke-width="1.5"
                  stroke="currentColor"
                  className="w-14 h-14 text-white "
                >
                  <g id="SVGRepo_bgCarrier" stroke-width="0"></g><g id="SVGRepo_tracerCarrier" stroke-linecap="round" stroke-linejoin="round"></g><g id="SVGRepo_iconCarrier"> <g id="User / User_Circle"> <path id="Vector" d="M17.2166 19.3323C15.9349 17.9008 14.0727 17 12 17C9.92734 17 8.06492 17.9008 6.7832 19.3323M12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21ZM12 14C10.3431 14 9 12.6569 9 11C9 9.34315 10.3431 8 12 8C13.6569 8 15 9.34315 15 11C15 12.6569 13.6569 14 12 14Z" stroke="#404040" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"></path> </g> </g>
                </svg>
                <div className="flex flex-col items-center justify-center p-2">
                  <span className="text-sm text-gray-800 mb-2">{loggedInUser?.email}</span>
                  <span className="text-xs text-gray-500 pr-[225px]">{loggedInUser?.decodedTokenInfo?.facility?.facilityName}</span>
                </div>
              </div>

              <div className="m-2 pb-5">
                <button
                  type="button"
                  onClick={localLogout}
                  className="inline-flex w-full items-center gap-x-1.5 rounded-[4px] bg-red-500 px-2.5 text-center justify-center py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-5 h-5">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                  </svg>

                  Logout
                </button>
              </div>
              <div className="border-t-[1.5px] border-gray-400 pt-6 pb-4 flex items-center justify-center text-[12px] text-gray-500">
                Version: <span className="text-gray-600 pl-1">{packageInfo?.version}</span>
                <br />
                IP : <span className="text-gray-600 pl-1"></span>
              </div>
            </div>
          </Transition>
        </Menu>
      </div>
      <SearchCommandPalette
        show={show}
        setShow={setShow}
        setSearchField={setSearchField}
        setFamilyTag={setFamilyTag}
      />
      <div className="min-h-full overflow-hidden">
        <Transition.Root show={sidebarOpen} as={Fragment}>
          <Dialog
            as="div"
            className="relative z-40 lg:hidden"
            onClose={setSidebarOpen}
          >
            <Transition.Child
              as={Fragment}
              enter="transition-opacity ease-linear duration-300"
              enterFrom="opacity-0"
              enterTo="opacity-100"
              leave="transition-opacity ease-linear duration-300"
              leaveFrom="opacity-100"
              leaveTo="opacity-0"
            >
              <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
            </Transition.Child>

            <div className="fixed inset-0 flex z-40">
              <Transition.Child
                as={Fragment}
                enter="transition ease-in-out duration-300 transform"
                enterFrom="-translate-x-full"
                enterTo="translate-x-0"
                leave="transition ease-in-out duration-300 transform"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-full"
              >
                <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full pt-5 pb-4 bg-primary-700">
                  <Transition.Child
                    as={Fragment}
                    enter="ease-in-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in-out duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                  >
                    <div className="absolute top-0 right-0 -mr-12 pt-2">
                      <button
                        type="button"
                        className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                        onClick={() => setSidebarOpen(false)}
                      >
                        <span className="sr-only">Close sidebar</span>
                        <XIcon
                          className="h-6 w-6 text-white"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </Transition.Child>
                  <div className="flex-shrink-0 flex items-center px-4">
                    <img
                      className="h-8 w-auto"
                      src="/ahll_logo.png"
                      alt="AHLL"
                    />
                  </div>
                  <nav
                    className="mt-5 flex-shrink-0 h-full divide-y divide-primary-800 overflow-y-auto"
                    aria-label="Sidebar"
                  >
                    <div className="px-2 space-y-1">
                      {sideNavBarFromScopes.map((item: any) => (
                        <Link href={item.href} key={item.name}>
                          <a
                            key={item.name}
                            className={classNames(
                              item.current
                                ? "bg-primary-800 text-onPrimary"
                                : "text-onSecondary hover:text-white hover:bg-primary-600",
                              "group flex items-center px-2 py-2 text-base font-medium rounded-md"
                            )}
                            aria-current={item.current ? "page" : undefined}
                          >
                            <item.icon
                              className="mr-4 flex-shrink-0 h-6 w-6 text-primary-200"
                              aria-hidden="true"
                            />
                            {item.name}{" "}
                            {item.name === "Leads"
                              ? leads > 0
                                ? leads
                                : null
                              : null}
                          </a>
                        </Link>
                      ))}
                    </div>
                    <div className="mt-6 pt-6">
                      <div className="px-2 space-y-1">
                        {secondaryNavigation.map((item) => (
                          <Link href={item.href} key={item.name}>
                            <a className="group flex items-center px-2 py-2 text-base font-medium rounded-md text-onSecondary hover:text-white hover:bg-primary-600">
                              <item.icon
                                className="mr-4 h-6 w-6 text-primary-200"
                                aria-hidden="true"
                              />
                              {item.name}
                            </a>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </nav>
                </Dialog.Panel>
              </Transition.Child>
              <div className="flex-shrink-0 w-14" aria-hidden="true">
                {/* Dummy element to force sidebar to shrink to fit close icon */}
              </div>
            </div>
          </Dialog>
        </Transition.Root>

        {/* Static sidebar for desktop */}
        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r">
          {/* Sidebar component, swap this element with another sidebar if you like */}
          <div className="flex flex-col flex-grow bg-white pb-4 overflow-y-auto divide-y divide-primary-800">
            <div className="flex items-center flex-shrink-0 p-4 bg-primary-800 border-b-white">
              <img
                onClick={() => (window.location.href = "/")}
                className="h-12 w-auto cursor-pointer mb-4"
                src="/ahll_logo_white.png"
                alt="AHLL"
              />
            </div>
            <div className="bg-card m-3  rounded-md border-white border-0 border-none shadow-sm shadow-stone-400">
              {/* <Link href="/resource/profile"> */}
              <Link href="">
                <div className="h-48 lg:h-auto lg:w-48 flex-none bg-cover rounded-t m-2 lg:rounded-t-none lg:rounded-l text-center overflow-hidden">
                  <h4 className="text-xl font-bold leading-7 text-onSecondary sm:leading-9 sm:truncate">
                    {loggedInUser?.firstName} {loggedInUser?.lastName}
                  </h4>
                  <dl className="mt-6 flex flex-col sm:ml-3 sm:mt-2 sm:flex-row sm:flex-wrap">
                    <dt className="sr-only">Company</dt>
                    <dd className="flex items-center text-sm text-onSecondary mb-1 font-light capitalize sm:mr-6">
                      <OfficeBuildingIcon
                        className=" mr-1.5 h-5 w-5 text-onSecondary"
                        aria-hidden="true"
                      />
                      {loggedInUser?.decodedTokenInfo?.facility?.facilityName}
                    </dd>
                    <dd className="flex items-center text-sm text-onSecondary	font-light capitalize sm:mr-6">
                      <ShieldCheckIcon
                        className=" mr-1.5 h-5 w-5 text-onSecondary"
                        aria-hidden="true"
                        fill="none"
                      />
                      {loggedInUser?.roles?.[0]}
                    </dd>
                  </dl>
                </div>
              </Link>
            </div>
            <nav
              className="pt-8 flex-1 flex flex-col divide-y border-0 divide-primary-800 overflow-y-auto"
              aria-label="Sidebar"
            >
              <div className="px-2 space-y-1">
                {sideNavBarFromScopes.map((item: any, idx: any) => (
                  // console.log(item.current)
                  <Link key={idx} href={item.href}>
                    <a
                      key={item.name}
                      className={classNames(
                        //item.current
                        item.current && router.asPath == "/"
                          ? "bg-primary-800 text-onPrimary shadow"
                          : router.asPath === item.href
                            ? "bg-primary-800 text-onPrimary shadow"
                            : "text-onSecondary hover:text-primary-50 hover:bg-primary-800",
                        "group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md"
                      )}
                      // aria-current={item.current ? "page" : undefined}
                      aria-current={
                        router.asPath === item.href ? "page" : undefined
                      }
                    >
                      <item.icon
                        className="mr-4 flex-shrink-0 h-6 w-6"
                        aria-hidden="true"
                      />
                      {item.name}{" "}
                      {item.name === "Leads"
                        ? leads > 0
                          ? leads
                          : null
                        : null}
                    </a>
                  </Link>
                ))}
              </div>
              <div className="mt-6 pt-6">
                <div className="px-2 space-y-1">
                  {secondaryNavigation.map((item) => (
                    <Link href={item.href} key={item.name}>
                      <a className="group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md text-onSecondary hover:text-primary-50 hover:bg-primary-800">
                        <item.icon
                          className="mr-4 h-6 w-6"
                          aria-hidden="true"
                        />
                        {item.name}
                      </a>
                    </Link>
                  ))}

                  {/* <div className="flex flex-col flex-grow bg-white pb-4 overflow-y-auto divide-y divide-primary-800">
                    <button
                      onClick={localLogout}
                      className={classNames(
                        "group flex items-center px-2 py-2 text-sm leading-6 font-medium rounded-md text-onSecondary hover:text-primary-50 hover:bg-primary-800 pl-1"
                      )}
                    >
                      {" "}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6 mr-4 ml-1 flex-row"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                        />
                      </svg>
                      Logout
                    </button>
                  </div> */}
                </div>
              </div>
            </nav>
          </div>
        </div>

        <div className="lg:pl-64 flex flex-col flex-1 h-screen overflow-hidden">
          {/* When the mobile menu is open, add `overflow-hidden` to the `body` element to prevent double scrollbars */}
          <Popover
            as="header"
            className={({ open }) =>
              classNames(
                open ? "fixed inset-0 z-40 overflow-y-hidden" : "",
                "bg-white shadow-sm lg:static lg:overflow-y-hidden"
              )
            }
          >
            <div className="w-full mx-auto sm:px-6 lg:px-8 border-b overflow-hidden -mt-2.5">
              <div className="relative flex justify-between xl:grid xl:grid-cols-12 lg:gap-8">
                <div
                  className="min-w-0 flex-1 md:px-8 lg:px-0 xl:col-span-8"
                  onClick={() => SearchModalViewHandler()}
                >
                  <div className="flex-1 flex cursor-pointer">
                    <div
                      className="w-full flex md:ml-0"
                    // action="#"
                    // method="GET"
                    >
                      {/* <label htmlFor="search-field" className="sr-only">
                        Search for Customer by Mobile Number Or UHID
                      </label> */}
                      <div className="relative lg:w-1/2 text-gray-400 focus-within:text-gray-600 lg:-ml-5">
                        <div className="absolute inset-y-0 left-0 flex items-center pointer-events-none">
                          <SearchIcon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <button
                          id="search-field"
                          className="block w-full h-full lg:pl-6 lg:pr-3 py-2 border-transparent text-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-0 focus:border-transparent sm:text-sm"
                          // placeholder="Search for Customer by Mobile Number or UHID"
                          // type="search"
                          name="search"
                        >
                          Search for Customer by Mobile Number or UHID
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center md:absolute md:right-0 md:inset-y-0 lg:hidden">
                  {/* Mobile menu button */}
                  <Popover.Button className="-mx-2 rounded-md p-2 inline-flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-rose-500">
                    <span className="sr-only">Open menu</span>
                    {open ? (
                      <XIcon className="block h-6 w-6" aria-hidden="true" />
                    ) : (
                      <MenuIcon className="block h-6 w-6" aria-hidden="true" />
                    )}
                  </Popover.Button>
                </div>
              </div>
            </div>

            <main className="flex-1 w-full overflow-y-scroll scrollbar-hide h-screen">{children}</main>
          </Popover>
        </div>
      </div>
    </div>
  ) : (
    <main className="flex-1 w-full overflow-y-scroll scrollbar-hide h-screen">{children}</main>
  );
}
export async function getServerSideProps(context:any) {
  let ip;

  const { req } = context;

  if (req.headers['x-forwarded-for']) {
    ip = req.headers['x-forwarded-for'].split(',')[0];
  } else if (req.headers['x-real-ip']) {
    ip = req.connection.remoteAddress;
  } else {
    ip = req.connection.remoteAddress;
  }

  console.log(ip);
  return {
    props: {
      ip,
    },
  };
}

export default withAuthHoc(MedeXAppShell);



function PopoverWrapper() {
  const router = useRouter();
  function handlerOnNotificationClick(message: IMessage) {
    if (message?.cta?.data?.url) {
      router.push(message?.cta?.data?.url);
    }
  }
  return (
    <>
      <PopoverNotificationCenter
        colorScheme={"light"}
        onNotificationClick={handlerOnNotificationClick}
      >
        {({ unseenCount }) => {
          return <NotificationBell unseenCount={unseenCount} />;
        }}
      </PopoverNotificationCenter>
      {/* <Script  src="test-script.js"/> */}
    </>
  );
}

// let intervalObject = setInterval(()=>{
//   let logoElems =document.querySelectorAll('[href="https://novu.co?utm_source=in-app-widget"]'); // All with "property" set to "value" exactly.
//   console.log("=====>logo eleme",logoElems)
//   logoElems.forEach((ele)=>{
//     let apolloImage = '<img src="https://delhi.apollohospitals.com/wp-content/themes/apollo/images/Indraprastha-Delhi_apollo-logo.jpg"/>'
//     ele.innerHTML = apolloImage;
//   })
//   if(logoElems.length>0){
//     clearInterval(intervalObject)
//   }
// },300)

