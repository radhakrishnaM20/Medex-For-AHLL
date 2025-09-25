import { useEffect, useState } from "react";

import RecentOrders from "../../components/Home/RecentOrders";
import WelcomePanel from "../../components/Home/WelcomePanel";
import ActionsPanel from "../../components/Home/ActionsPanel";
import RecentLeads from "../../components/Home/RecentLeads";
import { useAppSelector } from "../../redux/hooks";
import { PREFERENCE_TYPES } from "../../constants";
import iamService from "../../services/iam.service";
import parse from "html-react-parser";

const HomePage = () => {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [announcements, setAnnouncements] = useState<any>();
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const getAnnouncements = async () => {
    const objAnnouncemnets = await iamService.getAnnouncements();
    setAnnouncements(() => objAnnouncemnets?.data?.announcements);
  };

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
      getAnnouncements();
    }
  }, [userPreferences]);
  const getAhllAppScopes = () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };

  return (
    <>
      <div className="overflow-y-scroll scrollbar-hide">
        <main className="pb-8">
          {/* Welcome panel */}
          <WelcomePanel />
          <div className="max-w-3xl mx-auto py-4 px-4 lg:max-w-7xl">
            <h1 className="sr-only">Profile</h1>
            {/* Main 3 column grid */}
            <div className="grid grid-cols-1 gap-4 items-start lg:grid-cols-3 lg:gap-8  max-h-[45rem]">
              {/* Left column */}
              <div className="grid grid-cols-1 gap-4 lg:col-span-2 ">
                {/* Actions panel */}
                <ActionsPanel />

                {/* Announcements */}
                <section
                  aria-labelledby="announcements-title"
                  className="overflow-y-auto scrollbar-hide"
                >
                  <div className="rounded-lg bg-white overflow-hidden border">
                    <div className="p-6">
                      <h2
                        className="text-lg font-extrabold text-gray-900"
                        id="announcements-title"
                      >
                        Announcements
                      </h2>
                      <div className="flow-root mt-6">
                        <ul
                          role="list"
                          className="-my-5 divide-y divide-gray-200"
                        >
                          {announcements?.length
                            ? announcements?.map((announcement: any, idx: any) => (
                                <li key={idx} className="py-5">
                                  <div className="relative focus-within:ring-2 focus-within:ring-cyan-500">
                                    <h3 className="text-sm font-bold text-gray-800">
                                      <a
                                        href={announcement?.href}
                                        className="hover:underline focus:outline-none"
                                      >
                                        {/* Extend touch target to entire panel */}
                                        <span
                                          className="absolute inset-0"
                                          aria-hidden="true"
                                        />
                                        {announcement?.title}
                                      </a>
                                    </h3>
                                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                                      {announcement?.subTitle}
                                    </p>
                                    <br />
                                    {/* {console.log(parse(announcement?.content), "announcement?.content")} */}
                                    {parse(announcement?.content)?.length ? (
                                      parse(announcement?.content)?.map(
                                        (objContent: any, idx: any) => (
                                          <div key={idx}>{objContent}</div>
                                        )
                                      )
                                    ) : (
                                      <div key={idx}>
                                        {parse(announcement?.content)}
                                      </div>
                                    )}
                                  </div>
                                </li>
                              ))
                            : "---"}
                        </ul>
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right column */}
              <div className="grid grid-cols-1 gap-4  max-h-[45rem]">
                {/* Recent Orders */}
                {oneHubUserPreferences?.preferenceInfo.home.config
                  .isRecentOrderEnable ? (
                  <RecentOrders />
                ) : null}
                {oneHubUserPreferences?.preferenceInfo.home.config
                  .isRecentLeadsEnable ? (
                  <RecentLeads />
                ) : null}

                {/* Announcements */}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default HomePage;
