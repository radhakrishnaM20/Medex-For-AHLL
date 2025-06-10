/* eslint-disable react/no-unknown-property */
//@ts-nocheck
import { Fragment, useEffect, useState } from "react";
import { CheckCircleIcon, OfficeBuildingIcon,  MailIcon,
  SupportIcon, } from "@heroicons/react/outline";
import PharmacyIcon from "../public/images/pharmacy.svg";
import ProcedureIcon from "../public/icons/contract-svgrepo-com.svg";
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
import { SearchIcon, SelectorIcon, UserIcon, UsersIcon } from "@heroicons/react/solid";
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
import { Avatar, Button, Card, Divider, Input, Layout, Menu, Popover, Tooltip } from "antd";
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
    value: "home",
  },
  {
    key: "2",
    label: "Admin",
    href: config.getIamUrl(),
    icon: <AcademicCapIcon width={20} height={20} />,
    value: "adminDashboard",
  },
  {
    key: "3",
    label: "Billing",
    href: "/billing/openBill",
    icon: <ShoppingCartIcon width={20} height={20} />,
    value: "billing",
  },
  {
    key: "4",
    label: "Fulfillments",
    href: "/fulfillments/dashboard",
    icon: <CashIcon width={20} height={20} />,
    value: "fullfillment",
  },
  {
    key: "5",
    label: "EMR Studio",
    href: config.getEmrStudioUrl(),
    icon: <CalendarIcon width={20} height={20} />,
    value: "emr",
  },
  {
    key: "6",
    label: "EMR Strapi",
    href: config.getEmrStrapiUrl(),
    icon: <CalendarIcon width={20} height={20} />,
    value: "emrStrapi",
  },
  {
    key: "7",
    label: "SCM Dashboard",
    href: config.getScmUrl(),
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "scmDashBoard",
  },
  {
    key: "8",
    label: "Pharmacy",
    href: "/pharmacy",
    icon: <PharmacyIcon width={20} height={20} fill={"#000"} />,
    current: false,
    value: "pharmacy"
  },
  {
    key: "9",
    label: "Pending Approvals",
    href: "/cancellation/cancellationDashboard",
    icon: <ExclamationCircleIcon width={20} height={20} />,
    value: "approvals",
  },

  {
    key: "10",
    label: "Approval Desk",
    href: "/commanApprovalDashboard/commanApproval",
    icon: <ExclamationCircleIcon width={20} height={20} />,
    value: "approvals",
  },
  {
    key: "11",
    label: "Discount Plans",
    href: "/discountPlan/getAllDiscountPlans",
    icon: <CollectionOutline width={20} height={20} />,
    value: "discount_plans",
  },

  {
    key: "12",
    label: "Orders Charts",
    href: "/billing/OrdersStatusPage",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "ordersChart",
  },
  {
    key: "13",
    label: "Regenerate Invoice Dashboard",
    href: "/regenerateBill/regenerateBill",
    icon: <DocumentReportIcon width={20} height={20} />,
    value: "regenerateInvoice",
  },
  {
    key: "14",
    label: "Order Cancel days",
    href: "/regenerateBill/updateCancelDay",
    icon: <DocumentReportIcon width={20} height={20} />,
    value: "updateCancelDays",
  },
  {
    key: "15",
    label: "Regenerate Report(s) Dashboard",
    href: "/patientReports/signOffReports",
    icon: <DocumentDuplicateIcon width={20} height={20} />,
    value: "regenerateReports",
  },

  {
    key: "16",
    label: "Leads",
    href: "/leads/dashboard",
    icon: <UserGroupIcon width={20} height={20} />,
    value: "leads",
  },

  {
    key: "17",
    label: "Phlebo",
    href: "/phlebo/phleboDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "phlebo",
  },
  {
    key: "18",
    label: "Sample Transfer",
    href: "/phlebo/sampleTransfer",
    icon: <ShoppingCartIcon width={20} height={20} />,
    value: "phlebo",
  },
  {
    key: "19",
    label: "Radiology Dashboard",
    href: "/Radiology/radilogyDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "radiologyDashBoard",
  },
  {
    key: "20",
    label: "Quick Enquiry",
    href: "/enquiry/quickEnquiry",
    icon: <ShoppingCartIcon width={20} height={20} />,
    value: "quickEnquiry",
  },
  {
    key: "21",
    label: "Cardiology Dashboard",
    href: "/cardiology/cardiologyDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "cardiologyDashBoard",
  },
  {
    key: "22",
    label: "Procedure Dashboard",
    href: "/procedure/dashboard",
    icon: <ProcedureIcon width={20} height={20} fill={"#fff"} />,
    current: false,
    value: "procedureDashBoard",
  },
  {
    key: "23",
    label: "Sub Group Configration",
    href: "/sku/skuSubgroup",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "skuGroupConfig",
  },
  {
    key: "24",
    label: "Reports Dashboard",
    href: "/reportDashboard/reportDashboard",
    icon: <DocumentReportIcon width={20} height={20} />,
    value: "reportsDashboard",
  },
  {
    key: "25",
    label: "MIS Reports",
    href: "/reports/reportsExample",
    icon: <DocumentReportIcon width={20} height={20} />,
    value: "misDashboard",
  },

  {
    key: "26",
    label: "Refund Dashboard",
    href: "/refundDashboard/refundDashboard",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    value: "refundDashBoard",
  },
  {
    key: "27",
    label: "Deposits",
    href: "/Deposits/depositDashboard",
    icon: <CollectionOutline width={20} height={20} />,
    value: "deposits",
  },
  {
    key: "28",
    label: "Templates Dashboard",
    href: "/specialityTemplates/templatesDashboard",
    icon: <ClipboardListIcon width={20} height={20} />,
    value: "templates",
  },
  {
    key: "29",
    label: "Scm Dashboard",
    href: "/scm/scmDashboard",
    icon: <CubeIcon width={20} height={20} />,
    value: "scmTemplate",
  },

  {
    key: "30",
    label: "RateCard Approval",
    href: "/rateCardApprovalDashBoard/approvalDashboard",
    icon: <CollectionOutline width={20} height={20} />,
    value: "ratecard_approvals",
  },
  {
    key: "31",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    label: "Invoice DashBoard",
    href: "/invoiceDashBoard/invoiceDashBoard",
    value: "invoiceDashboard",
  },
  {
    key: "32",
    icon: <ReceiptRefundIcon width={20} height={20} />,
    label: "Credit Note DashBoard",
    href: "/creditNoteDashBoard/creditNoteDashBoard",
    value: "creditNoteDashBoard",
  },
  {
    key: "33",
    label: "Temporal",
    href: config.getTemporalInfo(),
    icon: <DocumentReportIcon width={20} height={20} />,
    value: "temporal",
  },
];

const secondaryNavigation = [
  {
    key: "34",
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
  const [selectedNav, setSelectedNav] = useState<string>("1");
  const [sideNavBarFromScopes, setSideNavBarFromScopes] = useState<any[]>([
    {
      key: "1",
      label: "Home",
      href: "/home",
      icon: <HomeIcon width={20} height={20} />,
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
    const checkResource = await emrService.getEmrResourceInfo(loggedInUser?.resourceId);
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

  useEffect(() => {
    let path = router.pathname;
    let find: any = sideNavBarFromScopes.find((item: any) => item.href.includes(path));
    if (find) {
      setSelectedNav(find.key);
    } else {
      setSelectedNav("0");
    }
  },[router, sideNavBarFromScopes]);

  function handleNavChange(e: any) {
    setSelectedNav(e);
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
          <span className="text-base">Hello, <span className="capitalize">{user.name}</span></span>
          <div className="flex text-sm gap-2 items-center">
            <MailIcon width={18} height={18} />
            <Tooltip title={loggedInUser.email}>
            <div className="truncate max-w-[14rem]">{loggedInUser.email}</div>
            </Tooltip>
          </div>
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
            className="bg-[#FFF] overflow-auto h-screen shadow-md"
            onCollapse={(value) => setCollapsed(value)}
          >
            <div className="sticky top-0 bg-[#FFF]" style={{ zIndex: "99" }}>
              <img
                className="px-4 py-2 w-auto cursor-pointer"
                onClick={() => {
                  router.push("/home");
                }}
                src="/ahll_logo.png"
                alt="AHLL"
              />
              <Divider className="bg-[#000] my-3" />
            </div>
            <Menu
              className="bg-[#FFF] font-semibold"
              id="sidebarMenu"
              selectedKeys={[selectedNav]}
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
              <Card title="" className="rounded-none shadow-lg w-full h-[64px]">
                <div className="flex justify-between items-center w-full">
                  <div className="flex items-center gap-4 w-full">
                    <div className="relative flex items-center gap-2 w-1/2">
                      <Input
                        onClick={() => setShow(true)}
                        className="h-8 cursor-pointer rounded-md w-[80%] border-gray-300"
                        suffix={<SearchIcon color="#98A1AE" width={20} height={20} />}
                        placeholder="Search for Customer by UHID or Mobile Number"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Tooltip title="Notifications">
                      <Avatar size={30} className="bg-white" icon={<BellIcon width={24} height={24} color="#94a3b8" />} />
                    </Tooltip>
                    <Divider type="vertical" className="h-8 bg-gray-300" />
                    <Popover
                      trigger="click"
                      open={openProfile}
                      content={renderProfileContent()}
                      onOpenChange={() => setOpenProfile(!openProfile)}
                    >
                      <Avatar size={30} className="bg-white flex border-2 border-[#057E9E]" icon={<UserIcon width={22} height={22} color="#057E9E" />} />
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
