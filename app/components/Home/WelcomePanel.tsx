//@ts-nocheck

import {useAppSelector} from "../../redux/hooks";
import Link from "next/link";

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

const WelcomePanel = () => {
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    console.log("logged in users", loggedInUser)

    const stats = [
        {label: `@${loggedInUser?.lastName} ${loggedInUser?.firstName}`},
        // { label: {loggedInUser?.facili} },
        {label: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`},
        {label: loggedInUser?.phoneNumber},
    ]

    const user = {
        name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
        // email: 'chelsea.hagon@example.com',
        role: `#${loggedInUser?.roles?.[0]}`,
    }
    return (
        <div>
            {/* Welcome Panel */}
            <section aria-labelledby="profile-overview-title">
                <div className="rounded-lg bg-white overflow-hidden shadow">
                    <h2 className="sr-only" id="profile-overview-title">
                        Profile Overview
                    </h2>
                    <div className="bg-white p-6">
                        <div className="sm:flex sm:items-center sm:justify-between">
                            <div className="sm:flex sm:space-x-5">
                                <div className="flex-shrink-0">
                                    {/* <img className="mx-auto h-20 w-20 rounded-full" src={user.imageUrl} alt="" /> */}
                                </div>
                                <div className="mt-4 text-center sm:mt-0 sm:pt-1 sm:text-left">
                                    <p className="text-sm font-medium text-gray-600">Welcome back,</p>
                                    <p className="text-xl font-bold text-gray-900 sm:text-2xl">{user.name}</p>
                                    <p className="text-sm font-medium text-gray-600">{user.role}</p>
                                </div>
                            </div>
                            <div className="mt-5 flex justify-center sm:mt-0">
                                <Link href="/user/profile">
                                    <a
                                        className="flex justify-center items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                                    />
                                </Link>
                                View profile
                            </div>
                        </div>
                    </div>
                    <div
                        className="border-t border-gray-200 bg-gray-50 grid grid-cols-1 divide-y divide-gray-200 sm:grid-cols-3 sm:divide-y-0 sm:divide-x">
                        {stats.map((stat) => (
                            <div key={stat.label} className="px-6 py-5 text-sm font-medium text-center">
                                <span className="text-gray-600">{stat.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}

export default WelcomePanel
