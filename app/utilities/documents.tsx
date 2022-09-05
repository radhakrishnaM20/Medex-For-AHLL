/*
  This example requires Tailwind CSS v2.0+

  This example requires some changes to your config:

  ```
  // tailwind.config.js
  module.exports = {
    // ...
    plugins: [
      // ...
      require('@tailwindcss/forms'),
    ],
  }
  ```
*/
import React, {useEffect, useState} from 'react'
import {Combobox} from '@headlessui/react'
import {CheckIcon, PaperClipIcon, SelectorIcon} from "@heroicons/react/outline";

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

/**
 *
 * @param items
 * @constructor
 */
export default function MedexDocuments({array, nameKey, urlKey}: any) {
    const [items, setItems] = useState<any>([])
    console.log(items,`MedexDocuments   `)
    useEffect(() => {
        const items: { name: any; url: any; }[] = [];
        array?.map((a: any) => items.push({name: a[nameKey], url: a[urlKey]}));
        setItems(items)
    }, [array]);

    return (
        <>
            {array.map((item: any, idx: number) => (
                <div key={idx} className="mt-1 text-sm text-gray-900">

                    <ul
                        role="list"
                        className="border border-gray-200 rounded-md divide-y divide-gray-200"
                    >
                        <li className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                            <div className="w-0 flex-1 flex items-center">
                                <PaperClipIcon
                                    className="flex-shrink-0 h-5 w-5 text-gray-400"
                                    aria-hidden="true"
                                />
                                <span className="ml-2 flex-1 w-0 truncate">
                                {item?.documentName}
                              </span>
                            </div>
                            <div className=" flex-shrink-0">
                                <a
                                    href={item?.url}
                                    target="_blank"
                                    className="font-medium text-indigo-600 hover:text-indigo-500" rel="noreferrer"
                                >
                                    Open
                                </a>
                            </div>
                        </li>
                    </ul>

                </div>
            ))}
        </>
    )
}
