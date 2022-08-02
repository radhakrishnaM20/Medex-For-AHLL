import { Fragment, useEffect, useState } from "react";
import {
  Dialog,
  Disclosure,
  Menu,
  Popover,
  Transition,
} from "@headlessui/react";
import {
  ClockIcon,
  HomeIcon,
  MenuAlt1Icon,
  ViewListIcon,
  ShoppingBagIcon,
  XIcon,
  MenuIcon,
  BellIcon,
} from "@heroicons/react/outline";
import { SearchIcon, SelectorIcon } from "@heroicons/react/solid";
import { useRouter } from "next/router";
import Image from "next/image";
import Link from "next/link";
import { useAuth0 } from "@auth0/auth0-react";
import { useAppSelector } from "../redux/hooks";
import withAuthHoc from "./hoc/authHoc";
import { toast } from "react-toastify";
import jwt_decode from "jwt-decode";
import { SearchCommandPalette } from "./Home/SearchCommandPalette";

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

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function MedeXAppShell({
  children,
  localLogin,
  localLogout,
  clearLocalStorage,
  removeAppshellHtml
}: any) {
  const router = useRouter();
  const loggedInUser: any = useAppSelector((state) => state.loggedInUserInfo);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isLoading } = useAuth0();
  const [searchField, setSearchField] = useState(false);
  const [show, setShow] = useState(false);

  const [open, setOpen] = useState(true);
  function SearchModalViewHandler() {
    setSearchField(!searchField);
    setShow(true);
  }
  // console.log("search field", searchField )

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // console.log('clearing storage called in app shell')
      return clearLocalStorage();
    }
    // Get exchange token and store user state
    if (isAuthenticated) {
      const obj: any = {};
      const exchangeToken = localStorage.getItem("exchangeToken");
      if (exchangeToken) {
        try {
          const decodedTokenInfo: any = jwt_decode(exchangeToken);
          obj.facilityId = decodedTokenInfo?.facility?.facilityId;
          obj.role = decodedTokenInfo?.role;
        } catch (err: any) {
          console.log(err);
          toast.error("Invalid token. Logging out...");
          return localLogout();
        }
      }
      localLogin(obj).catch((err: any) => {
        console.log("Error getting exchange token:", err);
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

      console.log("gggggggggggg", window);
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

  // (function (d, t) {
  //   var BASE_URL = "http://0.0.0.0:3000";
  //   var g = d.createElement(t),
  //     s = d.getElementsByTagName(t)[0];

  //   console.log("gggggggggggg", g);
  //   // g.src=BASE_URL+"/packs/js/sdk.js";
  //   // g.defer = true;
  //   // g.async = true;
  //   // s.parentNode.insertBefore(g,s);
  //   g.onload = function () {
  //     // window.chatwootSDK.run({
  //     //   websiteToken: '2Ww88XZJwMm79T99oy2mhyq1',
  //     //   baseUrl: BASE_URL
  //     // })
  //   };
  // })(document, "script");

  // const supportHandler = () => {
  //   // alert("hi");
  //   window.addEventListener("chatwoot:ready", function () {
  //     (function (d, t) {
  //       var BASE_URL = "http://0.0.0.0:3000";
  //       var g = d.createElement(t),
  //         s = d.getElementsByTagName(t)[0];

  //       console.log("gggggggggggg", g);
  //       // g.src=BASE_URL+"/packs/js/sdk.js";
  //       // g.defer = true;
  //       // g.async = true;
  //       // s.parentNode.insertBefore(g,s);
  //       g.onload = function () {
  //         // window.chatwootSDK.run({
  //         //   websiteToken: '2Ww88XZJwMm79T99oy2mhyq1',
  //         //   baseUrl: BASE_URL
  //         // })
  //       };
  //     })(document, "script");
  //   });
  // };

  return !removeAppshellHtml ? (
    <div className="min-h-full">
      <SearchCommandPalette
        show={show}
        setShow={setShow}
        setSearchField={setSearchField}
      />

      {/* When the mobile menu is open, add `overflow-hidden` to the `body` element to prevent double scrollbars */}
      <Popover
        as="header"
        className={({ open }) =>
          classNames(
            open ? "fixed inset-0 z-40 overflow-y-auto" : "",
            "bg-white shadow-sm lg:static lg:overflow-y-visible"
          )
        }
      >
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 border-b">
          <div className="relative flex justify-between xl:grid xl:grid-cols-12 lg:gap-8">
            <div className="flex md:absolute md:left-0 md:inset-y-0 lg:static xl:col-span-2">
              <div className="flex-shrink-0 flex items-center">
                <Link href="/">
                  <a>
                    <img
                      className="block h-12 w-auto"
                      src="/hng_logo.png"
                      alt="Workflow"
                    />
                  </a>
                </Link>
              </div>
            </div>
            <div
              className="min-w-0 flex-1 md:px-8 lg:px-0 xl:col-span-6"
              onClick={() => SearchModalViewHandler()}
            >
              <div className="flex items-center px-6 py-4 md:max-w-3xl md:mx-auto lg:max-w-none lg:mx-0 xl:px-0">
                <div className="w-full">
                  <label htmlFor="search" className="sr-only">
                    Search for Customer by Mobile Number
                  </label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                      <SearchIcon
                        className="h-5 w-5 text-gray-400"
                        aria-hidden="true"
                      />
                    </div>
                    <input
                      disabled={true}
                      id="search"
                      name="search"
                      className="block w-full bg-white border border-gray-300 rounded-md py-2 pl-10 pr-3 text-sm placeholder-gray-500 focus:outline-none focus:text-gray-900 focus:placeholder-gray-400 focus:ring-1 focus:ring-rose-500 focus:border-rose-500 sm:text-sm"
                      placeholder="Search for Customer by Mobile Number"
                      type="search"
                    />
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
            <div className="hidden lg:flex lg:items-center lg:justify-end xl:col-span-4">
              <button
                onClick={supportHandler}
                className="text-sm font-medium text-gray-900 hover:underline"
              >
                Get Support
              </button>

              {/*<a*/}
              {/*    href="#"*/}
              {/*    className="ml-5 flex-shrink-0 bg-white rounded-full p-1 text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"*/}
              {/*>*/}
              {/*  <span className="sr-only">View notifications</span>*/}
              {/*  <BellIcon className="h-6 w-6" aria-hidden="true" />*/}
              {/*</a>*/}

              {/* Profile dropdown */}
              <Menu as="div" className="flex-shrink-0 relative ml-5">
                <div>
                  <Menu.Button className="bg-white rounded-full flex focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500">
                    <span className="sr-only">Open user menu</span>
                    <img
                      className="h-8 w-8 rounded-full"
                      src={user.imageUrl}
                      alt=""
                    />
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
                  <Menu.Items className="origin-top-right absolute z-10 right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 py-1 focus:outline-none">
                    {userNavigation.map((item) => (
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
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </div>

        <main className="flex-1">{children}</main>
      </Popover>

      {/* <footer>
        <div className="border-t w-full mx-auto px-4 sm:px-6 lg:px-8">
          <div className="border-t border-gray-200 py-8 text-sm text-gray-500 text-center sm:text-left">
            <span className="block sm:inline">Developed by, </span>
            <span className="block sm:inline">
              &copy; HealthNet Global Pvt. Ltd.
            </span>{" "}
          </div>
        </div>
      </footer> */}
    </div>
  ) : <main className="flex-1">{children}</main> ;
}

export default withAuthHoc(MedeXAppShell);
