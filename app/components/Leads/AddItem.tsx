//@no-check

import { Combobox } from '@headlessui/react'
import { CheckIcon, SelectorIcon } from "@heroicons/react/outline";
import { useEffect, useRef, useState } from "react";
import { PREFERENCE_TYPES } from '../../constants';
import iamService from "../../services/iam.service";
import ratecardService from '../../services/ratecards.service';
import Fuse from "fuse.js";
import InfiniteScroll from "react-infinite-scroll-component";
import { MedexOrderType } from "../../models/MedexOrder";
import { debounceTime, filter, retry, Subject } from "rxjs";
import Loader from "../Billing/Loader";
import skuservice from "../../services/sku.service"

// import dayjs, { Dayjs } from 'dayjs';
// import TextField from '@mui/material/TextField';
// import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
// import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
// import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { dateHandlerfunction, dateNewr } from '../Billing/ReUsableFunctions';
import moment from 'moment';
import { it } from 'date-fns/locale';
import leadsService from '../../services/lead.service';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useAppSelector } from '../../redux/hooks';
export class SearchItemFrom {
    static SKU = "sku";
    static RATE_CARD = "ratecard";
}


function classNames(...classes: (string | boolean)[]) {
    return classes.filter(Boolean).join(" ");
}



const AddItem = ({ patientDetails, searchItemFrom,
    setPreferedTime,
    onItemSelected }: any) => {
    // const [value, setValue] = useState<Dayjs | null>(dayjs(new Date()));
    const [availableFacilities, setAvailableFacilities] = useState([])
    const [filterFacilities, setFilterFacilities] = useState([])
    const [facility, setFacility] = useState("")
    const [skuData, setSkuData] = useState<any>([])
    const [lastId, setLastId] = useState({ lastIndex: 0 });
    const [tempId, setTempId] = useState({ tempIndex: 0 });
    const [limit, setLimit] = useState(8);
    const [filterData, setFilterData] = useState<any>([])
    const [getRateCardIds, setRateCardIds] = useState([]);
    const [allRateCardForFilter, setAllRateCardForFilter] = useState([]);
    const [allSkuFromRateCards, setAllSkuFromRateCards] = useState([]);
    const [viewAllItems, setViewAllItems] = useState<any[]>([]);
    const [searchKey, setSearchKey] = useState("");
    const [loading, setLoading] = useState(false);
    // const [ onItemSelected, setOnItemSelected] = useState("")
    const [cursor, setCursor] = useState<number>(0);
    let divRef: any = useRef(null);
    let listRef: any = useRef(null);

    const facilitiesList = async () => {
        const list = await iamService.getFacilities()
        setAvailableFacilities(list?.data?.facilities)
        setFilterFacilities(list?.data?.facilities)

    }

    const onSearchItemKeyDownFunction = (event: any) => {
        const listItems = listRef?.current?.querySelectorAll(`tr`);
        const list= [...listItems || []];
        const currentItem = list?.find((row:any) => {
          // console.log('hereee row',row,row.id)
          return row.id == cursor
        });
        const previousItem = list?.find((row:any) => {
          // console.log('hereee row',row,row.id)
          return row.id == cursor - 1;
        });
        if(!currentItem || !divRef.current) {
          return;
        }
        if (event.keyCode === 38 && cursor > 0) {
          // console.log('scroll reduce',cursor+1,currentItem?.offsetHeight,currentItem.offsetTop)
          divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
          setCursor(cursor - 1)
        } else if (event.keyCode === 40 && cursor < skuData.length - 1) {
          // console.log('scroll increment',cursor + 1,currentItem?.offsetHeight,currentItem.offsetTop)
          divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
          setCursor(cursor + 1)
        }
    
        if(event.keyCode === 13){
          addItemToItemList(skuData[cursor])
        }
      }

    // useEffect(() => {
    //     setFilterData([]);
    //   }, [searchKey]);
    //   console.log(filterData, "sub filter data");

    const searchItems = async (e: any) => {
        setFilterData([]);
        if (searchKey.length) {

            // const tempItems = filterData.map((item: any) => {
            //   if (item?.skus == sku) {
            //     return item;
            //   }
            // });
            //     const usingFuse = new Fuse(filterData, {
            //       keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
            //       includeScore: false,
            //     });
            //     const result: any = usingFuse.search(e).map((search) => search.item);

            //     setFilterData(result);
            //     return;
            //   }



            const usingFuse = new Fuse(filterData, {
                keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
                includeScore: false,
            });
            const result: any = await usingFuse
                .search(e)
                .map((search) => search.item);

            setFilterData([...filterData, ...result?.slice(0, limit ? limit : 20)]);
            console.log(result, "result from fuse");
        } else {
            setFilterData(filterData);
        }

    };
    // const searchItems = async (e: any) => {
    //     const usingFuse = new Fuse(filterData, {
    //         keys: ["sku.skuCode", "sku.skuId", "sku.skuName"],
    //         includeScore: false,
    //     });
    //     console.log("usingFuse", usingFuse)
    //     const result: any = usingFuse.search(e).map((search) => search.item);
    //     console.log("result", result)
    //     setFilterData([...filterData, ...result?.slice(0, limit ? limit : 20)]);
    //     return;
    // };





    const faciitySearch = (e: any) => {
        const usingFuse = new Fuse(filterFacilities, {
            keys: ["facilityName"],
            includeScore: false,
        });
        const result: any = usingFuse.search(e).map((search) => search.item);
        console.log(result, `setAvailableFacilities`)
        setAvailableFacilities(result);

    }
    let getScopes: any = [];

    getScopes = useAppSelector(
        (state: any) => state?.preferences
    );

    const facilityHandler = async (data: any) => {
        if (!patientDetails?.leadId) {
            // setTableItemData([])

        }
        setFacility(data)
        patientDetails.facilityInfo.facilityId = data?.facilityId,
            patientDetails.facilityInfo.facilityName = data?.facilityName

        //             if (getScopes?.length > 0) {
        //   const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
        //   console.log(scopesFromPreference, " buttonss");
        //             }

        // const rateCards: any = await iamService.getPreferenceByPreferenceType(`${PREFERENCE_TYPES.RATE_CARDS}/sourceId/${data?.facilityId}`);
        const rateCards = getScopes?.filter((prefer: any) => prefer?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS && prefer?.sourceId === data?.facilityId);
        console.log(rateCards, "rateCards from preff")

        const collectRateCardId: any = [];

        rateCards?.preferenceInfo?.rateCards?.map((rateCardIds: any) => {
            collectRateCardId.push(rateCardIds.rateCardId);
        });
        console.log("collectRateCardId", collectRateCardId);
        console.log('rateCards', rateCards)
        const skuFromRateCards = await ratecardService.allRateCardSkus(
            collectRateCardId
        );
        const newSkuSchema: any = [];
        console.log("skuFromRateCards", skuFromRateCards?.data?.rateCards);

        skuFromRateCards?.data?.rateCards?.map((item: any) => {
            console.log("items", item)
            // setFilterData(item.skus)
            item?.skus?.map((sku: any, index: any) => {
                const skuSchema = {
                    rateCardId: item?.rateCardId,
                    rateCardName: item?.rateCardName,
                    sku: sku,
                };
                // console.log("item rate card id",item?.rateCardId)
                // console.log("item rate card name", item?.rateCardName)
                newSkuSchema.push(skuSchema);
                // console.log("skuData",newSkuSchema)
                // setFilterData(newSkuSchema);
            });
        });
        console.log("filterdata", filterData)
        const sortDataByAscendingOrder = newSkuSchema.sort(function (
            a: any,
            b: any
        ) {
            return a.sku.skuName.localeCompare(b.sku.skuName); //using String.prototype.localCompare()
        });
        console.log("sortDataByAscendingOrder", sortDataByAscendingOrder)
        console.log("setSKuData", sortDataByAscendingOrder)

        setFilterData(sortDataByAscendingOrder)
        setSkuData(sortDataByAscendingOrder);

    }
    const dateHandler = (time: any) => {
        // setValue(time)
        setPreferedTime(moment(time?.$d).unix())
        patientDetails.preferedTime = moment(time?.$d).unix()
    }
    useEffect(() => {
        facilitiesList()
    }, [])

    useEffect(() => {

        gettingRateCardList();

    }, [getScopes?.length]);

    const allSkusFromRateCards = async (getRateCardIds: any) => {
        const collectRateCardId: any = [];
        console.log("allSKUSFromRateCards", getRateCardIds)
        getRateCardIds?.map((rateCardIds: any) => {
            collectRateCardId.push(rateCardIds.rateCardId);
        });
        const skuFromRateCards = await ratecardService.allRateCardSkus(
            collectRateCardId
        );
        setAllSkuFromRateCards(skuFromRateCards?.data?.rateCards);
        console.log(skuFromRateCards, "first call for rate card items");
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

        console.log(sortDataByAscendingOrder, "sorting items from a to z");
        setFilterData(sortDataByAscendingOrder);
        // setItemsFromRateCard(sortDataByAscendingOrder);
        setViewAllItems(sortDataByAscendingOrder);
    };

    const gettingRateCardList = async () => {

        if (getScopes?.length > 0) {
            const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);
            // console.log(scopesFromPreference, " buttonss");
            setRateCardIds(scopesFromPreference?.[0]?.preferenceInfo?.rateCards);
            setAllRateCardForFilter(scopesFromPreference?.[0]?.preferenceInfo?.rateCards)
            allSkusFromRateCards(scopesFromPreference?.[0]?.preferenceInfo?.rateCards)

        }

        // const rateCards: any = await iamService.getPreferenceByPreferenceType(
        //     PREFERENCE_TYPES.RATE_CARDS
        // );
        // setRateCardIds(rateCards?.preferenceInfo?.rateCards);
        // setAllRateCardForFilter(rateCards?.preferenceInfo?.rateCards);
        // allSkusFromRateCards(rateCards?.preferenceInfo?.rateCards);
        //console.log(rateCardId?.data?.facility?.[0]?.rateCardInfo, "rate card id");
    };


    const fetchMore = () => {
        setLastId({ ...lastId, lastIndex: tempId?.tempIndex + (limit ? limit : 20) });

        setTimeout(() => {
            setSkuData(
                filterData?.slice(tempId?.tempIndex, tempId?.tempIndex + (limit ? limit : 20))
            )
        }, 300);

        setTempId({ ...tempId, tempIndex: tempId?.tempIndex + (limit ? limit : 20) });

        console.log(lastId, tempId?.tempIndex, "arrow");
    };



    const addItemToItemList = async (items: any) => {
        console.log("infinitescroll", items)
        onItemSelected(items);
    }

    // }

    const skuList = async (e: any) => {
        setFilterData([]);
        setCursor(0);
        const list = await skuservice.skuDataByTextOrCode(e);
        console.log(list?.data?.skus, "data from text in console");
        //   setFilterData(list?.data?.skus);
        setSkuData([...filterData, ...list?.data?.skus?.slice(0, (limit ? limit : 20))]);
        console.log("filterdataaaaaaaaaaaaaaaaaaa", skuData)
        //   setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });


    };

    const searchTextSubject = new Subject<string>();
    searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
        if (text.length > 0) {
            if (searchItemFrom === SearchItemFrom.SKU) {
                skuList(text);
                console.log("getting called skus");
            } else {
                searchItems(text);
            }
        }
    });


    const callingRateCardsAndSkuList = async (e: any, skuName: any) => {
        console.log("getting called ", e, skuName);
        setLoading(true);
        // e.preventDefault();
        setFilterData([]);
        skuName?.length >= 3 ?
            await searchTextSubject.next(skuName) : null;
        setLoading(false);
    }


    const saerchingSkuFromSearchBar = (e: any) => {
        if (e.target.value) {
            callingRateCardsAndSkuList(e, searchKey)
        }
        console.log(e.target.value, e.target.value.length, "e.target.value")
        setSearchKey(e.target.value)
    }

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
                        <form onSubmit={(e) => callingRateCardsAndSkuList(e, searchKey)}>
                            <input
                                type="text" placeholder="Search by items..."
                                className="border pl-4 w-80 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                                onChange={(e: any) => saerchingSkuFromSearchBar(e)}
                                onKeyDown={(e:any)=> onSearchItemKeyDownFunction(e)}
                                value={searchKey}
                            />

                            {/* {loading ? <Loader loading={loading} /> : null} */}

                            {
                                skuData?.length ?
                                    <div id="divScroller" ref={divRef} style={{ height: 150 }} className="absolute z-50 inset-30 m-auto overflow-y-scroll w-80">
                                        <InfiniteScroll
                                            dataLength={skuData?.length}
                                            next={fetchMore}
                                            hasMore={true}
                                            endMessage={skuData?.length === filterData?.length ? <p style={{ textAlign: "center" }}>
                                                <b>Yay! You have seen it all</b>
                                            </p> : null}
                                            loader={
                                                <h4 className="text-black bg-slate-50">
                                                    {skuData?.length >= filterData?.length ? <p style={{ textAlign: "center" }}>
                                                        <b>Yay! You have seen it all</b>
                                                    </p> : <p className="color: #9b2c2c;">Loading... more</p>}
                                                </h4>
                                            }
                                            scrollableTarget="divScroller"
                                        >
                                            <table className="table  is-striped is-bordered is-full rounded-md  w-50 mt-2 ">
                                                <thead>
                                                </thead>
                                                <tbody className="border-gray-300 bg-slate-50 rounded-md shadow-2xl">
                                                    {skuData?.map((user: any, index: any) => (
                                                        <tr id={index} key={index} onClick={() => addItemToItemList(user)}
                                                            className="py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500"
                                                        >
                                                            <td className="pb-2 ml-4 tracking-wide pl-4 w-80">
                                                                <div>
                                                                    <p>
                                                                        {user?.sku?.skuName ? user?.sku?.skuName : user?.skuName}
                                                                    </p>
                                                                    <p>
                                                                        {user?.rateCardName ? user?.rateCardName : null}
                                                                    </p>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </InfiniteScroll>
                                    </div>
                                    : null
                            }
                        </form>
                    </div>
                    : ""}

                {facility ?
                    <div className='p2 mt-4 ml-48'>

                        <h3 className="col-span-1 text-lg leading-6 font-medium text-gray-900 items-center">
                            Preferred Time
                        </h3>
                        {/*                         
                        <input type="datetime-local" id="appointment-datetime"
                            className="rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm capitalize"
                            name="appointment-datetime"
                            placeholder='select date and time'
                            onChange={(newValue) => {
                                dateHandler(newValue)
                            }}
                        /> */}
                        <DatePicker className="block w-full border-0 p-0 text-gray-900 placeholder-gray-500 focus:ring-0 sm:text-sm"

                            onChange={(newValue) => {
                                dateHandler(newValue)
                            }}
                            selected={new Date()}
                            showTimeSelect
                            timeFormat="HH:mm"
                            timeIntervals={15}
                            timeCaption="time"
                            dateFormat="dd/MM/yyyy hh:mm aa"
                            maxDate={new Date()}
                        />

                    </div>

                    : ""}
            </div>
        </>
    );
};

export default AddItem;
