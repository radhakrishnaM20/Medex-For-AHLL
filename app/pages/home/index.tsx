//@ts-nocheck
import RecentOrders from '../../components/Home/RecentOrders'
import WelcomePanelTwo from '../../components/Home/WelcomePanelTwo'
import ActionsPanelTwo from '../../components/Home/ActionsPanelTwo'
import RecentLeads from '../../components/Home/RecentLeads'
import { useEffect, useState } from 'react'
import { useAppSelector } from '../../redux/hooks'
import { PREFERENCE_TYPES } from '../../constants'
import iamService from '../../services/iam.service'
import parse from 'html-react-parser';
import RecentCardiology from '../../components/Home/RecentCardiology'
import RecentRadiology from '../../components/Home/RecentRediology'


// const announcements = [
//     {
//         id: 1,
//         title: 'Office closed on July 2nd',
//         href: '#',
//         preview:
//             'Cum qui rem deleniti. Suscipit in dolor veritatis sequi aut. Vero ut earum quis deleniti. Ut a sunt eum cum ut repudiandae possimus. Nihil ex tempora neque cum consectetur dolores.',
//     },
//     {
//         id: 2,
//         title: 'New password policy',
//         href: '#',
//         preview:
//             'Alias inventore ut autem optio voluptas et repellendus. Facere totam quaerat quam quo laudantium cumque eaque excepturi vel. Accusamus maxime ipsam reprehenderit rerum id repellendus rerum. Culpa cum vel natus. Est sit autem mollitia.',
//     },
//     {
//         id: 3,
//         title: 'Office closed on July 2nd',
//         href: '#',
//         preview:
//             'Tenetur libero voluptatem rerum occaecati qui est molestiae exercitationem. Voluptate quisquam iure assumenda consequatur ex et recusandae. Alias consectetur voluptatibus. Accusamus a ab dicta et. Consequatur quis dignissimos voluptatem nisi.',
//     },
// ]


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
        // console.log(objAnnouncemnets?.data?.announcements, "announcements");
        setAnnouncements(() => objAnnouncemnets?.data?.announcements);
    }

    useEffect(() => {
        if (userPreferences) {
            getAhllAppScopes();
            getAnnouncements();
        }
    }, [userPreferences]);
    const getAhllAppScopes = async () => {

        if (userPreferences?.length > 0) {
            let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
            setOneHubUserPreferences(preferneces)
        }

    };

    return (
        <>
            <div className="bg-slate-100 h-screen overflow-y-scroll scrollbar-hide">
                <main className="pb-8">
                    {/* Welcome panel */}
                    <WelcomePanelTwo />
                    <div className="max-w-3xl mx-auto py-4 px-4 lg:max-w-7xl">
                        <h1 className="sr-only">Profile</h1>
                        {/* Main 3 column grid */}
                        <div className=" gap-4 items-start lg:grid-cols-3 lg:gap-8  max-h-[45rem]">
                            {/* Left column */}
                            <div className="grid grid-cols-1 gap-4 lg:col-span-2">
                                {/* Actions panel */}
                                <ActionsPanelTwo />

                                {/* Announcements */}
                                <div className=" grid grid-cols-1">
                                    {/* Recent Orders */}
                                    {oneHubUserPreferences?.preferenceInfo.home.config.isRecentOrderEnable ?
                                        <RecentOrders />
                                        : null}
                                    {/* {oneHubUserPreferences?.preferenceInfo.home.config.isRecentLeadsEnable ?
                                    <RecentLeads />
                                    : null} */}

                                    {/* Announcements */}
                                </div>
                                <div className='flex gap-4  grid grid-cols-2'>
                                    <RecentRadiology></RecentRadiology>
                                    <RecentCardiology></RecentCardiology>
                                </div>
                                <section aria-labelledby="announcements-title" className="overflow-y-auto pb-10 scrollbar-hide">
                                    <div className="rounded-lg bg-white overflow-hidden border">
                                        <div className="p-6">
                                            <h2 className="text-lg font-extrabold text-gray-900" id="announcements-title">
                                                Announcements
                                            </h2>
                                            <div className="flow-root mt-6">
                                                <ul role="list" className="-my-5 divide-y divide-gray-200">
                                                    {announcements?.length ? announcements?.map((announcement, idx: any) => (
                                                        <li key={idx} className="py-5">
                                                            <div className="relative focus-within:ring-2 focus-within:ring-cyan-500">
                                                                <h3 className="text-sm font-bold text-gray-800">
                                                                    <a href={announcement?.href} className="hover:underline focus:outline-none">
                                                                        {/* Extend touch target to entire panel */}
                                                                        <span className="absolute inset-0" aria-hidden="true" />
                                                                        {announcement?.title}
                                                                    </a>
                                                                </h3>
                                                                <p className="mt-1 text-sm text-gray-500 line-clamp-2">{announcement?.subTitle}</p><br />
                                                                {/* {console.log(parse(announcement?.content), "announcement?.content")} */}
                                                                {
                                                                    parse(announcement?.content)?.length ?
                                                                        parse(announcement?.content)?.map((objContent: any, idx: any) => (
                                                                            <div key={idx}>
                                                                                {objContent}
                                                                            </div>
                                                                        )) : <div key={idx}>
                                                                            {parse(announcement?.content)}
                                                                        </div>}
                                                            </div>
                                                        </li>
                                                    )) : '---'}
                                                </ul>
                                            </div>
                                            <div className="mt-6">
                                                {/* <a
                                                    href="#"
                                                    className="w-full flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                                >
                                                    View all
                                                </a> */}
                                            </div>
                                            <div className="mt-6">

                                            </div>
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* Right column */}

                        </div>
                    </div>
                </main>
            </div>
        </>
    )
}

export default HomePage
