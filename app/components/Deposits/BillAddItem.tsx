import { useEffect, useReducer, useState } from "react";
import { Button, Drawer, message, Select, Tooltip } from "antd";

import { InfiniteScrollWindow } from "../../common/DataTable/InfiniteScrollTableComponent";
import DebounceSelect from "../../common/DebounceSelect/DebounceSelect";
import { DepositStatus, LineItemStatus } from "../../models/MedexOrder";
import ratecardService from "../../services/ratecards.service";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

import "antd/dist/antd.css";
import Slider from "./slider";

type groupStateType = {
  groups: any[];
  subGroups: any[];
  selectedGroup: any;
  selectedSubGroup: any;
};
const GroupReducer = (state: groupStateType, action: any) => {
  switch (action.type) {
    case "groups":
      return { ...state, groups: action.value };
    case "sub-groups":
      return { ...state, subGroups: action.value };
    case "selected-group":
      return { ...state, selectedGroup: action.value };
    case "selected-sub-group":
      return { ...state, selectedSubGroup: action.value };
    default:
      return { ...state };
  }
};

const objparamsSchema: { parameterType: string, parameterValue: string } = {
  parameterType: "",
  parameterValue: ""
};

const initialGroupState: any = {
  groups: [],
  subGroups: [],
  selectedGroup: null,
  selectedSubGroup: null,
};

const BillAddItem = ({
  apiData,
  setApiSchemaData,
  tableItemData,
  setTableItemData,
}: any) => {
  // state variables
  const getScopes = useAppSelector((state: RootState) => state?.preferences);
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  // component variables
  const [rateCards, setRateCards] = useState<any[]>([]);
  const [groupState, groupDispatch] = useReducer(GroupReducer, initialGroupState);
  const [searchItemsList, setSearchItemsList] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState<number>(1000);
  const [showDrawer, setShowDrawer] = useState<boolean>(false);
  const [parameters, setParameters] = useState<any>([]);
  const [attachmentInfo, setAttachementInfo] = useState<any>([]);
  const [addParameters, setAddParameters] = useState(objparamsSchema);
  const [show, setShow] = useState(false);

  // side-effects
  useEffect(() => {
    if (getScopes) {
      getMasterData();
    }
  }, [getScopes]);

  async function getMasterData() {
    try {
      const rateCards: any = getScopes.find(
        (item: any) => item.preferenceType === PREFERENCE_TYPES.RATE_CARDS
      );
      const ratecardsList: any[] = rateCards?.preferenceInfo?.rateCards;
      setRateCards(ratecardsList);
      let ratecardIds: any = ratecardsList.map((item: any) => item.rateCardId);
      const groupsRes: any = await ratecardService.rateCardSkuGroup(
        ratecardIds.join(",")
      );
      const groupData: any[] = groupsRes?.data?.skuGroups[0]?.skuGroups;
      groupDispatch({ type: "groups", value: groupData });
    } catch (error: any) {
      console.error(error);
    }
  }

  async function handleGroupSelection(val: any) {
    try {
      groupDispatch({ type: "selected-sub-group", value: null });
      groupDispatch({ type: "selected-group", value: val });
      if (val) {
        const groupSelected: any = groupState.groups.find(
          (item: any) => item.skuGroupId === val
        );
        let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
        const subGroupRes: any = await ratecardService.rateCardSkuSubGroup(
          ratecardIds.join(","),
          groupSelected.skuGroupId
        );
        const subGroupList: any[] =
          subGroupRes?.data?.skuSubGroups[0]?.skuSubGroups;
        groupDispatch({ type: "sub-groups", value: subGroupList });
      }
    } catch (error: any) {
      console.error(error);
    }
  }

  function customOptionRender(val: any) {
    if (val) {
      return (
        <Tooltip key={val.skuId} title={val?.sku?.skuName}>
          <div className="flex flex-col gap-1">
            <span className="text-md font-semibold">{val?.sku?.skuName}</span>
            <span className="text-md font-normal italic">{val?.rateCardName}</span>
          </div>
        </Tooltip>
      );
    }
    return <div key={"empty"}>No Items Found</div>;
  }


  // const [selectedItem, setSelectedItem] = useState();
  // const [skuFilterList, setSkuFilterList] = useState([]);
  // const [show, setShow] = useState(false);
  // const [alertMessageStatus, setAlertMessageStatus] = useState(false);
  // const [alertMessage, setAlertMessage] = useState("");
  // const loggedInUser: any = useAppSelector(
  //   (state: any) => state.loggedInUserInfo
  // );
  // const [lastId, setLastId] = useState({ lastIndex: 0 });
  // const [tempId, setTempId] = useState({ tempIndex: 0 });
  // const [subFilterData, setSubFilterData] = useState<any>([]);
  // const [limit, setLimit] = useState(20);
  // const [loading, setLoading] = useState(false);
  // const [searchKey, setSearchKey] = useState("");
  // const [parameters, setParameters] = useState<any>([]);
  // const [attachmentInfo, setAttachementInfo] = useState<any>([]);


  // const [cursor, setCursor] = useState<number>(0);
  // let divRef: any = useRef(null);
  // let listRef: any = useRef(null);

  // let isEditable = apiData?.status
  //   ? apiData?.status === MedexOrderStatus.CLOSED ||
  //   apiData?.status === MedexOrderStatus.PENDING ||
  //   apiData?.status === MedexOrderStatus.CANCELLED
  //   : false;

  // // const SkuList = async (e: any) => {
  // //   const list = await skuservice.skuDataByTextOrCode(e.target.value);
  // //   console.log(list, e.target.value, "data from text");
  // //   setSkuFilterList(list?.data?.skus);
  // // };

  // const depositId: any = router?.query?.depositId;

  // const [rateCardIdList, setRateCardIdList] = useState<any>([]);
  // let getScopes: any = [];

  // getScopes = useAppSelector(
  //   (state: any) => state?.preferences
  // );
  const exchangeToken = localStorage.getItem("exchangeToken");

  // useEffect(() => {
  //   if (getScopes?.length > 0) {
  //     setRateCardIdList((rateCardIdList: any) => ({ ...rateCardIdList, ...[] }));
  //     const scopesFromPreference = getScopes?.filter((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.RATE_CARDS);

  //     scopesFromPreference?.[0]?.preferenceInfo?.rateCards?.map((rateCardres: any) => {
  //       rateCardIdList.push(rateCardres?.rateCardId);
  //       setRateCardIdList(rateCardIdList);
  //     });
  //   }
  // }, [loggedInUser?.decodedTokenInfo?.facility?.facilityId, getScopes?.length]);

  // const onSearchItemKeyDownFunction = (event: any) => {
  //   const listItems = listRef?.current?.querySelectorAll(`tr`);
  //   const list = [...listItems || []];
  //   const currentItem = list?.find((row: any) => {
  //     return row.id == cursor
  //   });
  //   const previousItem = list?.find((row: any) => {
  //     return row.id == cursor - 1;
  //   });
  //   if (!currentItem || !divRef.current) {
  //     return;
  //   }
  //   if (event.keyCode === 38 && cursor > 0) {
  //     divRef.current.scrollTop = currentItem.offsetTop - previousItem?.offsetHeight;
  //     setCursor(cursor - 1)
  //   } else if (event.keyCode === 40 && cursor < subFilterData.length - 1) {
  //     divRef.current.scrollTop = currentItem.offsetTop + currentItem?.offsetHeight;;
  //     setCursor(cursor + 1)
  //   }

  //   if (event.keyCode === 13) {
  //     addFilteredItems(subFilterData[cursor])
  //   }
  // }

  // const preferenceList = async (e: any) => {
  //   // e.preventDefault();
  //   // skuFilterList=[];
  //   setSkuFilterList([]);
  //   setSubFilterData([])
  //   setLoading(true)
  //   setCursor(0);
  //   if (e.length > 0) {
  //     const rateCardListDataHandler: any =
  //       await ratecardService.rateCardSkuByText(rateCardIdList,
  //         // "", "", e
  //       );

  //     if (rateCardListDataHandler?.data?.skus) {
  //       //Filtering
  //       rateCardListDataHandler.data.skus = rateCardListDataHandler?.data?.skus?.filter((rateCardObj: any) => rateCardObj?.sku?.packageCategory !== 'corporate')

  //       setSkuFilterList(rateCardListDataHandler?.data?.skus);
  //       setSubFilterData(rateCardListDataHandler?.data?.skus.sort((a: any, b: any) => a?.sku?.skuName.localeCompare(b?.sku?.skuName))?.slice(0, (limit ? limit : 20)));
  //       // setSubFilterData(rateCardListDataHandler?.data?.skus?.slice(0, (limit ? limit : 20)));
  //       setTempId({ ...tempId, tempIndex: (limit ? limit : 20) });
  //       // setSubFilterData(rateCardListDataHandler?.data?.skus?.slice(0, limit ? limit : 20));
  //       // setSubFilterData([
  //       //   ...subFilterData,
  //       //   ...rateCardListDataHandler?.data?.skus?.slice(0, limit ? limit : 20),
  //       // ]);
  //     }

  //   }

  //   setLoading(false)

  //   // setSkuFilterList(rateCardListDataHandler?.data?.skus);
  // };

  const addFilteredItems = async (val: any) => {

    const parts = val?.value?.split('~') ?? [];
    const skuInfo: any = searchItemsList.find(
      (item: any) => item?.sku?.skuId === parts[0] && item?.rateCardId === parts[1]
    );
    const skuData: any = await iamService.getSkuDetailsFromSkuIdAndRateCardId(
      skuInfo?.rateCardId,
      skuInfo?.sku?.skuId
    );
    const items = skuData?.data?.ratecardSku;
    let compareId: any;
    let itemStatus: boolean = false;
    if (tableItemData.length >= 1) {
      message.error(`Only one service can be added to deposit.`, 5);
    } else {
      tableItemData
        ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;
          if (
            res?.itemId === items?.skuId &&
            res?.rateCardId === items?.rateCardId
          ) {
            itemStatus = true;
            const delconfirm = confirm(
              "Are you sure want to Add Another ...!"
            );
            if (delconfirm) {
              tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
            }
          } else if (res?.itemId === items.skuId) {
            itemStatus = true;
            const delconfirm = confirm(
              "Are you sure want to Add Another ...!"
            );
            if (delconfirm) {
              tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
            }
          }
        })
        : null;
      if (!itemStatus) {
        if (items?.sku?.parameters?.length > 0) {
          for (const obj of items?.sku?.parameters) {
            addParameters.parameterType = obj;
            addParameters.parameterValue = "";
            parameters.push({ ...addParameters });
          }
          setParameters([...parameters]);
        }

        if (items?.sku?.attachments?.length > 0) {
          items?.sku?.attachments?.map((params: any) => {
            let objAttachsSchema = {
              documentType: params,
              documentUrl: ""
            }
            attachmentInfo.push(objAttachsSchema);
            objAttachsSchema = {
              documentType: '',
              documentUrl: ""
            }
          });
          setAttachementInfo({ ...attachmentInfo });
        }
        const group: any = {
          groupId: items?.sku?.skuGroup?.skuGroupId
            ? items?.sku?.skuGroup?.skuGroupId
            : items?.itemInfo?.group?.groupId,
          groupName: items?.sku?.skuGroup?.skuGroupName
            ? items?.sku?.skuGroup?.skuGroupName
            : items?.itemInfo?.group?.groupName,
        };
        const discountInfo = {
          isDiscountApplicable: items?.discountInfo?.isDiscountApplicable,
          discountType: items?.discountInfo?.discountType,
          maxDiscountCap: items?.discountInfo?.maxDiscountCap,
        };

        const departmentInfo: any = {
          departmentId: items?.sku?.departmentInfo?.departmentId,
          departmentName: items?.sku?.departmentInfo?.departmentName
        }
        const subGroup = {
          subGroupId: items?.sku?.skuSubGroup?.skuSubGroupId
            ? items?.sku?.skuSubGroup?.skuSubGroupId
            : items?.itemInfo?.subGroup?.subGroupId,
          subGroupName: items?.sku?.skuSubGroup?.skuSubGroupName
            ? items?.sku?.skuSubGroup?.skuSubGroupName
            : items?.itemInfo?.subGroup?.subGroupName,
        };
        const targetFacilityInfo = {
          facilityId: loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          facilityName: loggedInUser?.decodedTokenInfo?.facility?.facilityName,
          facilityDisplayId: loggedInUser?.decodedTokenInfo?.facility?.facilityDisplayId,
          facilityCode: loggedInUser?.decodedTokenInfo?.facility?.facilityCode,
        };
        const careProviderInfo = {
          careProviderId: items?.doctorId,
          careProviderName: items?.doctorName,
          specialityInfo: {
            specialityId: items?.specialityInfo?.specialityId,
            specialityName: items?.specialityInfo?.specialityName
              ? items?.specialityInfo?.specialityName
              : items?.speciality,
          },
          visitType: items?.typeOfVisit,
        };
        let lineItem = {
          itemId: items?.sku?.skuId
            ? items?.sku?.skuId
            : items?.itemInfo?.itemId,
          itemDisplayId: items?.sku?.skuDisplayId
            ? items?.sku?.skuDisplayId
            : items?.itemInfo?.itemDisplayId,
          itemName: items?.sku?.skuName
            ? items?.sku?.skuName
            : items?.itemInfo?.itemName,
          itemCode: items?.sku?.skuCode
            ? items?.sku?.skuCode
            : items?.itemInfo?.itemCode,
          chargeHeadInfo: {
            chargeHeadId: items?.sku?.chargeHeadInfo?.chargeHeadId,
            chargeHeadName: items?.sku?.chargeHeadInfo?.chargeHeadName,
          },
          itemDescription: items?.sku?.skuDescription
            ? items?.sku?.skuDescription
            : items?.sku?.itemInfo?.itemDescription,
          itemType: items?.sku?.skuType
            ? items?.sku?.skuType
            : items?.itemInfo?.itemType,
          isFullAmountApplicable: items?.sku?.isFullAmountApplicable,
          inclusions: items?.sku?.inclusions ? items?.sku?.inclusions : [],
          unitPrice: items?.sku?.skuPrice ? Number(items?.sku?.skuPrice) : 0,
          quantity: items?.sku?.skuQuantity ? items?.sku?.skuQuantity : 1,
          price:
            items?.sku?.skuPrice *
            (items?.sku?.quantity ? items?.sku?.quantity : 1),
          netValue: items?.sku?.skuPrice > 0 ?
            ((items?.sku?.skuPrice) *
              (items?.sku?.skuQuantity ? items?.sku?.skuQuantity : 1)) : 0,
          group: group,
          subGroup: subGroup,
          departmentInfo: departmentInfo,
          discountInfo: discountInfo,
          taxGroupInfo: {
            taxGroupId: items?.sku?.taxGroup?.taxGroupId
              ? items?.sku?.taxGroup?.taxGroupId
              : items?.taxGroup?.taxGroupId,
            taxGroupName: items?.sku?.taxGroup?.taxGroupName
              ? items?.sku?.taxGroup?.taxGroupName
              : items?.taxGroup?.taxGroupName,
          },
          targetFacilityInfo: targetFacilityInfo,
          serviceType: items?.sku?.serviceType,
          remarks: "",
          isCancelled: false,
          taxGroup: {
            taxGroupId: items?.sku?.taxGroup?.taxGroupId,
            taxGroupName: items?.sku?.taxGroup?.taxGroupName,
          },
          parameters: parameters,
          attachments: attachmentInfo,
          careProviderInfo: careProviderInfo,
          packageCategory: items?.sku?.packageCategory,
          status: LineItemStatus?.CREATED,
          rateCardInfo: {
            rateCardId: items?.rateCardId,
            rateCardName: items?.rateCardName,
          },
        };
        // debugger;
        setApiSchemaData(apiData);
        tableItemData.push(lineItem);
      }
    }

    setTableItemData([...tableItemData]);
    // setTableItemData(()=>tableItemData);

    return tableItemData;
  };

  const showSlider = (e: any) => {
    console.log( apiData?.skus?.[0]?.rateCardInfo," apiData?.skus?.rateCardInfo");

    if (
      apiData?.skus?.[0]?.rateCardInfo?.rateCardId === undefined ||
      apiData?.skus?.[0]?.rateCardInfo?.rateCardId === null
    ) {
      alert("no data found....!");
    } else {
      setShow(true);
    }
  };

  // const fetchMore = () => {
  //   setLastId({
  //     ...lastId,
  //     lastIndex: tempId?.tempIndex + (limit ? limit : 20),
  //   });

  //   setTimeout(() => {
  //     setSubFilterData(
  //       subFilterData.concat(
  //         skuFilterList?.slice(
  //           tempId?.tempIndex,
  //           tempId?.tempIndex + (limit ? limit : 20)
  //         )
  //       )
  //     );
  //   }, 300);

  //   setTempId({
  //     ...tempId,
  //     tempIndex: tempId?.tempIndex + (limit ? limit : 20),
  //   });

  // };
  // const saerchingSkuFromSearchBar = (e: any) => {
  //   if (e.target.value?.length > 2) {
  //     preferenceList(e.target.value);

  //   }
  //   if (e.target.value.length < 1) {
  //     setSkuFilterList([])
  //     setSubFilterData([])
  //     setCursor(0);
  //   }
  //   // if(e.keyCode===13){
  //   //   preferenceList(searchKey);
  //   //   alert(e.keyCode);
  //   // }
  //   setSearchKey(e.target.value);
  // };

  const PaymentPrint = () => {
    window.open(`/print/depositCheckoutPrint?depositId=${apiData?.depositId}&authToken=${exchangeToken}`)
  }

  async function fetchItems(
    page: number,
    pageSize: number,
    sortOrder: "asc" | "desc"
  ): Promise<{ data: any[]; total: number }> {
    return new Promise((resolve) => {
      setTimeout(async () => {
        let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
        let payload: any = {
          ratecardIds: ratecardIds.join(","),
          skuGroupId: groupState.selectedGroup,
          skuSubGroupId: groupState.selectedSubGroup,
          limit: pageSize,
          skip: page,
          sort: sortOrder
        };
        let result: any = await ratecardService.rateCardSkuByText(payload);
        const { list, count } = result.data.skus;
        setTotalCount(count);
        console.log(pageSize);
        const renderedList = list.map((item: any, i: number) => {
          const index = (page - 1) * pageSize + i + 1;
          return {
            key: String(index),
            name: item.sku.skuName,
          };
        });
        resolve({ data: renderedList, total: count });
      }, 800);
    });
  }

  async function getItemsFromRateCards(val: any): Promise<any[]> {
    if (val.length >= 3) {
      let ratecardIds: any = rateCards.map((item: any) => item.rateCardId);
      let payload: any = {
        searchText: val,
        ratecardIds: ratecardIds.join(","),
        skuGroupId: groupState.selectedGroup,
        skuSubGroupId: groupState.selectedSubGroup,
      };
      let result: any = await ratecardService.rateCardSkuByText(payload);
      if (result?.data?.skus) {
        let skusList: any[] = [...result?.data?.skus];
        let skuList: any[] = skusList.map((item: any) => {
          return { ...item, value: `${item?.sku?.skuId ?? ''}~${item?.rateCardId ?? ''}`, label: item?.sku?.skuName };
        });
        setSearchItemsList((prev: any) => [...skuList]);
        return [...skuList];
      }
      else {
        setSearchItemsList([]);
        return [];
      }
    } else {
      setSearchItemsList([]);
      return [];
    }
  }

  return (
    // <div className="bg-white">
    //   <div className="px-4 flex">
    //     <h3 className="text-lg leading-6 w-80 pt-2 font-medium text-gray-900">
    //       Search and Add an Item
    //     </h3>
    //     <div className="relative col-span-3 w-full items-center flex justify-between sm:grid-cols-3">
    //       <input
    //         type="text"
    //         disabled={(apiData?.depositStatus === DepositStatus?.NEW || apiData?.depositStatus === ""|| apiData?.depositStatus === null) ? false : true}
    //         placeholder="Search by items..."
    //         className="border pl-4 w-96 rounded-md mt-1 mr-2 border-gray-300 bg-white py-2  pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
    //         // onKeyUp={(e: any) => saerchingSkuFromSearchBar(e)}
    //         onChange={(e: any) => saerchingSkuFromSearchBar(e)}
    //         onKeyDown={(e: any) => onSearchItemKeyDownFunction(e)}
    //         value={searchKey}
    //       />

    //       {loading ? <Loader loading={loading} /> : null}
    //       {subFilterData?.length && searchKey?.length > 0 ? (
    //         <div
    //           id="divScroller"
    //           ref={divRef}
    //           style={{ height: 150,  wordWrap: 'break-word' }}
    //           className="lg:mt-[11rem] break-words absolute z-50 inset-30 m-auto overflow-y-scroll w-96"
    //         >
    //           <InfiniteScroll
    //             dataLength={subFilterData?.length}
    //             next={fetchMore}
    //             hasMore={true}
    //             endMessage={
    //               subFilterData?.length === skuFilterList?.length ? (
    //                 <p style={{ textAlign: "center" }}>
    //                   <b>Yay! You have seen it all</b>
    //                 </p>
    //               ) : null
    //             }
    //             loader={
    //               <h4 className="text-black bg-slate-50">
    //                 {subFilterData?.length >= skuFilterList?.length ? (
    //                   <p style={{ textAlign: "center" }}>
    //                     <b>Yay! You have seen it all</b>
    //                   </p>
    //                 ) : (
    //                   <p className="color: #9b2c2c;">Loading... more</p>
    //                 )}
    //               </h4>
    //             }
    //             scrollableTarget="divScroller"
    //           >
    //             <table className="table  is-striped is-bordered is-full rounded-md  w-96 mt-2 ">
    //               <thead></thead>
    //               <tbody className="border-gray-300 bg-slate-50 rounded-md shadow-2xl " ref={listRef}>

    //                 {subFilterData?.map((item: any, index: any) => {

    //                   return <tr
    //                     id={index}
    //                     key={index}
    //                     onClick={() => addFilteredItems(item)}
    //                     // className="py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500   "
    //                     className={cursor == index ? "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500  active bg-indigo-500 border-indigo-50 text-white" : "py-8 p-4 w-full sm:text-sm font-semibold hover:bg-indigo-500 cursor-pointer text-gray-900 hover:text-white hover:border-indigo-500 "}
    //                   >
    //                     <td className="pb-2 ml-4 tracking-wide pl-4 ">
    //                       <div>
    //                         <p>
    //                           {item?.sku?.skuName
    //                             ? item?.sku?.skuName
    //                             : item?.skuName}
    //                         </p>
    //                         <p>
    //                           {item?.rateCardName ? item?.rateCardName : null}
    //                         </p>
    //                       </div>
    //                     </td>
    //                   </tr>

    //                 })}
    //               </tbody>
    //             </table>
    //           </InfiniteScroll>
    //         </div>
    //       ) : null}
    //       {/* <Combobox
    //         as="div"
    //         disabled={
    //           apiData?.depositStatus === DepositStatus.DEPOSITED ||
    //           apiData?.depositStatus === DepositStatus.CONVERTED ||
    //           apiData?.depositStatus === DepositStatus.CLOSED ||
    //           apiData?.depositStatus ===
    //           DepositStatus.CANCELLATION_IN_PROGRESS ||
    //           apiData?.depositStatus === DepositStatus.CANCELLED
    //         }
    //         value={selectedItem}
    //         onChange={(item: any) => {
    //           addFilteredItems(item);
    //           setSelectedItem(item);
    //         }}
    //        >

    //         <div className="relative mt-1 sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer  focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md">
    //           {isEditable ? null : (
    //             <Combobox.Input

    //               placeholder="Search Item......"
    //               className="w-80 rounded-md border border-gray-300 bg-white py-2 pl-3 -ml-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
    //               onChange={(e) => {

    //                 preferenceList(e);
    //               }}
    //             />
    //           )}

    //           <ul>
    //             {skuFilterList.length > 0 && (
    //               <Combobox.Options className="w-96 absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
    //                 {skuFilterList.map((item: any, idx) => (
    //                   <Combobox.Option
    //                     key={item?.sku?.skuId}
    //                     value={item}

    //                     className={({ active }) =>
    //                       classNames(
    //                         "relative cursor-default select-none py-2 pl-3 pr-9",
    //                         active
    //                           ? "bg-indigo-600 text-white"
    //                           : "text-gray-900"
    //                       )
    //                     }
    //                   >
    //                     {({ active, selected }) => (
    //                       <>
    //                         <li

    //                         >
    //                           <div className="flex overflow-x-auto ">
    //                             <span
    //                               className={classNames(
    //                                 "truncate",
    //                                 selected && "font-semibold"
    //                               )}
    //                             >
    //                               {item?.sku?.skuName + " " + item?.rateCardName}
    //                             </span>

    //                           </div>
    //                         </li>

    //                         {selected && (
    //                           <span
    //                             className={classNames(
    //                               "absolute inset-y-0 right-0 flex items-center pr-4",
    //                               active ? "text-white" : "text-indigo-600"
    //                             )}
    //                           >
    //                             <CheckIcon
    //                               className="h-5 w-5"
    //                               aria-hidden="true"
    //                             />
    //                           </span>
    //                         )}
    //                       </>
    //                     )}
    //                   </Combobox.Option>
    //                 ))}
    //               </Combobox.Options>
    //             )}
    //           </ul>
    //         </div>
    //       </Combobox> */}
    //       {apiData?.depositId && Number(apiData?.paidAmount)>0 ? (
    //         <div className="px-4">
    //           <button
    //             onClick={() => PaymentPrint()}
    //             className={"underline text-blue-800 mt-2 ml-16 cursor-pointer"}
    //           >
    //             Payment Print
    //           </button>
    //         </div>
    //       ) : null}

    //       {apiData?.depositId && Number(apiData?.paidAmount)>0 ? (
    //         <div className="px-4 ">
    //           <button
    //             onClick={(e) => showSlider(e)}
    //             // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
    //             className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
    //           >
    //             View Transactions
    //           </button>
    //         </div>
    //       ) : null}
    //     </div>
    //     <div>
    //       {alertMessageStatus ? (
    //         <AlertMesseages
    //           open={alertMessageStatus}
    //           setOpen={setAlertMessageStatus}
    //           message={alertMessage}
    //         />
    //       ) : null}
    //     </div>
    //   </div>
    //   <Slider show={show} setShow={setShow} depositId={apiData?.depositId} />
    // </div>
    <div className="px-2 pb-2 flex items-center gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-md font-semibold">Search and Add an Item</label>
        <DebounceSelect
          disabled={(apiData?.depositStatus === DepositStatus?.NEW || apiData?.depositStatus === "" || apiData?.depositStatus === null) ? false : true}
          value={null}
          id="itemSearch"
          optionKey="skuId"
          placeholder="Search and Add an Item"
          noFoundContent="No Item Found"
          className="w-80"
          fetchOptions={getItemsFromRateCards}
          onChange={(value: any) => addFilteredItems(value)}
          optionRender={customOptionRender}
        />
      </div>
      <div className="flex flex-col gap-1 items-start">
        <label htmlFor="selectGroup" className="text-md font-semibold">
          Group
        </label>
        <Select
          allowClear
          disabled={(apiData?.depositStatus === DepositStatus?.NEW || apiData?.depositStatus === "" || apiData?.depositStatus === null) ? false : true}
          id="selectGroup"
          value={groupState.selectedGroup}
          onChange={(e: any) => handleGroupSelection(e)}
          placeholder="Select Group"
          className="w-64"
        >
          {groupState.groups
            ? groupState.groups
              ?.sort((a: any, b: any) =>
                a?.skuGroupName?.localeCompare(b?.skuGroupName)
              )
              ?.map((res: any, idx: any) => {
                return (
                  <Select.Option key={idx} value={res?.skuGroupId}>
                    {res?.skuGroupName}
                  </Select.Option>
                );
              })
            : ""}
        </Select>
      </div>
      {groupState.selectedGroup && groupState.selectedGroup !== "Select All" ? (
        <div className="flex flex-col gap-1">
          <label htmlFor="subGroup" className="text-md font-semibold">
            Sub-Group
          </label>
          <Select
            id="subGroup"
            disabled={(apiData?.depositStatus === DepositStatus?.NEW || apiData?.depositStatus === "" || apiData?.depositStatus === null) ? false : true}
            value={groupState.selectedSubGroup}
            allowClear
            onChange={(e: any) =>
              groupDispatch({ type: "selected-sub-group", value: e })
            }
            placeholder="Select Sub-Group"
            className="w-60"
          >
            {groupState.subGroups
              ? groupState.subGroups
                ?.sort((a: any, b: any) =>
                  a?.skuSubGroupName?.localeCompare(b?.skuSubGroupName)
                )
                ?.map((res: any, idx: any) => {
                  return (
                    <Select.Option key={idx} value={res?.skuSubGroupId}>
                      {res?.skuSubGroupName}
                    </Select.Option>
                  );
                })
              : ""}
          </Select>
        </div>
      ) : (
        " "
      )}
      <div className="flex flex-col gap-1 w-full">
        <label>&nbsp;</label>
        <Button
          onClick={() => setShowDrawer(true)}
          disabled={(apiData?.depositStatus === DepositStatus?.NEW || apiData?.depositStatus === "" || apiData?.depositStatus === null) ? false : true}
          className="rounded-md bg-primary-300 border-primary-300 text-white font-semibold w-max"
        >
          View Items
        </Button>
      </div>
      <Drawer
        title="Items List"
        width={500}
        destroyOnClose
        open={showDrawer}
        onClose={() => setShowDrawer(false)}
      >
        <InfiniteScrollWindow
          refreshKey={showDrawer}
          columns={[
            { title: "S.No", dataIndex: "key", width: "12%" },
            { title: "Item Name", dataIndex: "name", width: "80%" },
          ]}
          fetchData={fetchItems}
          height={620}
          count={totalCount}
          pageSize={20}
        />
      </Drawer>
      <div className="flex flex-col gap-1 w-full">
        {apiData?.depositId && Number(apiData?.paidAmount) > 0 ? (
          <div >
            <button
              onClick={() => PaymentPrint()}
              className={"underline text-blue-800 mt-2 ml-16 cursor-pointer"}
            >
              Payment Print
            </button>
          </div>
        ) : null}

        {apiData?.depositId && Number(apiData?.paidAmount) > 0 ? (
          <div >
            <button
              onClick={(e) => showSlider(e)}
              // disabled={apiData?.status == MedexOrderStatus?.CLOSED}
              className={"underline text-blue-800 mt-2 mr-2 cursor-pointer"}
            >
              View Transactions
            </button>
          </div>
        ) : null}
      </div>
      <Slider show={show} setShow={setShow} depositId={apiData?.depositId} />
    </div>
  );
};
export default BillAddItem;
