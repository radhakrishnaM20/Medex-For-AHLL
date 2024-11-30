/* eslint-disable react/no-unknown-property */
//@ts-nocheck
import { Fragment, useEffect, useState } from "react";
import {
  CheckCircleIcon,
  MailIcon,
  OfficeBuildingIcon,
  SupportIcon,
  UserCircleIcon,
  UserIcon,
} from "@heroicons/react/outline";
import packageInfo from "../package.json";
import { Dialog, Disclosure, Transition } from "@headlessui/react";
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
  DocumentDuplicateIcon,
} from "@heroicons/react/outline";
import { SearchIcon, SelectorIcon } from "@heroicons/react/solid";
import { NextRouter, useRouter } from "next/router";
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
import "moment-timezone";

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
import NotAuthorized from "./NotAuthorized/notAuthorized";
import ordersService from "../services/orders.service";
import AlertMesseages from "./Billing/AlertMesseages";
import emrService from "../services/emr.service";
import WelcomePanelTwo from "./Home/WelcomePanelTwo";
import { Avatar, Button, Card, Divider, Input, Layout, Menu, Popover } from "antd";
import RoleIcon from "../public/images/role_icon.svg";
import StoreIcon from "../public/images/store_icon.svg";

const user = {
  name: "Chelsea Hagon",
  email: "chelsea.hagon@example.com",
  imageUrl:
    "https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80",
};

const userNavigation = [
  { label: "Your Profile", href: "/resource/profile" },
  { label: "Settings", href: "/resource/settings" },
];

const navigation = [
  {
    key: "1",
    label: "Home",
    href: "/home",
    icon: <HomeIcon width={20} height={20} />,
    current: true,
    value: "home",
  },
  {
    key: "2",
    label: "Admin",
    href: config.getIamUrl(),
    icon: <AcademicCapIcon width={20} height={20} />,
    current: false,
    value: "adminDashboard",
  },
  {
    key: "3",
    label: "Billing",
    href: "/billing/openBill",
    icon: <ShoppingCartIcon width={20} height={20} />,
    current: false,
    value: "billing",
  },
  {
    key: "4",
    label: "Fulfillment",
    href: "/fulfillments/dashboard",
    icon: <CashIcon width={20} height={20} />,
    current: false,
    value: "fullfillment",
  },
  {
    key: "5",
    label: "Emr Studio",
    href: config.getEmrStudioUrl(),
    icon: <CalendarIcon width={20} height={20} />,
    current: false,
    value: "emr",
  },
  {
    key: "6",
    label: "Emr Strapi",
    href: config.getEmrStrapiUrl(),
    icon: <CalendarIcon width={20} height={20} />,
    current: false,
    value: "emrStrapi",
  },
  {
    key: "7",
    label: "Scm",
    href: config.getScmUrl(),
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "scmDashBoard",
  },

  {
    key: "8",
    label: "Pending Approvals",
    href: "/cancellation/cancellationDashboard",
    icon: <ExclamationCircleIcon width={20} height={20} />,
    current: false,
    value: "approvals",
  },

  {
    key: "9",
    label: "Approval Desk",
    href: "/commanApprovalDashboard/commanApproval",
    icon: <ExclamationCircleIcon width={20} height={20} />,
    current: false,
    value: "approvals",
  },
  {
    key: "10",
    label: "Discount Plans",
    href: "/discountPlan/getAllDiscountPlans",
    icon: <CollectionOutline width={20} height={20} />,
    current: false,
    value: "discount_plans",
  },

  {
    key: "11",
    label: "Orders Charts",
    href: "/billing/OrdersStatusPage",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "ordersChart",
  },
  {
    key: "12",
    label: "Regenerate Invoice Dashboard",
    href: "/regenerateBill/regenerateBill",
    icon: <DocumentReportIcon width={20} height={20} />,
    current: false,
    value: "regenerateInvoice",
  },
  {
    key: "13",
    label: "Order Cancel days",
    href: "/regenerateBill/updateCancelDay",
    icon: <DocumentReportIcon width={20} height={20} />,
    current: false,
    value: "updateCancelDays",
  },
  {
    key: "14",
    label: "Regenerate Report(s) Dashboard",
    href: "/patientReports/signOffReports",
    icon: <DocumentDuplicateIcon width={20} height={20} />,
    current: false,
    value: "regenerateReports",
  },

  {
    key: "15",
    label: "Leads",
    href: "/leads/dashboard",
    icon: <UserGroupIcon width={20} height={20} />,
    current: false,
    value: "leads",
  },

  {
    key: "16",
    label: "Phlebo",
    href: "/phlebo/phleboDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "phlebo",
  },
  {
    key: "17",
    label: "Sample Transfer",
    href: "/phlebo/sampleTransfer",
    icon: <ShoppingCartIcon width={20} height={20} />,
    current: false,
    value: "phlebo",
  },
  {
    key: "18",
    label: "Radiology Dashboard",
    href: "/Radiology/radilogyDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "radiologyDashBoard",
  },
  {
    key: "19",
    label: "Quick Enquiry",
    href: "/enquiry/quickEnquiry",
    icon: <ShoppingCartIcon width={20} height={20} />,
    current: false,
    value: "quickEnquiry",
  },
  {
    key: "20",
    label: "Cardiology Dashboard",
    href: "/cardiology/cardiologyDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "cardiologyDashBoard",
  },
  {
    key: "21",
    label: "Sub Group Configration",
    href: "/sku/skuSubgroup",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "skuGroupConfig",
  },
  {
    key: "22",
    label: "Reports Dashboard",
    href: "/reportDashboard/reportDashboard",
    icon: <DocumentReportIcon width={20} height={20} />,
    current: false,
    value: "reportsDashboard",
  },
  {
    key: "23",
    label: "MIS Reports",
    href: "/reports/reportsExample",
    icon: <DocumentReportIcon width={20} height={20} />,
    current: false,
    value: "misDashboard",
  },

  {
    key: "24",
    label: "Refund Dashboard",
    href: "/refundDashboard/refundDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    current: false,
    value: "refundDashBoard",
  },
  {
    key: "25",
    label: "Deposits",
    href: "/Deposits/depositDashboard",
    icon: <CollectionOutline width={20} height={20} />,
    current: false,
    value: "deposits",
  },
  {
    key: "26",
    label: "Templates Dashboard",
    href: "/specialityTemplates/templatesDashboard",
    icon: <ClipboardListIcon width={20} height={20} />,
    current: false,
    value: "templates",
  },
  {
    key: "27",
    label: "Scm Dashboard",
    href: "/scm/scmDashboard",
    icon: <CubeIcon width={20} height={20} />,
    current: false,
    value: "scmTemplate",
  },

  {
    key: "28",
    label: "RateCard Approval",
    href: "/rateCardApprovalDashBoard/approvalDashboard",
    icon: <CollectionOutline width={20} height={20} />,
    current: false,
    value: "ratecard_approvals",
  },
  {
    key: "29",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    label: "Invoice DashBoard",
    href: "/invoiceDashBoard/invoiceDashBoard",
    iconForeground: "text-purple-700",
    iconBackground: "bg-purple-50",
    value: "invoiceDashboard",
  },
  {
    key: "30",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    label: "Credit Note DashBoard",
    href: "/creditNoteDashBoard/creditNoteDashBoard",
    iconForeground: "text-purple-700",
    iconBackground: "bg-purple-50",
    value: "creditNoteDashBoard",
  },
  {
    key: "31",
    label: "Temporal",
    href: config.getTemporalInfo(),
    icon: <DocumentReportIcon width={20} height={20} />,
    current: false,
    value: "temporal",
  },
];

const secondaryNavigation = [
  {
    key: "32",
    label: "Settings",
    href: "/resource/profile",
    icon: <CogIcon width={20} height={20} />,
  },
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
}: any) {
  const DEFAULT_DATE_RANGE: any = [
    moment.tz("Asia/Kolkata").startOf("day"),
    moment.tz("Asia/Kolkata").endOf("day"),
    // moment().startOf("day"),
    // moment().endOf("day"),
  ];
  const router: NextRouter = useRouter();
  const { Header, Content, Footer, Sider } = Layout;
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth0();
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [searchField, setSearchField] = useState(false);
  const [familyTag, setFamilyTag] = useState(false);
  const [show, setShow] = useState(false);
  const [openProfile, setOpenProfile] = useState<boolean>(false);
  const [sideNavBarFromScopes, setSideNavBarFromScopes] = useState<any[]>([
    {
      key: "1",
      label: "Home",
      href: "/home",
      icon: <HomeIcon width={20} height={20} />,
      current: true,
      value: "home",
    },
  ]);
  const exchangeToken = localStorage.getItem("exchangeToken");
  const [leads, setLeads] = useState(0);
  const [dateFilters, setDateFilters] = useState<any>({
    from: moment
      .tz(DEFAULT_DATE_RANGE[0], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
      .startOf("day")
      .unix(), //DEFAULT_DATE_RANGE[0].unix(),
    to: moment
      .tz(DEFAULT_DATE_RANGE[1], "YYYY-MM-DD HH:mm:ss", "Asia/Kolkata")
      .endOf("day")
      .unix(), //DEFAULT_DATE_RANGE[1].unix(),
  });
  // console.log("dateFiltersdateFilters1", dateFilters)

  const [open, setOpen] = useState(true);
  const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  function SearchModalViewHandler() {
    setSearchField(!searchField);
    setShow(true);
    setFamilyTag(true);
  }
  let getScopes: any = [];

  getScopes = useAppSelector((state: any) => state?.preferences);

  const getAhllAppScopes = async () => {
    if (getScopes?.length > 0) {
      let userPreferences = getScopes?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      console.log(`userPreferences`, userPreferences);
      setOneHubUserPreferences(() => userPreferences);
      const scopesToDisplay: any = [];
      const navPreferences =
        userPreferences && userPreferences?.preferenceInfo
          ? Object.keys(userPreferences.preferenceInfo).map((key) => ({
              key: key,
              value: userPreferences.preferenceInfo[key],
            }))
          : [];

      navigation?.map((allScopes) => {
        // console.log(allScopes, "allScopes")
        navPreferences?.map((scopes: any) => {
          if (scopes?.key === allScopes?.value && scopes?.value?.isEnabled) {
            if (allScopes?.name === "Scm") {
              allScopes.href =
                allScopes?.href +
                `?access_token=${localStorage.getItem("auth0AccessToken")}`;
              // console.log(allScopes, loggedInUser, "console.log(allScopes,)")
            }
            scopesToDisplay.push(allScopes);
          }
        });
      });
      setSideNavBarFromScopes([...scopesToDisplay]);
    }
  };
  // console.log(sideNavBarFromScopes, oneHubUserPreferences, "sideNavBarFromScopes");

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
    Promise.all([await leadsService.leadsList(filters)])
      .then(([leadsReponse]: any) => {
        NProgress.done();

        // setLeadList(leadsReponse?.data?.leads);
        setLeads(leadsReponse?.data?.leads.length);
      })
      .catch((err) => {
        NProgress.done();
        const message = `Error Fetching Fulfillmets`;
        // toast.error(message);
      });
    // setLeadList(res?.data?.leads)
  };

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      if (!router?.query?.authToken) {
        return clearLocalStorage();
      }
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
          toast.error("Invalid token. Logging out...");
          return localLogout();
        }
      }
      localLogin(obj)
        .then(() => {
          getAhllAppScopes();
          list();
        })
        .catch((err: any) => {
          toast.error("Error getting exchange token");
          localLogout();
        });
    }
  }, [isAuthenticated, isLoading, getScopes?.length]);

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
  // window.addEventListener("chatwoot:ready", supportHandler);

  const userdetails = {
    name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
    // email: 'chelsea.hagon@example.com',
    role: `#${loggedInUser?.roles?.[0]}`,
    facilityName: `${loggedInUser?.resourceId}`,
  };
  // console.log(loggedInUser, "loggedInUserloggedInUserloggedInUser");

  const emrStudioHandler = async (href) => {
    const checkResource = await emrService.getEmrResourceInfo(
      loggedInUser?.resourceId
    );
    // console.log(checkResource?.data?.data, "checkResourcecheckResource");
    if (
      checkResource?.data?.data?.some(
        (objUser) =>
          objUser?.attributes?.providerId === loggedInUser?.resourceId
      )
    ) {
      window.open(`${href}`);
    } else {
      setAlertMessage(
        "This user is not configured at EMR Strapi.Please check it once and try again...!"
      );
      setAlertMessageStatus(true);
      // window.open(`${process.env.NEXT_PUBLIC_EMR_APP_URI}`);
      return;
    }
  };

  function handleNavChange(e: any) {
    let findItem: any = sideNavBarFromScopes.find(
      (item: any) => item.key === e
    );
    router.push(`${findItem.href}`);
  }

  const user = {
    name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
    role: `${loggedInUser?.roles?.[0]}`,
    facilityName: `${loggedInUser?.decodedTokenInfo?.facility?.facilityName}`,
  };

  function renderProfileContent() {
    return (
      <div className="flex flex-col gap-2 w-60">
        <div className="flex flex-col justify-center text-base items-start gap-2">
          <span className="text-base">Hello, {user.name}</span>
          <span className="flex text-sm gap-2 items-center">
            <MailIcon width={16} height={16} />
            {loggedInUser.email}
          </span>
          <span className="flex text-sm gap-2 items-center">
            <StoreIcon width={16} height={16} />
            {user.facilityName}
          </span>
          <span className="flex text-sm gap-2 items-center">
            <RoleIcon width={16} height={16} />
            {user.role}
          </span>
        </div>
        <div className="flex flex-col gap-2">
          <Button
            onClick={() => {
              router.push("/resource/profile");
              setOpenProfile(false);
            }}
            className="bg-[#0A91B1] border-[#0A91B1] font-semibold text-white"
          >
            View Profile
          </Button>
          <Button
            onClick={() => localLogout()}
            className="bg-red-500 border-red-500 text-white font-semibold"
          >
            Logout
          </Button>
        </div>
        <div className="flex justify-center text-blue-500">
          Version: {packageInfo.version}
        </div>
      </div>
    );
  }

  return (
    <>
      {alertMessageStatus ? (
        <AlertMesseages
          open={alertMessageStatus}
          setOpen={setAlertMessageStatus}
          message={alertMessage}
        />
      ) : null}
      {!removeAppshellHtml ? (
        <Layout style={{ height: "100vh" }}>
          <Sider
            collapsible
            collapsed={collapsed}
            className="bg-[#0A91B1] overflow-auto h-screen"
            onCollapse={(value) => setCollapsed(value)}
          >
            <div className="sticky top-0 bg-[#0A91B1]" style={{ zIndex: "99" }}>
              <img
                className="p-2 w-auto cursor-pointer"
                onClick={() => {
                  router.push("/home");
                }}
                src="/ahll_logo_white.png"
                alt="AHLL"
              />
              <Divider className="bg-[#065e72] my-3" />
            </div>
            <Menu
              className="bg-[#0A91B1] font-bold"
              id="sidebarMenu"
              onSelect={(e: any) => handleNavChange(e.key)}
              mode="inline"
              defaultSelectedKeys={["1"]}
              items={[...sideNavBarFromScopes]}
            />
          </Sider>
          <Layout>
            <Header className="p-0 m-0 h-[64px] sticky top-0">
              <SearchCommandPalette
                show={show}
                setShow={setShow}
                setSearchField={setSearchField}
                setFamilyTag={setFamilyTag}
              />
              <Card title="" hoverable className="rounded-none w-full h-[64px]">
                <div className="flex justify-between items-center w-full px-2">
                  <div className="flex items-center gap-4 w-full">
                    {/* <div className="text-base flex flex-col">
                      Hello, {user.name}
                      <div className="flex gap-2">
                        <span className="text-sm flex items-center gap-2">
                          <StoreIcon width={16} height={16} />
                          {user.facilityName}
                        </span>
                        <span className="text-sm flex items-center gap-2">
                          <RoleIcon width={16} height={16} />
                          {user.role}
                        </span>
                      </div>
                    </div> */}
                    <div className="relative w-1/2">
                      <Input
                        onClick={() => setShow(true)}
                        className="h-8 cursor-pointer rounded-md w-full border-gray-300"
                        suffix={<SearchIcon width={20} height={20} />}
                        placeholder="Search for Customer by Mobile Number Or UHID"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {/* <Avatar size={28} icon={<SupportIcon />} /> */}
                    <Popover
                      trigger="click"
                      open={openProfile}
                      content={renderProfileContent()}
                      onOpenChange={() => setOpenProfile(!openProfile)}
                    >
                      <Avatar size={28} className="bg-[#0A91B1]" icon={<UserIcon />} />
                    </Popover>
                  </div>
                </div>
              </Card>
            </Header>
            <main
              className="flex-1 w-full overflow-y-auto scrollbar-hide"
              style={{ height: "calc(100vh - 64px)" }}
            >
              {children}
            </main>
          </Layout>
        </Layout>
      ) : (
        <main className="flex-1 w-full overflow-y-scroll scrollbar-hide">
          {children}
        </main>
      )}
    </>
  );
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
    </>
  );
}

// let intervalObject = setInterval(()=>{
//   let logoElems =document.querySelectorAll('[href="https://novu.co?utm_source=in-app-widget"]'); // All with "property" set to "value" exactly.
//   logoElems.forEach((ele)=>{
//     let apolloImage = '<img src="https://delhi.apollohospitals.com/wp-content/themes/apollo/images/Indraprastha-Delhi_apollo-logo.jpg"/>'
//     ele.innerHTML = apolloImage;
//   })
//   if(logoElems.length>0){
//     clearInterval(intervalObject)
//   }
// },300)
