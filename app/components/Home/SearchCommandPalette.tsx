//@ts-nocheck

import {Fragment, useState} from "react";
import Router, {useRouter} from "next/router";
import {Combobox, Dialog, Transition} from "@headlessui/react";
import {SearchIcon} from "@heroicons/react/solid";
//import { UsersIcon } from '@heroicons/react/outline'
import {ChevronRightIcon} from "@heroicons/react/solid";
import iamService from "../../services/iam.service";
import {dateNew} from "../Billing/ReUsableFunctions"

function classNames(...classes: any) {
    return classes.filter(Boolean).join(" ");
}

export const SearchCommandPalette = ({
                                         show,
                                         setShow,
                                         setSearchField,
                                     }: any) => {
    const [query, setQuery] = useState("");

    const [open, setOpen] = useState(true);
    const [usersData, setUsersData] = useState([]);
    const [DpPhoto, SetDpPhoto] = useState();
    const [SearchMno, setSearchMno] = useState("");
    const [dataFound, setDataFound] = useState("");
    const [searchedValue, setSearchedValue] = useState("");

    const searchingHandler = async (event) => {
        //console.log(event.target.value,'serached value')
        setQuery(event.target.value);
        setSearchMno(event.target.value);
        setSearchedValue(event.target.value);
        if (event.target.value.length >= 10) {
            const searchResult = await iamService.searchUserByPhoneNumber(
                event.target.value
            );
            console.log(searchResult?.data?.users, "data from aoi call");

            setUsersData(searchResult?.data?.users);
            if (searchResult?.data?.users.length === 1) {
                setDataFound("Yes");
            }
            if (searchResult?.data?.users.length === 0) {
                setDataFound("No");
            }

            SetDpPhoto(
                searchResult?.data?.user?.appUserInfo?.dp ||
                searchResult?.data?.user?.appUserInfo?.capturePicture ||
                "../images/df.png"
            );
        }
        if (event.target.value.length === 0) {
            setUsersData([]);
        }
    };

    // console.log(router, "routerr")
    const setPatientJSONData = async (medxid: any, userid: any) => {
        // if(router.pathname==="/registration/Info"){
        //   location.reload();
        // }

        setOpen(false);
        Router.push(
            `/customer/${medxid}`
        );
    };
    const close = () => {
        setShow(false);
    };
    const addnewpatient = async (e: any) => {
        setShow(false);
        setUsersData([]);
        Router.push("https://users.play.medeintegra.app");
    };

    const epochToDateConverter = (date) => {
        return dateNew(date)
    }
    const keyPressHandler = (e) => {
        e.preventDefault();

        // if(event.key === 'Enter'){

        // }
        alert(e)
    }

    return (
        <Transition.Root
            show={show}
            as={Fragment}
            afterLeave={() => setQuery("")}
            appear
        >
            <Dialog as="div" className="relative z-10" onClose={() => close()}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-25 transition-opacity"/>
                </Transition.Child>

                <div className="fixed inset-0 z-10 overflow-y-auto p-4 sm:p-6 md:p-20">
                    <Transition.Child
                        as={Fragment}
                        enter="ease-out duration-300"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-200"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                    >
                        <Dialog.Panel
                            className="mx-auto max-w-3xl transform divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-black ring-opacity-5 transition-all">
                            <Combobox onChange={(person) => console.log(person)}>
                                {({activeOption}) => (
                                    <>
                                        <div className="relative">
                                            <SearchIcon
                                                className="pointer-events-none absolute top-3.5 left-4 h-5 w-5 text-gray-400"
                                                aria-hidden="true"
                                            />
                                            <Combobox.Input
                                                className="h-12 w-full border-0 bg-transparent pl-11 pr-4 text-gray-800 placeholder-gray-400 focus:ring-0 sm:text-sm"
                                                placeholder="Enter Mobile Number or UHID of the Customer"
                                                onChange={(event) => searchingHandler(event)}
                                            />
                                        </div>

                                        {(query !== "" || usersData.length > 0) && (
                                            <Combobox.Options
                                                as="div"
                                                static
                                                hold
                                                className="flex divide-x divide-gray-100 justify-center"
                                            >
                                                <div
                                                    className="w-80 max-h-96 flex-none flex-col divide-y divide-gray-100 overflow-y-auto sm:flex">
                                                    <div
                                                        className={classNames(
                                                            "max-h-65 min-w-0 flex-auto scroll-py-4 overflow-y-auto overscroll-none pr-4 py-4",
                                                            activeOption && "sm:h-96"
                                                        )}
                                                    >
                                                        {/* {query === '' && (
                            <h2 className="mt-2 mb-4 text-xs font-semibold text-gray-500">Recent searches</h2>
                          )} */}
                                                        <div className="mx-2 text-sm text-gray-700 ">
                                                            {(query === "" ? [] : usersData).map((person) => (
                                                                <Combobox.Option
                                                                    as="div"
                                                                    key={person.appId}
                                                                    onKeyPress={(e) => keyPressHandler(e)}
                                                                    value={person}
                                                                    className={({active}) =>
                                                                        classNames(
                                                                            "flex cursor-default select-none items-center rounded-md p-2",
                                                                            active && "bg-gray-100 text-gray-900"
                                                                        )
                                                                    }
                                                                >
                                                                    {({active}) => (
                                                                        <>
                                                                            <img
                                                                                src={DpPhoto}
                                                                                width="20px"
                                                                                height="20px"
                                                                                alt="22"
                                                                                className="h-6 w-6 flex-none rounded-full"
                                                                            />
                                                                            <span className="ml-3 flex-auto truncate">
                                        {person?.appUserInfo?.fullName || person?.appUserInfo?.firstName + " " + person?.appUserInfo?.lastName}
                                      </span>
                                                                            {active && (
                                                                                <ChevronRightIcon
                                                                                    className="ml-3 h-5 w-5 flex-none text-gray-400"
                                                                                    aria-hidden="true"
                                                                                />
                                                                            )}
                                                                        </>
                                                                    )}
                                                                </Combobox.Option>
                                                            ))}
                                                        </div>
                                                    </div>

                                                    {usersData?.length ? (
                                                        <div className="min-w-10 px-14 py-6">
                                                            {/* <div>
                                <div
                                  className="flex items-center justify-center "
                                  style={{ minHeight: "55px" }}
                                ></div>
                              </div> */}
                                                            <button
                                                                type="button"
                                                                onClick={addnewpatient}
                                                                className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                            >
                                                                <svg
                                                                    className="-ml-1 mr-2 h-5 w-5"
                                                                    x-description="Heroicon name: solid/plus"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                    viewBox="0 0 20 20"
                                                                    fill="currentColor"
                                                                    aria-hidden="true"
                                                                >
                                                                    <path
                                                                        fillRule="evenodd"
                                                                        d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                                                        clipRule="evenodd"
                                                                    ></path>
                                                                </svg>
                                                                Add New Patient
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        ""
                                                    )}

                                                    {dataFound === "No" &&
                                                    usersData.length == 0 &&
                                                    searchedValue.length == 10 ? (
                                                        <div>
                                                            <div className="bg-white px-2 rounded-lg mb-5 ">
                                                                <div className="text-center">
                                                                    No Details Found With Given Search Data
                                                                    <div className="mt-6">
                                                                        <button
                                                                            type="button"
                                                                            onClick={addnewpatient}
                                                                            className="inline-flex items-center px-2 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                                                        >
                                                                            <svg
                                                                                className="-ml-1 mr-2 h-5 w-5"
                                                                                x-description="Heroicon name: solid/plus"
                                                                                xmlns="http://www.w3.org/2000/svg"
                                                                                viewBox="0 0 20 20"
                                                                                fill="currentColor"
                                                                                aria-hidden="true"
                                                                            >
                                                                                <path
                                                                                    fillRule="evenodd"
                                                                                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                                                                                    clipRule="evenodd"
                                                                                ></path>
                                                                            </svg>
                                                                            Add New Patient
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        ""
                                                    )}
                                                </div>

                                                {activeOption && (
                                                    <div
                                                        className="hidden h-96 w-1/2 flex-none flex-col divide-y divide-gray-100 overflow-y-auto sm:flex">
                                                        <div className="flex-none p-6 text-center">
                                                            <img
                                                                src={DpPhoto}
                                                                width="40px"
                                                                height="40px"
                                                                alt=""
                                                                className="mx-auto h-16 w-16 rounded-full"
                                                            />
                                                            <h2 className="mt-3 font-semibold text-gray-900">
                                                                {activeOption?.appUserInfo?.fullName || activeOption?.appUserInfo?.firstName + " " + activeOption?.appUserInfo?.lastName}
                                                            </h2>
                                                            <p className="text-sm leading-6 text-gray-500">
                                                                {activeOption.role}
                                                            </p>
                                                        </div>
                                                        <div className="flex flex-auto flex-col justify-between p-6">
                                                            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 text-sm text-gray-700">
                                                                <dt className="col-end-1 font-semibold text-gray-900">
                                                                    D.O.B
                                                                </dt>
                                                                <dd className="truncate">
                                                                    {/* {activeOption.appUserInfo?.age} */}
                                                                    {/* {new Date(activeOption.appUserInfo?.dobInEpoch).toLocaleString().split(',')[0]} */}
                                                                    {epochToDateConverter(activeOption.appUserInfo?.dobInEpoch)}
                                                                </dd>
                                                                <dt className="col-end-1 font-semibold text-gray-900">
                                                                    Phone
                                                                </dt>
                                                                <dd>
                                                                    {activeOption.appUserInfo?.mobileNumber}
                                                                </dd>

                                                                <dt className="col-end-1 font-semibold text-gray-900">
                                                                    Email
                                                                </dt>
                                                                <dd className="truncate">
                                                                    <a
                                                                        href={`mailto:${activeOption.appUserInfo?.email}`}
                                                                        className="text-indigo-600 underline"
                                                                    >
                                                                        {activeOption.appUserInfo?.email}
                                                                    </a>
                                                                </dd>
                                                            </dl>
                                                            <button
                                                                type="button"
                                                                className="mt-6 w-full rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                                onClick={(e) => {
                                                                    setPatientJSONData(
                                                                        activeOption?.medexUID,
                                                                        activeOption?.appUserId
                                                                    );
                                                                    setShow(false);
                                                                    setUsersData([]);
                                                                }}
                                                            >
                                                                View Profile
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </Combobox.Options>
                                        )}

                                        {/* {query !== '' && filteredPeople.length === 0 && (
                      <div className="py-14 px-6 text-center text-sm sm:px-14">
                        <UsersIcon className="mx-auto h-6 w-6 text-gray-400" aria-hidden="true" />
                        <p className="mt-4 font-semibold text-gray-900">No people found</p>
                        <p className="mt-2 text-gray-500">
                          We couldn’t find anything with that term. Please try again.
                        </p>
                      </div>
                    )} */}
                                    </>
                                )}
                            </Combobox>
                        </Dialog.Panel>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition.Root>
    );
};
