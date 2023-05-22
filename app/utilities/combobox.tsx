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
import { useEffect, useState } from 'react'
import { Combobox } from '@headlessui/react'
import { CheckIcon, SelectorIcon } from "@heroicons/react/outline";

function classNames(...classes: any) {
    return classes.filter(Boolean).join(' ')
}

/**
 *
 * @param items
 * @constructor
 */
export default function MedexCombobox({ array, idKey, nameKey, onSelect, subtextKey, clearOnSelection = false }: any) {
    const [items, setItems] = useState<any>([])
    const [query, setQuery] = useState('')
    const [selectedItem, setSelectedItem] = useState('')
    // let filteredItems:any=[];
    // console.log(array, idKey, nameKey, items, "MedexCombobox");
    const filteredItems =
        query === ''
            ? items
            : items?.filter((item: any) => {
                return item?.name?.toLowerCase().includes(query?.toLowerCase())
            })

    useEffect(() => {
        const items: { id: any; name: any; subtext: any }[] = [];
        array?.forEach((a: any) => {
            // console.log(a, "itemToAdditemToAdd");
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
    }, [array]);

    const optionChanged = (item: any) => {
        // console.log(item, idKey, "itemitem-item");
        if (!clearOnSelection) {
            setSelectedItem(()=>item)
        }
       if(idKey==='package.skuId'){
        // console.log(array.find((a: any) => a?.package?.skuId === item?.id), idKey, "itemitem-item");
        onSelect(array.find((a: any) => a?.package?.skuId === item?.id))
       }
       else{
        onSelect(array.find((a: any) => a[idKey] === item?.id))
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
                    displayValue={(item: any) => item?.name ? item?.name : item?.package?.skuName}
                />
                <Combobox.Button
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
                    <SelectorIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </Combobox.Button>

                {filteredItems.length > 0 && (
                    <Combobox.Options
                        className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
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
                            >
                                {({ active, selected }) => (
                                    <>
                                        <span className={classNames('block truncate capitalize', selected && 'font-semibold')}>{item?.name ? item?.name : item?.package?.skuName}</span>
                                        {/*<span*/}
                                        {/*    className={classNames(*/}
                                        {/*        'ml-2 truncate text-gray-500',*/}
                                        {/*        active ? 'text-indigo-200' : 'text-gray-500'*/}
                                        {/*    )}*/}
                                        {/*                    >*/}
                                        {/*    {item.subtext}*/}
                                        {/*  </span>*/}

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
