//@ts-nocheck

import { useAppSelector } from "../../redux/hooks";
import Link from "next/link";
import { CheckCircleIcon, OfficeBuildingIcon, ShieldCheckIcon } from "@heroicons/react/outline";
import { PREFERENCE_TYPES } from "../../constants";
import { useEffect, useState } from "react";

const WelcomePanel = () => {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()

  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }

  }, [userPreferences]);

console.log(oneHubUserPreferences, `oneHubUserPreferences123`)
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };
  // console.log("logged in users", loggedInUser);

  // const getScopes: any = useAppSelector(
  //   (state: any) => state?.preferences
  // );
  // const getLeftMenu=getScopes?.filter((AllScopes:any)=>AllScopes?.preferenceType===PREFERENCE_TYPES?.AHLL_APP_SCOPES);

  // console.log(getLeftMenu,loggedInUser,"loggedInUserPreferences");

  const stats = [
    { label: `@${loggedInUser?.lastName} ${loggedInUser?.firstName}` },
    // { label: {loggedInUser?.facili} },
    { label: `${loggedInUser?.firstName} ${loggedInUser?.lastName}` },
    { label: loggedInUser?.phoneNumber },
  ];

  const user = {
    name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
    // email: 'chelsea.hagon@example.com',
    role: `#${loggedInUser?.roles?.[0]}`,
    facilityName: `${loggedInUser?.decodedTokenInfo?.facility?.facilityName}`,
  };
  return (
    <div>
      {/* Welcome Panel */}
      <section aria-labelledby="profile-overview-title">
        <div className="bg-white border-b overflow-hidden">
          <h2 className="sr-only" id="profile-overview-title">
            Profile Overview
          </h2>
          <div className="bg-surface">
            <div className="sm:flex sm:items-center sm:justify-between">
              <div className="p-4">
                <div className="flex items-center">
                  <img
                    className="h-16 w-16 rounded-full sm:hidden"
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.6&w=256&h=256&q=80"
                    alt=""
                  />
                  <h1 className="ml-3 text-2xl font-bold leading-7 text-gray-900 sm:leading-9 sm:truncate">
                    Hello, {user.name}
                  </h1>
                </div>
                <dl className="mt-6 flex flex-col sm:ml-3 sm:mt-1 sm:flex-row sm:flex-wrap">
                  <dt className="sr-only">Company</dt>
                  <dd className="flex items-center text-[14px] text-gray-500 font-medium capitalize sm:mr-6">
                    <OfficeBuildingIcon
                      className="flex-shrink-0 mr-1.5 h-6 w-6 text-gray-600"
                      aria-hidden="true"
                    />
                    <span className="text-gray-600">{user.facilityName}</span>
                  </dd>
                  <dt className="sr-only">Account status</dt>
                  <dd className="mt-3 flex items-center text-[14px] text-gray-500 font-medium sm:mr-6 sm:mt-0 capitalize">
                    <ShieldCheckIcon
                      className="mr-1.5 h-6 w-6 text-gray-600"
                      aria-hidden="true"
                      fill="none"
                    />
                    <span className="text-gray-600">{user.role}</span>
                  </dd>
                </dl>
              </div>
              <div className="mt-5 flex justify-center sm:mt-0">
             {oneHubUserPreferences?.preferenceInfo.home.config.isViewProfileEnable ? 
                <Link href="/resource/profile">
                  <a className="flex justify-center items-center mr-4 px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-primary-50 hover:text-gray-700 bg-primary-800 hover:bg-gray-50">
                    {" "}
                    View profile
                  </a>
                </Link>
                :null}
              </div>
            </div>
          </div>
          {/*<div*/}
          {/*    className="border-t border-gray-200 bg-gray-50 grid grid-cols-1 divide-y divide-gray-200 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">*/}
          {/*    {stats.map((stat) => (*/}
          {/*        <div key={stat.label} className="px-6 py-5 text-sm font-medium text-center">*/}
          {/*            <span className="text-gray-600">{stat.label}</span>*/}
          {/*        </div>*/}
          {/*    ))}*/}
          {/*</div>*/}
        </div>
      </section>
    </div>
  );
};

export default WelcomePanel;
