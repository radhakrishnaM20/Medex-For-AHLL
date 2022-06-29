import { useState, useEffect } from "react";
import conetnt from "../../services/content.service";
import { CheckIcon, SelectorIcon } from '@heroicons/react/solid'
import { Combobox } from '@headlessui/react'



function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(' ')
}



const BillAddItem = ({
  rateCardId,
  rateCardName,
  setRateCardId,
  tableItemData,
  setTableItemData,
  setItemPrice,
  checkStatus,
  isEditable
}: any) => {
  const [filterData, setFilterData] = useState([]);
  const [dropDownData, setDropDownData] = useState();
  const [serviceGroup, setServiceGroup] = useState("");
  const [serviceGroups1, setServiceGroups1] = useState([]);
  const [serviceSubGroups1, setServiceSubGroups1] = useState([]);
  const [serviceSubGroup, setServiceSubGroup] = useState("");

  const [serviceInput, setServiceInput] = useState("");

  const [query, setQuery] = useState('')
  const [selectedPerson, setSelectedPerson] = useState()

  

  // console.log(rateCardId, `ratecardid .........`);
  // console.log(tableItemData, `tableItemData .........`);

  // serviceGroup

  const serviceGroupHandler = async (e: any) => {
    
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].text;
    setServiceGroup(cardTypeText);
    setServiceSubGroups1([])
    console.log("subgroup",serviceSubGroup)
  };
  useEffect(() => {
    subGroupService(rateCardId, serviceGroup);
  }, [serviceGroup]);

  //service sub group
  const serviceSubGroupHandler = async (e: any) => {
    // setServiceSubGroup("")
    
    let cardTypeText = e.target.options[e.target.options.selectedIndex].text;
    setServiceSubGroup(cardTypeText);
    serviceFilter(serviceGroup, "", cardTypeText);
    //  serviceSubFilter(e);
  };

  //filter based on servicegroup and sub group selection
  const serviceFilter = async (
    serviceGroup: any,
    serviceInput: any,
    serviceSubGroup: any
  ) => {
    let contentData: any = {};
    contentData["rateCardId"] = rateCardId;
    if (serviceInput) {
      contentData["itemInfo.itemName"] = {
        $regex: `.*${serviceInput}.*`,
        $options: "i",
      };
    }
    if (serviceGroup==="Select Group" || serviceGroup=== undefined || serviceGroup=== null) {
    }
    else{
      contentData["itemInfo.group.groupName"] = serviceGroup;
    }
    if (serviceSubGroup==="Select Sub-Group" || serviceSubGroup=== undefined || serviceSubGroup=== null) {
    }
    else {
      contentData["itemInfo.subGroup.subGroupName"] = serviceSubGroup;
    }
    const searchResult: any = await conetnt.getRateCardByFilter(contentData);
    setFilterData(searchResult?.data?.rateCard);
  };

  //api call for serviceGroup dropdown

  const groupService = async (rateCardId: any) => {
    let contentData: any = {
      rateCardId: rateCardId,
    };
    console.log(contentData, "rate card id in filter");
    const searchResult: any = await conetnt
      .getRateCardServiceGroupFilter(contentData)
      // .then((res) => {
      //   console.log(res?.data?.rateCard, "response from servicegroupfilter");
      // });
      console.log(searchResult?.data?.rateCard, "response from servicegroupfilter");
    searchResult?.data?.rateCard.map((res: any) => {
      setServiceGroups1(res?.groupName);
    });
  };
  console.log(serviceGroups1, `servicegroups1`)

  //api call for service sub Group  dropdown

  const subGroupService = async (rateCardId: any, serviceGroup: any) => {
    let contentData: any = {
      rateCardId: rateCardId,
      "itemInfo.group.groupName": serviceGroup,
    };
    const searchResult: any = await conetnt.getServiceSubGroupByFilter(
      contentData
    );
    console.log(searchResult, `serviceSubGroup`)
    searchResult?.data?.rateCard.map((res: any) => {
      setServiceSubGroups1(res?.subGroupName);
    });
  };

  // filter based on input search

  const searchItems = async (e: any) => {
    e.preventDefault();
    console.log(rateCardId, `ratecard`)
    if (e.target.value.length > 0) {
      let contentData: any = {
        rateCardId: rateCardId,
        "itemInfo.itemName": { $regex: `.*${e.target.value}.*`, $options: "i" },
      };
      const searchResult: any = await conetnt.getRateCardByFilter(contentData);
      console.log(searchResult, `searchresult`)

      setFilterData(searchResult?.data?.rateCard);
    } else {
      setFilterData([]);
    }
    
  };
  function filterFun(e: any) {
    searchItems(e);
  }
  const addFilteredItems = async (items: any) => {
    let compareId: any;
    console.log("items",items);
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
          compareId = res?.itemId;

          if (res?.itemId === items?.itemInfo?.itemId) {
            itemStatus = true;
            const delconfirm = confirm("Are you sure want to Add Another ...!");
            if (delconfirm) {
              tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
            }
          }
        })
      : null;

    if (!itemStatus) {
      let lineItem = {
        // itemId: items?.item?.itemId,
        // itemName: items?.item?.itemName,

        // unitPrice: items?.item?.itemPrice,
        // quantity: 1,
        // price: items?.item?.itemPrice * 1,
        // group: {
        //   groupId: items?.item?.serviceGroup.serviceGroupId,
        //   groupName: items?.item?.serviceGroup.serviceGroupName,
        // },
        // subGroup: {
        //   subGroupId: items?.item?.serviceSubGroup.serviceSubGroupId,
        //   subGroupName: items?.item?.serviceSubGroup.serviceSubGroupName,
        // },
        // remarks: "",

        itemId: items?.itemInfo?.itemId,
        itemName: items?.itemInfo?.itemName,
        itemCode: items?.itemInfo?.itemCode,
        itemDescription: items?.itemInfo?.itemDescription,
        itemType: items?.itemInfo?.itemType,
        inclusions: items?.inclusions ? items?.inclusions : [],
        status: "", // will be added in fulfillments
        statusLog: [], // will be added in fulfillments
        unitPrice: items?.itemInfo?.itemPrice,
        quantity: items?.itemInfo?.itemQuantity
          ? items?.itemInfo?.itemQuantity
          : 1,
        price:
          items?.itemInfo?.itemPrice *
          (items?.itemInfo?.quantity ? items?.itemInfo?.quantity : 1),
        group: {
          groupId: items?.itemInfo?.group?.groupId,
          groupName: items?.itemInfo?.group?.groupName,
        },
        subGroup: {
          subGroupId: items?.itemInfo?.subGroup?.subGroupId,
          subGroupName: items?.itemInfo?.subGroup?.subGroupName,
        },
        remarks: "string",
      };

      //

      console.log(lineItem, "line items data");

      tableItemData.push(lineItem);
    }

    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item.price * item.quantity);
      }, 0)
    );
    setTableItemData(tableItemData);
    return tableItemData;
  };

  const filterService = async (e: any) => {
    setServiceInput(e.target.value);
    serviceFilter(serviceGroup, e.target.value, serviceSubGroup);
  };
  useEffect(() => {
    groupService(rateCardId);
  }, [rateCardId]);
  
  return (
      <div className="border-t bg-white">
        <div className="p-4">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Search and Add an Item</h3>
          <div className="w-full items-center grid sm:grid-cols-3">
            <select
                id="serviceType"
                onChange={(e: any) => serviceGroupHandler(e)}
                disabled={isEditable}
                className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500  shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
           >
              <option selected defaultValue="">
                Select Group
              </option>

              {serviceGroups1
                  ? //@ts-ignore

                  serviceGroups1?.map((res: any, idx: any) => {
                    return <option key={idx}>{res}</option>;
                  })
                  : ""}
            </select>
            {serviceGroup ? (
                <select

                    onChange={(e: any) => serviceSubGroupHandler(e)}
                    className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                    
               >
                  <option value="" >Select Sub-Group</option>
                  {serviceSubGroups1
                      ? serviceSubGroups1.map((res: any, idx: any) => {
                        return <option key={idx} >{res}</option>;
                      })
                      : ""}
                </select>
            ) : (
                " "
            )}
            {/* <input
                id="inputField"
                type="text"
                onChange={(e) => {
                  serviceGroup ? filterService(e) : filterFun(e);
                }}
                placeholder="Search Here.."
                className="sm:col-span-1 form-control block w-full px-3 py-3 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out my-5 ml-2 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
            /> */}

            <Combobox as="div" value={selectedPerson} onChange={setSelectedPerson}>
      {/* <Combobox.Label className="block text-sm font-medium text-gray-700">Assigned to</Combobox.Label> */}
      <div className="relative mt-1">
        {isEditable ? null: 
        <Combobox.Input
                  disabled={isEditable}

          className="w-full rounded-md border border-gray-300 bg-white py-2 pl-3 pr-10 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 sm:text-sm"
          onChange={(e) => {
            serviceGroup ? filterService(e) : filterFun(e);
          }}
          
        />}
        <Combobox.Button disabled={isEditable} className="absolute inset-y-0 right-0 flex items-center rounded-r-md px-2 focus:outline-none">
          <SelectorIcon  className="h-5 w-5 text-gray-400" aria-hidden="true" />
        </Combobox.Button>
          <ul>
        {filterData.length > 0 && (
          <Combobox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
            {filterData.map((item:any, idx) => (
              <Combobox.Option
                key={item?.itemId}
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
                    
                      <li onClick={() => {
                            addFilteredItems(item);
                          }}>
                            <div className="flex">
                      <span   className={classNames('truncate', selected && 'font-semibold')}>{item?.itemInfo?.itemName}</span>
                      <span
                        className={classNames(
                          'ml-2 truncate text-gray-500',
                          active ? 'text-indigo-200' : 'text-gray-500'
                        )}
                      >
                        {item?.itemInfo?.itemPrice}
                      </span>
                      </div>
                      </li>
                    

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
        </ul>
      </div>
    </Combobox>

          </div>
        </div>

        {/* <ul className="ml-48 px-4">
          <table className="w-24 ml-52 mb-8 pl-10 divide-y divide-gray-300">
            <tbody className="divide-y divide-gray-200 bg-white">
            {filterData
                ? filterData.map((eachitems: any) => {
                  return (
                      <li
                          key={eachitems.itemId}
                          onClick={() => {
                            addFilteredItems(eachitems);
                          }}
                          className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200 hover:bg-slate-300 active:bg-slate-300 focus:outline-none focus:ring focus:ring-slate-700"
                      >
                        <tr className="">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            <p>{eachitems?.itemInfo?.itemName}</p>
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                            -
                          </td>
                          <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-500">
                            <span className="inline-flex rounded-full bg-green-100 px-2 text-xs font-semibold leading-5 text-green-800">
                              ₹ {eachitems?.itemInfo?.itemPrice}
                            </span>
                          </td>
                        </tr>
                      </li>
                  );
                })
                : null}
            </tbody>
          </table>
        </ul> */}
      </div>
  );
};

export default BillAddItem;
