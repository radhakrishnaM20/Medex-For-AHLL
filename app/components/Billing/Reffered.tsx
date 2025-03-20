//@ts-nocheck
import React from "react";
import { useState } from "react";
import { useEffect, useRef } from "react";
import { optionHandler } from "./ReUsableFunctions";
import { Combobox } from "@headlessui/react";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { MedexOrderStatus, MedexOrderType } from "../../models/MedexOrder";
import referralService from "../../services/referrals.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import InfiniteScroll from "react-infinite-scroll-component";
import Loader from "./Loader";
import { debounceTime, filter, retry, Subject } from "rxjs";
import ordersService from "../../services/orders.service";
import { NextRouter, useRouter } from "next/router";
import { RootState } from "../../redux/store";
import configService from "../../config";
import ReferralDoctorPopUp from "../Pharmacy/Create/ReferralDoctor";

function classNames(...classes: any) {
  return classes.filter(Boolean).join(" ");
}
function Reffered({ ApiData, setApiSchemaData, disabled }: any) {
  const router: NextRouter = useRouter();
  const [searchedValue, setSearchedValue] = useState("");
  const [data, setData] = useState([]);
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const [othersValueInputBox, setOthersValueInputBox] = useState(false)
  const { decodedTokenInfo } = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  const [subFilterData, setSubFilterData] = useState<any>([]);
  const [openRefDocPop, setOpenRefDocPop] = useState<boolean>(false);
  const [changeReferralDoctor, setChangeReferralDoctor] = useState<boolean>(false);
  const [addReferralDoctor, setAddReferralDoctor] = useState<boolean>(false);
  const [referralCopyInfo, setReferralCopyInfo] = useState<any>(ApiData?.referralInfo);
  const [showSubmitBtn, setShowSubmitBtn] = useState<boolean>(false);
  const [limit, setLimit] = useState(8);
  const [lastId, setLastId] = useState({ lastIndex: 0 });
  const [tempId, setTempId] = useState({ tempIndex: 0 });
  const [loading, setLoading] = useState(false);
  const [cursor, setCursor] = useState<number>(0);
  const [searchKey, setSearchKey] = useState("");
  let divRef: any = useRef(null);
  let listRef: any = useRef(null);

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences, ApiData]);

  useEffect(async () => {
    if (ApiData?.referralInfo?.referralType) {

      let referrals = {
        referralId: null,
        referralName: null
      };
      let referralData: any = [];
      if (ApiData?.referralInfo?.referralType?.toLowerCase() === "doctor") {
        const getRefferalsData: any = await referralService.listReferrals();
        let objData: any[] = getRefferalsData?.data?.referrals?.filter((types: any) => types?.referralType === ApiData?.referralInfo?.referralType);
        if (decodedTokenInfo.facility.facilityType === "franchise") {
          objData = objData.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
          objData = objData.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
        }
        objData?.map((objRef: any) => {
          referrals.referralId = objRef?.referralId;
          referrals.referralName = objRef?.referralName;
          referralData.push({ ...referrals });
        })
        // console.log(getRefferalsData?.data?.referrals,"getRefferalsData?.data?.referrals")
        setData(referralData);
        setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
      }
      else if (ApiData?.referralInfo?.referralType?.toLowerCase() === "internal") {
        const getRefferalsData: any = await referralService.listDoctors();
        let referralList: any[] = getRefferalsData?.data?.data;
        let objData: any;
        if (decodedTokenInfo.facility.facilityType === "franchise") {
          referralList = referralList.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
          objData = referralList.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
        } else {
          objData = getRefferalsData?.data?.data;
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
      setSubFilterData(() => []);
      setSearchKey(() => ApiData?.referralInfo?.referralName ? ApiData?.referralInfo?.referralName : "");
      setCursor(0);
    }
    // alert('Hello');
  }, [ApiData?.referralInfo?.referralName])

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.REFERENCE_TYPES)
      let oneHubPerefernce = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS);
      let adminPrefernce = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ADMIN_USER_RIGHTS);
      let checkReferralDoctor = oneHubPerefernce?.preferenceInfo?.billing?.billingPage?.config?.isReferralDoctorChangeEnable;
      let checkAdminReferralDoctor = adminPrefernce?.preferenceInfo?.referrals?.actions?.isReferralAddButtonEnable;
      setChangeReferralDoctor(checkReferralDoctor && (ApiData?.status === MedexOrderStatus.CLOSED ||ApiData?.status === MedexOrderStatus.SELFCREDIT ));
      setAddReferralDoctor(checkAdminReferralDoctor);
      setReferralCopyInfo(ApiData?.referralInfo);
      setOneHubUserPreferences(preferneces?.preferenceInfo.referenceTypes)
    }
  };
  console.log("apidata1111111",ApiData?.referralInfo?.referralName, ApiData)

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
      setSubFilterData(() => []);
      // alert('12');
    }
  }
  const searchingDoctorFromSearchBar = (e: any) => {
    var regex = /^[a-zA-Z. ]*$/;
    let isValid = regex.test(e.target.value);
    if (isValid) {
      if (e.target.value) {
        callingRateCardsAndSkuList(e, e.target.value);
      }
      setSearchKey(() => e.target.value);
      setShowSubmitBtn(true);
    }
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
    // console.log(ApiData.referralInfo,e.target.value,ApiData?.referralInfo?.referralName, "ApiData.referralInfo");
  }

  const searchTextSubject = new Subject<string>();
  searchTextSubject.pipe(debounceTime(500)).subscribe((text: string) => {
    if (text.length > 0) {
      searchItems(text);
    }
  });
  const searchItems = async (e: any) => {
    setSubFilterData(() => []);
    setCursor(0);
    let result = data?.filter((objItems: any) => objItems?.referralName?.toLowerCase()?.includes(e?.toLowerCase()))
    // setFilterData(() => result);
    setSubFilterData(() => result?.slice(0, (limit ? limit : 20)));
    // console.log(result, data, "resultresultresult");
    // alert('1');
  };

  const callingRateCardsAndSkuList = async (e: any, referName: any) => {

    setLoading(true);
    setSubFilterData(() => []);
    // setData([]);
    setCursor(0)
    e.preventDefault();
    referName?.length >= 2 ?
      await searchTextSubject.next(referName) : null;
    setLoading(false);
  };


  const getRefferdBy = async (e: any) => {
    ApiData.referralInfo.referralName = ""
    setLoading(() => true);
    setSearchedValue("");
    if (e.target.value === "Self") {
      ApiData.referralInfo.referralName = "Self";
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
    let referrals = {
      referralId: null,
      referralName: null
    };
    let referralData: any = [];

    const updatedReferralInfo = {
      ...ApiData.referralInfo,
      referralTypeId: e.target.value,
      referralType: e.target.options[e.target.options.selectedIndex].text,
      referralDisplayId: data?.filter((objRef: any) => objRef?.referralId === e.target.options[e.target.options.selectedIndex]?.value)?.length > 0 ? data?.filter((objRef: any) => objRef?.referralId === e.target.options[e.target.options.selectedIndex]?.value)?.[0]?.referralDisplayId : null
    };

    const updatedApiData = {
      ...ApiData,
      referralInfo: updatedReferralInfo
    };
    setSearchKey(() => "");
    setApiSchemaData(updatedApiData);
    if (e.target.value?.toLowerCase() === "doctor") {
      const getRefferalsData: any = await referralService.listReferrals();
      let referralList =  getRefferalsData?.data?.referrals;
      let objData: any;
      if (decodedTokenInfo.facility.facilityType === "franchise") {
        referralList = referralList.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
        referralList = referralList.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
        objData = referralList?.filter((types: any) => types?.referralType === e.target.value);
      } else {
        objData = getRefferalsData?.data?.referrals?.filter((types: any) => types?.referralType === e.target.value);
      }
      objData?.map((objRef: any) => {
        referrals.referralId = objRef?.referralId;
        referrals.referralName = objRef?.referralName;
        referralData.push({ ...referrals });
      })
      setData(referralData);
      setSubFilterData(() => referralData?.sort((a: any, b: any) => a?.referralName.localeCompare(b?.referralName))?.slice(0, (limit ? limit : 20)));
    }
    else if (e.target.value?.toLowerCase() === "internal") {
      const getRefferalsData: any = await referralService.listDoctors();
      let referralList: any = getRefferalsData?.data?.data;
      let objData: any;
      if (decodedTokenInfo.facility.facilityType === "franchise") {
        referralList = referralList.filter((item: any) => item?.facilities && item?.facilities?.length > 0);
        objData = referralList.filter((item: any) => item?.facilities?.findIndex((child: any) => child.facilityId === decodedTokenInfo.facility.facilityId) !== -1);
      } else {
        objData = getRefferalsData?.data?.data;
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


  // console.log(data, subFilterData, ApiData, "getRefferdBy");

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

  const doctorResulthandler = (context: any) => {
    // console.log(data?.filter((objRef: any) => objRef?.referralId === context?.referralId), "getRefferdBygetRefferdBy");
    setSubFilterData(() => []);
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
      setReferralCopyInfo({...ApiData?.referralInfo});
    }
    setCursor(0);
  };


  const othersResulthandler = (context: any) => {
    const inputValue = context?.target?.value;
    var regex = /^[a-zA-Z. ]*$/;
    let isValid = regex.test(inputValue);
    if (isValid) {
      if (!inputValue) {
        setSearchedValue(ApiData?.referralInfo?.referralName);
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
    }
  };

  async function updateReferralInfo() {
    let result: any = null;
    if ((referralCopyInfo?.referralType !== "Self" && referralCopyInfo?.referralType !== "Others") && (referralCopyInfo?.referralName && referralCopyInfo?.referralName.length > 0)) {
      result = await ordersService.updateReferralInfo(ApiData.orderId, referralCopyInfo);
    } else if (referralCopyInfo?.referralType === "Others" &&(referralCopyInfo?.referralName && referralCopyInfo?.referralName.length > 0)) {
      result = await ordersService.updateReferralInfo(ApiData.orderId, referralCopyInfo);
    } else if (referralCopyInfo?.referralType === "Self") {
      result = await ordersService.updateReferralInfo(ApiData.orderId, referralCopyInfo);
    }
    if (result) {
      router.reload();
    }
  };

  function handleAdminRoute() {
    window.open(`${configService.getIamUrl()}/referrals`);
  }

  return (
    <div className="grid grid-cols-4 justify-center items-center py-4 px-2 border-b">
      <div className="col-span-1 text-lg">
        Referral Details:
      </div>
      <div className="col-span-3 ml-4 flex gap-4">
        <label
          htmlFor="country"
          className="block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2 sm:col-span-1"
        >
          Referred By
        </label>
        <div className="sm:col-span-2 items-center">
          <div className="sm:col-span-1">
            <select
              onChange={(e) => {
                getRefferdBy(e);
              }}
              value={ApiData?.referralInfo?.referralType}
              disabled={
                (((ApiData?.status === MedexOrderStatus.OPEN &&
                  ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                  ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.PENDING
                  ? false
                  : true || disabled) &&  !changeReferralDoctor)
              }
              id="payment"
              name="payment"
              autoComplete="payment-status"
              className="max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 w-full shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
            >
              <option value="">Select Referral</option>
              <option value={"Self"}>Self</option>
              <option value={"Others"}>Others</option>
              {oneHubUserPreferences?.map((types: any, idx: any) => (
                <option value={types} key={idx}>{types}</option>
              ))}
            </select>
          </div>
        </div>
        {loading ? <Loader loading={loading} /> : null}
        {(ApiData?.referralInfo?.referralType?.length > 0 && ApiData?.referralInfo?.referralType !== "Self" && ApiData?.referralInfo?.referralType !== "Others") ? (
          <div className=" w-max items-center flex justify-between">
            <input
              type="text" id="txtreferralName" placeholder="Search by doctor/facility..."
              className="border pl-4 w-96 rounded-md border-gray-300 bg-white py-2 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
              onChange={(e: any) => searchingDoctorFromSearchBar(e)}
              onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
              value={searchKey}
              autoComplete="off"
              id="searchBox"
              disabled={
                (((ApiData?.status === MedexOrderStatus.OPEN &&
                  ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                  ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.PENDING

                  ? false
                  : true || disabled) && !changeReferralDoctor)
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
        {ApiData?.referralInfo?.referralType?.length > 0 && ApiData?.referralInfo?.referralType === "Others" && (
          <div className="sm:col-span-2">
            <div className="relative">
              <input
                disabled={
                  (((ApiData?.status === MedexOrderStatus.OPEN &&
                    ApiData?.orderType !== MedexOrderType.CUSTOM) ||
                    ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.PENDING

                    ? false
                    : true || disabled) && !changeReferralDoctor)
                }
                className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
                onChange={(e) => othersResulthandler(e)}
                autoComplete="off"
                value={searchedValue ? searchedValue : ApiData?.referralInfo?.referralName}
              />
            </div>
          </div>
        )}
      { (changeReferralDoctor && showSubmitBtn) && <button onClick={() => updateReferralInfo()} className="bg-blue-500 px-4 py-2 text-white font-semibold rounded-md">Submit</button>}
      { addReferralDoctor && (ApiData?.status === MedexOrderStatus.NEW || ApiData?.status === MedexOrderStatus.CLOSED ||ApiData?.status === MedexOrderStatus.OPEN || ApiData?.status === MedexOrderStatus.PENDING || ApiData?.status === MedexOrderStatus.SELFCREDIT) && <button onClick={() => setOpenRefDocPop(true)} className="bg-primary-300 px-4 py-2 text-white text-sm w-max font-semibold rounded-md">Add Referral</button> }
      </div>
      <ReferralDoctorPopUp open={openRefDocPop} setIsOpen={setOpenRefDocPop} />
    </div>
  );
}

export default Reffered;

