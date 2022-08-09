import React from 'react'
import {
    AcademicCapIcon,
    BadgeCheckIcon,
    CashIcon,
    ClockIcon,
    ReceiptRefundIcon,
    UsersIcon,
} from '@heroicons/react/outline'
import EmrStudioConfig from "../../config/medexAppsConfig";
import Link from 'next/link';
import {SearchCommandPalette} from './SearchCommandPalette';
import {useState} from 'react';


const actions = [
    {
        icon: ClockIcon,
        name: 'Registration',
        href: '#',
        iconForeground: 'text-teal-700',
        iconBackground: 'bg-teal-50',
    },
    {
        icon: BadgeCheckIcon,
        name: 'Billing',
        href: '/billing/openBill',
        iconForeground: 'text-purple-700',
        iconBackground: 'bg-purple-50',
    },
    {
        icon: CashIcon,
        name: 'Orders',
        href: '/fulfillments/dashboard',
        iconForeground: 'text-yellow-700',
        iconBackground: 'bg-yellow-50'
    },
    {
        icon: UsersIcon,
        name: 'EMR Studio',
        href: EmrStudioConfig.getEmrStudioUrl(),
        iconForeground: 'text-sky-700',
        iconBackground: 'bg-sky-50',
    },
    {
        icon: ReceiptRefundIcon,
        name: 'SCM',
        href: EmrStudioConfig.getScmUrl(),
        iconForeground: 'text-rose-700',
        iconBackground: 'bg-rose-50',
    },
    {
        icon: AcademicCapIcon,
        name: 'Admin',
        href: 'http://localhost:1337/admin',
        iconForeground: 'text-indigo-700',
        iconBackground: 'bg-indigo-50',
    },
    {
        icon: CashIcon,
        name: 'Cancelled Orders',
        href: '/cancellation/cancellationDashboard',
        iconForeground: 'text-yellow-700',
        iconBackground: 'bg-yellow-50'
    },
]

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}


const ActionsPanel = () => {
    const [searchField, setSearchField] = useState(false);
    const [show, setShow] = useState(false)
    const [open, setOpen] = useState(true);

    function SearchModalViewHandler() {
        setSearchField(!searchField)
        setShow(true)
    }

    return (

        <div>
            <SearchCommandPalette show={show} setShow={setShow} setSearchField={setSearchField}/>
            <section aria-labelledby="quick-links-title">
                <div
                    className="rounded-lg bg-gray-50 overflow-hidden shadow divide-y divide-gray-200 sm:divide-y-0 sm:grid sm:grid-cols-2 sm:gap-px">
                    <h2 className="sr-only" id="quick-links-title">
                        Quick links
                    </h2>
                    {actions.map((action: any, actionIdx) => (
                        <div
                            onClick={() => {
                                actionIdx === 0 ? SearchModalViewHandler() : ""
                            }}
                            key={action.name}
                            className={classNames(
                                actionIdx === 0 ? 'rounded-tl-lg rounded-tr-lg sm:rounded-tr-none' : '',
                                actionIdx === 1 ? 'sm:rounded-tr-lg' : '',
                                actionIdx === actions.length - 2 ? 'sm:rounded-bl-lg' : '',
                                actionIdx === actions.length - 1 ? 'rounded-bl-lg rounded-br-lg sm:rounded-bl-none' : '',
                                'flex flex-row justify-between items-center group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-cyan-500'
                            )}
                        >
                            <div className="flex flex-row items-center gap-4">
                                <div>
            <span
                className={classNames(
                    action.iconBackground,
                    action.iconForeground,
                    'rounded-lg inline-flex p-3 ring-4 ring-white'
                )}
            >
              <action.icon className="h-6 w-6" aria-hidden="true"/>
            </span>
                                </div>
                                <div>
                                    <h3 className="text-lg font-medium">
                                        {actionIdx === 0 ?
                                            <Link href={action?.href} className="focus:outline-none">
                                                <a

                                                >

                                                    <span className="absolute inset-0" aria-hidden="true"/>
                                                    {action.name}
                                                </a></Link> :
                                            <Link href={action?.href} className="focus:outline-none">
                                                <a

                                                    target="_blank">
                                                    <span className="absolute inset-0" aria-hidden="true"/>
                                                    {action.name}
                                                </a></Link>
                                        }
                                    </h3>
                                    {/*<p className="mt-2 text-sm text-gray-500">*/}
                                    {/*  Doloribus dolores nostrum quia qui natus officia quod et dolorem. Sit repellendus qui ut at*/}
                                    {/*  blanditiis et quo et molestiae.*/}
                                    {/*</p>*/}
                                </div>
                            </div>
                            <div
                                className="pointer-events-none top-6 right-6 text-gray-300 group-hover:text-gray-400"
                                aria-hidden="true"
                            >
                                <svg
                                    className="h-6 w-6"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        d="M20 4h1a1 1 0 00-1-1v1zm-1 12a1 1 0 102 0h-2zM8 3a1 1 0 000 2V3zM3.293 19.293a1 1 0 101.414 1.414l-1.414-1.414zM19 4v12h2V4h-2zm1-1H8v2h12V3zm-.707.293l-16 16 1.414 1.414 16-16-1.414-1.414z"/>
                                </svg>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}

export default ActionsPanel
