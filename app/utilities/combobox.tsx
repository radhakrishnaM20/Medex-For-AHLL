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
import React from 'react';
import { useEffect, useState } from 'react'
import { Combobox } from '@headlessui/react'
import { CheckIcon, SelectorIcon } from "@heroicons/react/outline";

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

// CSS for the tooltip
const tooltipStyles = `
    .tooltip-active:after {
        content: attr(data-tooltip);
        position: absolute;
        top: calc(100% + 0.5rem); /* Position below the element */
        left: 50%;
        transform: translateX(-50%);
        white-space: nowrap; /* Keep the content in one line */
        padding: 0.5rem;
        background-color: #333;
        color: #fff;
        border-radius: 0.25rem;
        z-index: 1000;
        visibility: visible;
        opacity: 1;
        transition: opacity 0.3s;
    }

    .tooltip-active:before {
        content: "";
        position: absolute;
        top: 100%; /* Position the tip below the tooltip */
        left: 50%;
        margin-left: -0.5rem; /* Adjust the position of the tip */
        border-width: 0 0.5rem 0.5rem; /* Pointing downwards */
        border-style: solid;
        border-color: transparent transparent #333;
        z-index: 1000;
    }
`;
/**
 *
 * @param items
 * @constructor
 */
export default function MedexCombobox({ array, idKey, nameKey, onSelect, subtextKey, clearOnSelection = false }: any) {
    const [items, setItems] = useState<any>([])
    const [query, setQuery] = useState('')
    const [selectedItem, setSelectedItem] = useState('')
    const [hoveredOption, setHoveredOption] = useState(null);
    // let filteredItems:any=[];
    const filteredItems =
        query === ''
            ? items
            : items?.filter((item: any) => {
                return item?.name?.toLowerCase().includes(query?.toLowerCase())
            })

    useEffect(() => {
        const items: { id: any; name: any; subtext: any }[] = [];
        array?.forEach((a: any) => {
            const itemToAdd: any = {
                id: idKey === 'package.skuId' ? a?.package?.skuId : a[idKey],
                name: nameKey === 'package.skuName' ? a?.package?.skuName : a[nameKey], //a?.packageId ? a?.package?.skuName :
            }
            if (subtextKey) {
                itemToAdd.subtext = a[subtextKey]
            }
            items.push(itemToAdd)
        });
        setItems(items)

        // Inject the tooltip styles into the DOM
        const styleElement = document.createElement('style');
        styleElement.innerHTML = tooltipStyles;
        document.head.appendChild(styleElement);

        // Cleanup function to remove the injected styles when the component unmounts
        return () => {
            document.head.removeChild(styleElement);
        };
    }, [array]);

    const optionChanged = (item: any) => {
        if (!clearOnSelection) {
            setSelectedItem(() => item)
        }
        if (idKey === 'package.skuId') {
            onSelect(array.find((a: any) => a?.package?.skuId === item?.id))
        }
        else if (idKey === "packageId") {
            onSelect(array.find((a: any) => a?.package?.skuId === item?.id))
        }
        else {
            // console.log(JSON.stringify(array),"JSON.stringify(array)")
            // alert(`${idKey}-${JSON.stringify(item)}`);
            onSelect(array.find((a: any) => a[idKey] === item?.id && a[nameKey] === item?.name))
        }

    }
    return (
        <Combobox as="div" value={selectedItem} onChange={optionChanged}>
            {/*<Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label>*/}
            <div className="relative mt-1">
                <Combobox.Input
                    className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                    onChange={(event) => setQuery(event.target.value)}
                    name="randomComboBoxUnique"
                    autoComplete="off"
                    onKeyDown={(e) => {
                        // Prevent focus change when Tab key is pressed
                        if (e.key === 'Tab') {
                            e.preventDefault();
                        }
                    }}
                    displayValue={(item: any) => item?.name ? item?.name : item?.package?.skuName}
                />
                <Combobox.Button
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                    <SelectorIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </Combobox.Button>

                {filteredItems.length > 0 && (
                    <Combobox.Options
                        className="absolute z-10 pt-1 pb-10 max-h-60 w-full overflow-scroll rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm"
                    >
                        {filteredItems.map((item: any) => (
                            <Combobox.Option
                                key={item?.id}
                                value={item}
                                className={({ active }) =>
                                    classNames(
                                        'relative cursor-default select-none py-2 pl-3 pr-9',
                                        active ? 'bg-indigo-600 text-white' : 'text-gray-900'
                                    )
                                }
                                data-tooltip={item?.name ? item?.name : item?.package?.skuName}
                            >
                                {({ active, selected }) => (
                                    <>
                                        <span className={classNames('block capitalize', selected && 'font-semibold')} style={{ wordWrap: 'break-word' }}>
                                            {/* Apply word-wrap: break-word style here */}
                                            {item?.name ? item?.name : item?.package?.skuName}
                                        </span>
                                        {/*<span
                  className={classNames(
                      'ml-2 truncate text-gray-500',
                      active ? 'text-indigo-200' : 'text-gray-500'
                  )}
                                      >
                  {item.subtext}
                </span>*/}

                                        {selected && (
                                            <span
                                                className={classNames(
                                                    'absolute inset-y-0 right-0 flex items-center pr-4',
                                                    active ? 'text-white' : 'text-indigo-600'
                                                )}
                                            >
                                                <CheckIcon className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                        )}
                                    </>
                                )}
                            </Combobox.Option>
                        ))}
                    </Combobox.Options>
                )}

            </div>
        </Combobox>
    )
}
