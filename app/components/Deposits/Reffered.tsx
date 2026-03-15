import { useState, useEffect, useRef } from "react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { DepositStatus, MedexOrderStatus } from "../../models/MedexOrder";
import referralService from "../../services/referrals.service";
import { AnyListenerPredicate } from "@reduxjs/toolkit";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import InfiniteScroll from "react-infinite-scroll-component";
import Loader from "../Billing/Loader";
import { debounceTime, filter, retry, Subject } from "rxjs";
import { NextRouter, useRouter } from "next/router";
import depositservice from "../../services/deposit.service";
import { RootState } from "../../redux/store";
import configService from "../../config";
import ReferralDoctorPopUp from "../Pharmacy/Create/ReferralDoctor";


function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}

function Reffered({ ApiData, setApiSchemaData, disabled }: any) {
  const [filteredData, setFilteredData] = useState([]);
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState<any>([]);
  const router: NextRouter = useRouter();
  const [subFilterData, setSubFilterData] = useState<any>([]);
  const [limit, setLimit] = useState(8);
  const [lastId, setLastId] = useState({ lastIndex: 0 });
  const [tempId, setTempId] = useState({ tempIndex: 0 });
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState<number>(0);
  const [searchKey, setSearchKey] = useState("");
  let divRef: any = useRef(null);
  let listRef: any = useRef(null);

  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>();
  const [openRefDocPop, setOpenRefDocPop] = useState<boolean>(false);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [changeReferralDoctor, setChangeReferralDoctor] = useState<boolean>(false);
  const [addReferralDoctor, setAddReferralDoctor] = useState<boolean>(false);
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const [referralCopyInfo, setReferralCopyInfo] = useState<any>(ApiData?.referralInfo);
  const [showSubmitBtn, setShowSubmitBtn] = useState<boolean>(false);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
      referalServices();
    }
  }, [userPreferences, ApiData, ApiData?.referralInfo.referralTypeId]);


  const referalServices = async () => {
    if (ApiData?.referralInfo.referralTypeId) {
      let referrals: any = {
        referralId: null,
        referralName: null
      };
      let referralData: any = [];
      if (ApiData?.referralInfo?.referralType?.toLowerCase() === "internal doctor"||
      ApiData?.referralInfo?.referralType?.toLowerCase() === "internal") {
        const getRefferalsData: any = await referralService.listReferrals();
        let objData = getRefferalsData?.data?.referrals?.filter((types: any) => types?.referralType === ApiData?.referralInfo?.referralType);
        if (decodedTokenInfo.facility.facilityType === "franchise") {
          objData = objData.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
          objData = objData.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
        }
        objData?.map((objRef: any) => {
          referrals.referralId = objRef?.referralId;
          referrals.referralName = objRef?.referralName;
          referralData.push({ ...referrals });
        })
        setData(referralData);
        setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
      }
      else if (ApiData?.referralInfo?.referralType?.toLowerCase() === "internal doctor"||
      ApiData?.referralInfo?.referralType?.toLowerCase() === "internal") {
        const getRefferalsData: any = await referralService.listDoctors(ApiData?.facilityInfo?.facilityId);
        let objData: any = getRefferalsData?.data?.data
        if (decodedTokenInfo.facility.facilityType === "franchise") {
          objData = objData.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
          objData = objData.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
        }
        objData?.map((objRef: any) => {
          referrals.referralId = objRef?.resourceId;
          referrals.referralName = objRef?.user_metadata?.fullName;
          referralData.push({ ...referrals });
        })
        setData(referralData);
        setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
      }
      else if (ApiData?.referralInfo?.referralType?.toLowerCase() === "facility") {
        const getRefferalsData: any = await referralService.listFacilities();
        getRefferalsData?.data?.facilities?.map((objRef: any) => {
          referrals.referralId = objRef?.facilityId;
          referrals.referralName = objRef?.facilityName;
          referralData.push({ ...referrals });
        })
        setData(referralData);
        setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
      }
      setSubFilterData([]);
      setSearchKey(() => ApiData?.referralInfo?.referralName ? ApiData?.referralInfo?.referralName : "");
      setCursor(0);
    }
  }
  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REFERENCE_TYPES)
      let oneHubPerefernce = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      let adminPrefernce = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ADMIN_USER_RIGHTS);
      let checkReferralDoctor = oneHubPerefernce?.preferenceInfo?.billing?.billingPage?.config?.isReferralDoctorChangeEnable;
      let checkAdminReferralDoctor = adminPrefernce?.preferenceInfo?.referrals?.actions?.isReferralAddButtonEnable;
      setChangeReferralDoctor(checkReferralDoctor && (ApiData?.depositStatus === DepositStatus.DEPOSITED  || ApiData?.depositStatus === DepositStatus.PARTIALLY_CONVERTED || ApiData?.depositStatus === DepositStatus.CONVERTED));
      setAddReferralDoctor(checkAdminReferralDoctor);
      setReferralCopyInfo(ApiData?.referralInfo);
      setOneHubUserPreferences(preferneces?.preferenceInfo.referenceTypes)
    }
  };

  const onSearchItemKeyDownFunction = (event: any) => {
    const listItems = listRef?.current?.querySelectorAll(`tr`);
    const list = [...listItems || []];
    const currentItem = list?.find((row: any) => {
      return row.id == cursor
    });
    const previousItem = list?.find((row: any) => {
      return row.id == cursor - 1;
    });
    if (!currentItem || !divRef.current) {
      return;
    }
    if (event.keyCode === 38 && cursor > 0) {
      divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
      setCursor(cursor - 1)
    } else if (event.keyCode === 40 && cursor < subFilterData?.length - 1) {
      divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
      setCursor(cursor + 1)
    }

    if (event.keyCode === 13) {
      doctorResulthandler(subFilterData[cursor]);
      setSubFilterData([]);
      // alert('12');
    }
  }
  const searchingDoctorFromSearchBar = (e: any) => {
    if (e.target.value) {
      callingRateCardsAndSkuList(e, e.target.value)
      setShowSubmitBtn(true);
    }
    setSearchKey(() => e.target.value)
    if (e.target.value?.length === 0) {
      const updatedReferralInfo = {
        ...ApiData.referralInfo,
        referralTypeId: ApiData?.referralInfo?.referralTypeId,
        referralType: ApiData?.referralInfo?.referralType,
        referralDisplayId: null,
        referralName: null
      };

      const updatedApiData = {
        ...ApiData,
        referralInfo: updatedReferralInfo
      };
      setApiSchemaData({ ...updatedApiData });
      setShowSubmitBtn(false);
    }
  }
  const searchTextSubject = new Subject<string>();
  searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
    if (text.length > 0) {
      searchItems(text);
    }
  });
  const searchItems = async (e: any) => {
    setSubFilterData([]);
    setCursor(0);
    let result = data?.filter((objItems: any) => objItems?.referralName?.toLowerCase()?.includes(e?.toLowerCase()) || objItems?.referralName?.toLowerCase()?.includes(e?.toLowerCase()))
    // setFilterData(() => result);
    setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
    // console.log(result, data, "resultresultresult");
    // alert('1');
  };

  const callingRateCardsAndSkuList = async (e: any, referName: any) => {

    setLoading(true);
    setSubFilterData([]);
    // setData([]);
    setCursor(0)
    e.preventDefault();
    referName?.length >= 2 ?
      await searchTextSubject.next(referName) : null;
    setLoading(false);
  };

  const fetchMore = () => {
    setLastId({ ...lastId, lastIndex: tempId?.tempIndex + (limit ? limit : 20) });

    setTimeout(() => {
      setSubFilterData(
        subFilterData.concat(
          data?.slice(tempId?.tempIndex, tempId?.tempIndex + (limit ? limit : 20))
        )
      );
    }, 300);

    setTempId({ ...tempId, tempIndex: tempId?.tempIndex + (limit ? limit : 20) });
  };


  const getRefferdBy = async (e: any) => {
    ApiData.referralInfo.referralName = ""
    setLoading(() => true);
    setSearchedValue("");
    if (e.target.value === "Self") {
      ApiData.referralInfo.referralName = "Self"
      if (changeReferralDoctor) {
        setReferralCopyInfo((prevVal: any) => ({
          ...prevVal,
          referralId: "",
          referralName: "Self",
          referralType: "Self",
          referralTypeId: "Self"
        }));
      }
    }
    const updatedReferralInfo = {
      ...ApiData.referralInfo,
      referralTypeId: e.target.value,
      referralType: e.target.options[e.target.options.selectedIndex].text
    };

    const updatedApiData = {
      ...ApiData,
      referralInfo: updatedReferralInfo
    };
    setSearchKey(() => "");
    setApiSchemaData(updatedApiData);
    let referrals: any = {
      referralId: null,
      referralName: null
    };
    let referralData: any = [];
    if (e.target.value?.toLowerCase() === "referral doctor"||e.target.value?.toLowerCase() === "doctor") {
      const getRefferalsData: any = await referralService.listReferrals();
      let objData = getRefferalsData?.data?.referrals?.filter((types: any) => types?.referralType === e.target.value);
      if (decodedTokenInfo.facility.facilityType === "franchise") {
        objData = objData.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
        objData = objData.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
      }
      objData?.map((objRef: any) => {
        referrals.referralId = objRef?.referralId;
        referrals.referralName = objRef?.referralName;
        referralData.push({ ...referrals });
      })
      setData(referralData);
      setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
    }
    else if (e.target.value?.toLowerCase() === "internal"||e.target.value?.toLowerCase() === "internal doctor") {
      const getRefferalsData: any = await referralService.listDoctors(ApiData?.facilityInfo?.facilityId);
      let objData: any = getRefferalsData?.data?.data;
      if (decodedTokenInfo.facility.facilityType === "franchise") {
        objData = objData.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
        objData = objData.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
      }
      objData?.map((objRef: any) => {
        referrals.referralId = objRef?.resourceId;
        referrals.referralName = objRef?.user_metadata?.fullName;
        referralData.push({ ...referrals });
      })
      setData(referralData);
      setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
    }
    else if (e.target.value?.toLowerCase() === "facility") {
      const getRefferalsData: any = await referralService.listFacilities();
      getRefferalsData?.data?.facilities?.map((objRef: any) => {
        referrals.referralId = objRef?.facilityId;
        referrals.referralName = objRef?.facilityName;
        referralData.push({ ...referrals });
      })
      setData(referralData);
      setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
    }
    if (changeReferralDoctor) {
      if (referralCopyInfo.referralType === e.target.value) {
        setShowSubmitBtn(false);
      } else {
        setShowSubmitBtn(true);
      }
    }
    setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });
    setLoading(() => false);
  };

  // const doctroSearchHandler = (e: any) => {
  //   setSearchedValue(e.target.value);
  //   if (e.target.value.length < 3) {
  //     setFilteredData([]);
  //     return;
  //   }
  //   const result: any = data?.filter((res: any) =>
  //     res?.referralName.toLowerCase().includes(searchedValue?.toLowerCase())
  //   );
  //   setFilteredData(result);
  // };

  const doctorResulthandler = (context: any) => {
    // console.log(data?.filter((objRef: any) => objRef?.referralId === context?.referralId), "getRefferdBygetRefferdBy");
    setSubFilterData([]);
    setSearchedValue(context?.referralName);
    ApiData.referralInfo.referralId = context?.referralId;
    ApiData.referralInfo.referralName = context?.referralName;
    ApiData.referralInfo.clientId = context?.clientId;
    ApiData.referralInfo.contactInfo.email = context?.contactInfo?.email;
    ApiData.referralInfo.contactInfo.phoneNumber = Number(context?.contactInfo?.phoneNumber);
    ApiData.referralInfo.contactInfo.address = context?.contactInfo?.address;
    ApiData.referralInfo.referralDisplayId = data?.filter((objRef: any) => objRef?.referralId === context?.referralId)?.length > 0 ? data?.filter((objRef: any) => objRef?.referralId === context?.referralId)?.[0]?.referralDisplayId : null;
    setSearchKey(() => context?.referralName);
    if (changeReferralDoctor) {
      setReferralCopyInfo({ ...ApiData?.referralInfo });
    }
    setCursor(0);
  };

  const othersResulthandler = (context: any) => {
    const inputValue = context?.target?.value;
    if (!inputValue) {
      setSearchedValue(ApiData.referralInfo.referralName);
    } else {
      setSearchedValue(inputValue);
    }
    ApiData.referralInfo.referralName = inputValue;
    if (changeReferralDoctor) {
      setReferralCopyInfo((prevVal: any) => ({
        ...prevVal,
        referralName: inputValue,
        referralId: "",
        referralType: "Others",
        referralTypeId: "Others"
      }))
    }
  };

  async function updateReferralInfo() {
    let result: any = null;
    if ((referralCopyInfo?.referralType !== "Self" && referralCopyInfo?.referralType !== "Others") && (referralCopyInfo?.referralName && referralCopyInfo?.referralName.length > 0)) {
      result = await depositservice.updateReferralInfo(ApiData.depositId, referralCopyInfo);
    } else if (referralCopyInfo?.referralType === "Others" && (referralCopyInfo?.referralName && referralCopyInfo?.referralName.length > 0)) {
      result = await depositservice.updateReferralInfo(ApiData.depositId, referralCopyInfo);
    } else if (referralCopyInfo?.referralType === "Self") {
      result = await depositservice.updateReferralInfo(ApiData.depositId, referralCopyInfo);
    }
    if (result) {
      router.reload();
    }
  };

  function handleAdminRoute() {
    window.open(`${configService.getIamUrl()}/referrals`);
  }

  return (
    <div className="grid grid-cols-4 py-3 px-4 border-b">
      <p className="col-span-1 text-lg">Referral Details:</p>
      <div className="col-span-3 sm:grid sm:grid-cols-8 sm:gap-4 sm:items-start">
        <label
          htmlFor="country"
          className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 sm:col-span-1"
        >
          Referred By
        </label>
        <div className="sm:col-span-2 items-center">
          <div className="sm:col-span-1 sm:pr-5">
            <select
              onChange={(e) => {
                getRefferdBy(e);
              }}
              disabled={
                ((ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                  ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                  ApiData?.depositStatus === DepositStatus?.CLOSED ||
                  ApiData?.depositStatus ===
                  DepositStatus?.CANCELLATION_IN_PROGRESS ||
                  ApiData?.depositStatus === DepositStatus?.DEPOSITED) && !changeReferralDoctor)
              }
              id="payment"
              name="payment"

              value={ApiData?.referralInfo.referralTypeId}

              autoComplete="payment-status"
              className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option value="">Select Referral</option>
              <option value={"Self"}>Self</option>
              <option value={"Others"}>Others</option>
              {oneHubUserPreferences?.map((types: any) => (
                <option value={types}>{types}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? <Loader loading={loading} /> : null}
        {(ApiData?.referralInfo?.referralTypeId?.length > 0 && ApiData?.referralInfo?.referralTypeId !== "Self" && ApiData?.referralInfo?.referralTypeId !== "Others") ? (
          <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
            {/* <form onSubmit={(e) => callingRateCardsAndSkuList(e, searchKey)}> */}
            <input
              type="text" placeholder="Search by doctor/facility..."
              className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
              onChange={(e: any) => searchingDoctorFromSearchBar(e)}
              onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
              value={searchKey}
              autoComplete="off"
              id="searchBox"
              disabled={
                ((ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                  ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                  ApiData?.depositStatus === DepositStatus?.CLOSED ||
                  ApiData?.depositStatus ===
                  DepositStatus?.CANCELLATION_IN_PROGRESS ||
                  ApiData?.depositStatus === DepositStatus?.DEPOSITED) && !changeReferralDoctor)
              }
            // onBlur={()=>hideItemDropDown()}
            />
            {/* </form> */}
            {subFilterData?.length && searchKey?.length > 0 ?
              <div id="divScroller" ref={divRef} style={{ height: 150, wordWrap: 'break-word' }} className="absolute break-words z-10 mt-40 inset-30 m-auto overflow-y-scroll w-96" >
                <InfiniteScroll
                  dataLength={subFilterData?.length}
                  next={fetchMore}
                  hasMore={true}
                  endMessage={subFilterData?.length <= 8 ? <p style={{ textAlign: "center" }}>
                    <b>Yay! You have seen it all</b>
                  </p> : null}
                  loader={
                    <h4 className="text-black bg-slate-50">
                      {subFilterData?.length <= 8 ? <p style={{ textAlign: "center" }}>
                        <b>Yay! You have seen it all</b>
                      </p> : <p className="color: #9b2c2c;">Loading... more</p>}
                    </h4>
                  }
                  scrollableTarget="divScroller"
                >
                  <table className="table  is-striped is-bordered is-full rounded-md  w-96 mt-2 " >
                    <thead>
                    </thead>
                    <tbody ref={listRef} className="border-gray-300 bg-slate-50 rounded-md shadow-2xl">
                      {subFilterData?.map((user: any, index: any) => (
                        <tr id={index} key={index} onClick={() => doctorResulthandler(user)}
                          className={cursor === index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
                        >
                          <td className="pb-2 ml-4 pl-4 " >
                            <div >
                              <p >
                                {user?.referralName}
                              </p>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </InfiniteScroll>
              </div>
              : null}
          </div>
        ) : null}


        {/* {(ApiData?.referralInfo?.referralTypeId?.length>0 && ApiData?.referralInfo?.referralTypeId !== "Self"  && ApiData?.referralInfo?.referralTypeId !== "Others") ? (
          <div className="sm:col-span-2">
            <Combobox
              disabled={
                ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                ApiData?.depositStatus === DepositStatus?.CLOSED ||
                ApiData?.depositStatus ===
                DepositStatus?.CANCELLATION_IN_PROGRESS ||
                ApiData?.depositStatus === DepositStatus?.DEPOSITED
              }
              as="div"
              value={ApiData?.referralInfo?.referralName}
              onChange={(context: any) => doctorResulthandler(context)}
            >
            <div className="relative">
                <Combobox.Input
                  className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                  onChange={(e: any) => doctroSearchHandler(e)}
                  autoComplete="off"
                />
                <Combobox.Button className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none" onClick={(e: any) => { setFilteredData(data) }}>
                  <SelectorIcon
                    className="h-5 w-5 text-gray-400"
                    aria-hidden="true"
                  />
                </Combobox.Button>
                {filteredData && (
                  <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                    {filteredData.map((context: any, idx: any) => (
                      <Combobox.Option
                        key={idx}
                        value={context}
                        // onClick={(e: any) => doctorResulthandler(context)}
                        className={({ active }) =>
                          classNames(
                            "relative cursor-default select-none py-2 pl-3 pr-9",
                            active
                              ? "bg-indigo-600 text-white"
                              : "text-gray-900"
                          )
                        }
                      >
                        {({ active, selected }) => (
                          <>
                            <li>
                              <span
                                className={classNames(
                                  "block truncate",
                                  selected && "font-semibold"
                                )}
                              // onClick={(e) => doctorResulthandler(context)}
                              //
                              >
                                {context?.referralName}
                              </span>
                            </li>
                            {selected && (
                              <span
                                className={classNames(
                                  "absolute inset-y-0 right-0 flex items-center pr-4",
                                  active ? "text-white" : "text-indigo-600"
                                )}
                              // onClick={(e) => doctorResulthandler(context)}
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
        ) : null} */}
        {ApiData?.referralInfo?.referralTypeId?.length > 0 && ApiData?.referralInfo?.referralTypeId === "Others" && (
          <div className="sm:col-span-2">
            <div className="relative">
              <input
                disabled={
                  ((ApiData?.depositStatus === DepositStatus?.CONVERTED ||
                    ApiData?.depositStatus === DepositStatus?.CANCELLED ||
                    ApiData?.depositStatus === DepositStatus?.CLOSED ||
                    ApiData?.depositStatus ===
                    DepositStatus?.CANCELLATION_IN_PROGRESS ||
                    ApiData?.depositStatus === DepositStatus?.DEPOSITED) && !changeReferralDoctor)
                }
                className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e) => othersResulthandler(e)}
                autoComplete="off"
                value={searchedValue ? searchedValue : ApiData.referralInfo.referralName}
              />
            </div>
          </div>
        )}
        {(changeReferralDoctor && showSubmitBtn) && <button onClick={() => updateReferralInfo()} className="ml-2 bg-blue-500 px-4 py-2 text-sm text-white font-semibold rounded-md">Submit</button>}
        {addReferralDoctor && (ApiData?.depositStatus === DepositStatus.NEW || ApiData?.depositStatus === DepositStatus.DEPOSITED) && <button onClick={() => setOpenRefDocPop(true)} className="ml-2 bg-primary-300 px-4 py-2 text-white text-sm w-max font-semibold rounded-md">Add Referral</button>}
      </div>
      <ReferralDoctorPopUp open={openRefDocPop} setIsOpen={setOpenRefDocPop} />
    </div>


  );
}

export default Reffered;
