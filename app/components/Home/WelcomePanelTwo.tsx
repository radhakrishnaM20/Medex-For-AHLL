//@ts-nocheck

import { useAppSelector } from "../../redux/hooks";
import Link from "next/link";
import { CheckCircleIcon, OfficeBuildingIcon, ShieldCheckIcon } from "@heroicons/react/outline";
import { PREFERENCE_TYPES } from "../../constants";
import { useEffect, useState } from "react";
import SearchCommandPalette from "./SearchCommandPalette";
import { SearchIcon } from "@heroicons/react/solid";
import { ClassNames } from "@emotion/react";

const WelcomePanelTwo = () => {
    const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
    const [show, setShow] = useState(false);
    const [searchField, setSearchField] = useState(false);
    const [familyTag, setFamilyTag] = useState(false);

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

    const getAhllAppScopes = async () => {

        if (userPreferences?.length > 0) {
            let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
            setOneHubUserPreferences(preferneces)
        }

    };

    const stats = [
        { label: `@${loggedInUser?.lastName} ${loggedInUser?.firstName}` },
        { label: `${loggedInUser?.firstName} ${loggedInUser?.lastName}` },
        { label: loggedInUser?.phoneNumber },
    ];

    const user = {
        name: `${loggedInUser?.firstName} ${loggedInUser?.lastName}`,
        role: `#${loggedInUser?.roles?.[0]}`,
        facilityName: `${loggedInUser?.decodedTokenInfo?.facility?.facilityName}`,
    };

    function SearchModalViewHandler() {
        setSearchField(!searchField);
        setShow(true);
        setFamilyTag(true);
    }

    return (
        <>
            {/* <div id="newsletter-banner" tabindex="-1" class="fixed top-0 z-50 flex justify-start md:w-[70%] lg:w-[80%] xl:w-[85%] 2xl:w-[100%] p-2 border-b border-gray-200 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 shadow-md">
                <div className="flex items-start capitalize flex-shrink-0 w-full sm:w-auto" >
                    <h1 className="ml-3  text-lg font-bold leading-7 sm:leading-9 sm:truncate text-customColor" style={{ fontFamily: 'Bahnschrift, sans-serif' }}>
                        Hello, {user.name}
                        <div className="-mt-[5%]">
                            <span className="text-sm pr-3 font-light text-gray-500">{user.facilityName}</span>
                            <div class="inline-block h-[10px] min-h-[1em] w-0.5 self-stretch bg-neutral-200 dark:bg-white/10"></div>
                            <span className="text-sm text-gray-500 font-light pl-3">{user.role}</span>
                        </div>
                    </h1>
                </div>
                <div className="w-full">
                    <div className="relative mt-2 ml-[4%] lg:ml-[0%] w-full">
                        <SearchIcon
                            className="pointer-events-none absolute top-2 h-6 w-6 text-gray-400"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            name="name"
                            onClick={() => SearchModalViewHandler()}
                            id="search"
                            className="peer block w-96 border-0 bg-gray-50 py-1.5 pl-10 text-gray-900 focus:ring-0 sm:text-sm sm:leading-6"
                            placeholder="Search for Customer by Mobile Number Or UHID"
                        />
                        <div
                            className="absolute inset-x-0 bottom-0 w-[90%] border-t border-gray-300 peer-focus:border-t-2 peer-focus:border-indigo-600"
                            aria-hidden="true"
                        />
                    </div>
                </div>
                <div className="flex mr-[6%] pt-2 text-gray-600">
                    <div className="flex space-x-4 ">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                            <path fillRule="evenodd" d="M11.078 2.25c-.917 0-1.699.663-1.85 1.567L9.05 4.889c-.02.12-.115.26-.297.348a7.493 7.493 0 0 0-.986.57c-.166.115-.334.126-.45.083L6.3 5.508a1.875 1.875 0 0 0-2.282.819l-.922 1.597a1.875 1.875 0 0 0 .432 2.385l.84.692c.095.078.17.229.154.43a7.598 7.598 0 0 0 0 1.139c.015.2-.059.352-.153.43l-.841.692a1.875 1.875 0 0 0-.432 2.385l.922 1.597a1.875 1.875 0 0 0 2.282.818l1.019-.382c.115-.043.283-.031.45.082.312.214.641.405.985.57.182.088.277.228.297.35l.178 1.071c.151.904.933 1.567 1.85 1.567h1.844c.916 0 1.699-.663 1.85-1.567l.178-1.072c.02-.12.114-.26.297-.349.344-.165.673-.356.985-.57.167-.114.335-.125.45-.082l1.02.382a1.875 1.875 0 0 0 2.28-.819l.923-1.597a1.875 1.875 0 0 0-.432-2.385l-.84-.692c-.095-.078-.17-.229-.154-.43a7.614 7.614 0 0 0 0-1.139c-.016-.2.059-.352.153-.43l.84-.692c.708-.582.891-1.59.433-2.385l-.922-1.597a1.875 1.875 0 0 0-2.282-.818l-1.02.382c-.114.043-.282.031-.449-.083a7.49 7.49 0 0 0-.985-.57c-.183-.087-.277-.227-.297-.348l-.179-1.072a1.875 1.875 0 0 0-1.85-1.567h-1.843ZM12 15.75a3.75 3.75 0 1 0 0-7.5 3.75 3.75 0 0 0 0 7.5Z" clipRule="evenodd" />
                        </svg>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="h-5 w-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
                        </svg>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                            <path fillRule="evenodd" d="M5.25 9a6.75 6.75 0 0 1 13.5 0v.75c0 2.123.8 4.057 2.118 5.52a.75.75 0 0 1-.297 1.206c-1.544.57-3.16.99-4.831 1.243a3.75 3.75 0 1 1-7.48 0 24.585 24.585 0 0 1-4.831-1.244.75.75 0 0 1-.298-1.205A8.217 8.217 0 0 0 5.25 9.75V9Zm4.502 8.9a2.25 2.25 0 1 0 4.496 0 25.057 25.057 0 0 1-4.496 0Z" clipRule="evenodd" />
                        </svg>
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5">
                            <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 1 1 9 0 4.5 4.5 0 0 1-9 0ZM3.751 20.105a8.25 8.25 0 0 1 16.498 0 .75.75 0 0 1-.437.695A18.683 18.683 0 0 1 12 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 0 1-.437-.695Z" clipRule="evenodd" />
                        </svg>
                    </div>
                </div>
            </div> */}
            <div>
                <SearchCommandPalette
                    show={show}
                    setShow={setShow}
                    setSearchField={setSearchField}
                    setFamilyTag={setFamilyTag}
                />
            </div>
        </>
    );
};

export default WelcomePanelTwo;
