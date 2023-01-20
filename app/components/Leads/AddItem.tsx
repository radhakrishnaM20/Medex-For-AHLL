//@no-check

import { Combobox } from '@headlessui/react'
import { CheckIcon, SelectorIcon } from "@heroicons/react/outline";
import { useEffect, useState } from "react";
import { PREFERENCE_TYPES } from '../../constants';
import iamService from "../../services/iam.service";
import ratecardService from '../../services/ratecards.service';
import Fuse from "fuse.js";
// import dayjs, { Dayjs } from 'dayjs';
// import TextField from '@mui/material/TextField';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { dateHandlerfunction, dateNewr } from '../Billing/ReUsableFunctions';
import moment from 'moment';

function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}


const AddItem = ({ patientDetails, selectedItem, setTableItemData, setPreferedTime }: any) => {
    // const [value, setValue] = useState<Dayjs | null>(dayjs(new Date()));
    const [availableFacilities, setAvailableFacilities] = useState([])
    const [filterFacilities, setFilterFacilities] = useState([])
    const [facility, setFacility] = useState("")
    const [skuData, setSkuData] = useState([])
    const [filterData, setFilterData] = useState([])
    const facilitiesList = async () => {
        const list = await iamService.getFacilities()
        setAvailableFacilities(list?.data?.facilities)
        setFilterFacilities(list?.data?.facilities)

    }

    const searchItems = async (e: any) => {
        const usingFuse = new Fuse(filterData, {
            keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
            includeScore: false,
        });
        const result: any = usingFuse.search(e).map((search) => search.item);

        setSkuData(result);
    };
    const faciitySearch = (e: any) => {
        const usingFuse = new Fuse(filterFacilities, {
            keys: ["facilityName"],
            includeScore: false,
        });
        const result: any = usingFuse.search(e).map((search) => search.item);
        console.log(result, `setAvailableFacilities`)
        setAvailableFacilities(result);

    }

    const facilityHandler = async (data: any) => {
        if(!patientDetails?.leadId){
            setTableItemData([])

        }
        setFacility(data)
        patientDetails.facilityInfo.facilityId = data?.facilityId,
            patientDetails.facilityInfo.facilityName = data?.facilityName

        const rateCards: any = await iamService.getPreferenceByPreferenceType(`${PREFERENCE_TYPES.RATE_CARDS}/sourceId/${data?.facilityId}`);
        const collectRateCardId: any = [];
        rateCards?.preferenceInfo?.rateCards?.map((rateCardIds: any) => {
            collectRateCardId.push(rateCardIds.rateCardId);
        });
        console.log(collectRateCardId, rateCards, `rateCards123`)
        const skuFromRateCards = await ratecardService.allRateCardSkus(
            collectRateCardId
        );
        const newSkuSchema: any = [];

        skuFromRateCards?.data?.rateCards?.map((item: any) => {
            item?.skus?.map((sku: any) => {
                const skuSchema = {
                    clientId: item?.clientId,
                    clientName: item?.clientName,
                    effectiveFrom: item?.effectiveFrom,
                    effectiveTo: item?.effectiveTo,
                    isActive: item?.isActive,
                    rateCardId: item?.rateCardId,
                    rateCardName: item?.rateCardName,
                    sku: sku,
                };
                newSkuSchema.push(skuSchema);
            });
        });
        const sortDataByAscendingOrder = newSkuSchema.sort(function (
            a: any,
            b: any
        ) {
            return a.sku.skuName.localeCompare(b.sku.skuName); //using String.prototype.localCompare()
        });
        // setFilterData(sortDataByAscendingOrder)
        // setSkuData(sortDataByAscendingOrder);

    }
    const dateHandler = (time: any) => {
        // setValue(time)
        setPreferedTime(moment(time?.$d).unix())
        patientDetails.preferedTime = moment(time?.$d).unix()
    }
    useEffect(() => {
        facilitiesList()
    }, [])

    return (
        <>
            <div className='col-span-3 m-6 w-full items-center flex  sm:grid-cols-3'>
                <div>
                    <h3 className="col-span-1 text-lg leading-6 font-medium text-gray-900 items-center">
                        Search Facility
                    </h3>
                    <Combobox as="div"
                        onChange={(item) => facilityHandler(item)}
                    >
                        <div className="relative mt-1">
                            <Combobox.Input
                                placeholder='search facility...'
                                className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                                onChange={(e) =>

                                    faciitySearch(e.target.value)
                                }
                                name="randomComboBoxUnique"
                                displayValue={(item: any) => item?.facilityName}
                            />
                            <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none ">
                                <SelectorIcon
                                    className="h-5 w-5 text-gray-400"
                                    aria-hidden="true"
                                />
                            </Combobox.Button>

                            {availableFacilities.length > 0 && (
                                <Combobox.Options
                                    className="absolute z-10 mt-1 max-h-60 overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                    {availableFacilities.map((item: any) => (
                                        <Combobox.Option
                                            key={item.id}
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
                                                    <span className={classNames('block truncate capitalize', selected && 'font-semibold')}>{item?.facilityName}</span>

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

                </div>
                {facility ?
                    <div className='p-2 ml-48'>
                        <h3 className="col-span-1 text-lg leading-6 font-medium text-gray-900 items-center">
                            Search and Add an Item
                        </h3>
                        <Combobox as="div"
                            onChange={(items) =>
                                selectedItem(items)
                            }
                        >
                            {/*<Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label>*/}
                            <div className="relative mt-1">
                                <Combobox.Input
                                    placeholder='search Item...'
                                    className=" rounded-md border border-gray-300 bg-white py-2 pl-3 pr-20 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                                    onChange={(e) =>
                                        searchItems(e.target.value)
                                    }
                                    name="randomComboBoxUnique"
                                // displayValue={(item: any) => item?.sku?.skuName}

                                />
                                <Combobox.Button className="absolute inset-y-0 right-1 flex items-center rounded-r-md px-2 focus:outline-none ">
                                    <SelectorIcon
                                        className="h-5 w-5 text-gray-400"
                                        aria-hidden="true"
                                    />
                                </Combobox.Button>

                                {skuData.length > 0 && (
                                    <Combobox.Options
                                        className="w-60 absolute z-10 mt-1 max-h-60 
                                            overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                                        {skuData.map((item: any) => (
                                            <Combobox.Option
                                                key={item.id}
                                                value={item}

                                                className={({ active }) =>
                                                    classNames(
                                                        'relative cursor-default select-none py-2 pl-3 ',
                                                        active ? 'bg-indigo-600 text-white' : 'text-gray-900'
                                                    )
                                                }
                                            >
                                                {({ active, selected }) => (
                                                    <>
                                                        <li>
                                                            <div className="flex overflow-x-auto ">
                                                                <span
                                                                    className={classNames(
                                                                        "truncate",
                                                                        selected && "font-semibold"
                                                                    )}
                                                                >
                                                                    <div className="text-sm">
                                                                        {item?.skuName}
                                                                        <p className="text-xs">{item?.skuCode}</p>
                                                                    </div>
                                                                </span>

                                                                {item?.rateCardId ? (
                                                                    <span
                                                                        className={classNames(
                                                                            "truncate",
                                                                            selected && "font-semibold"
                                                                        )}
                                                                    >
                                                                        <div>
                                                                            {item?.sku?.skuName}
                                                                            <p>
                                                                                {item?.sku?.skuCode + " "} |
                                                                                {" " + item?.sku?.skuPrice}
                                                                            </p>{" "}
                                                                            <p>{item?.rateCardName}</p>
                                                                        </div>
                                                                    </span>
                                                                ) : null}


                                                            </div>
                                                        </li>
                                                        {selected && (
                                                            <span
                                                                className={classNames(
                                                                    'absolute inset-y-1 right-1 flex items-center pr-4',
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
                    </div>
                    : ""}
                {facility ?
                    <div className='p2 mt-4 ml-48'>
                        
                        <h3 className="col-span-1 text-lg leading-6 font-medium text-gray-900 items-center">
                        Preferred Time
                        </h3>
                         {/* <LocalizationProvider dateAdapter={AdapterDayjs}> */}
                            <input type="datetime-local" id="appointment-datetime"
                             className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                            name="appointment-datetime"
                            placeholder='select date and time'
                                onChange={(newValue) => {
                                    dateHandler(newValue)
                                }}
                            />
                        {/* </LocalizationProvider>  */}

                    </div>

                    : ""}
            </div>
        </>
    );
};

export default AddItem;
