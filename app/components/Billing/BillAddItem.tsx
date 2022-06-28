import { useState, useEffect } from "react";
import { MedexOrderStatus } from "../../models/MedexOrder";
import conetnt from "../../services/content.service";

const BillAddItem = ({
  rateCardId,
  rateCardName,
  setRateCardId,
  tableItemData,
  setTableItemData,
  setItemPrice,
  toggleReview,
  status
}: any) => {
  const [filterData, setFilterData] = useState([]);
  const [dropDownData, setDropDownData] = useState();
  const [serviceGroup, setServiceGroup] = useState("");
  const [serviceGroups1, setServiceGroups1] = useState([]);
  const [serviceSubGroups1, setServiceSubGroups1] = useState([]);
  const [serviceSubGroup, setServiceSubGroup] = useState(null);

  const [serviceInput, setServiceInput] = useState("");

  // console.log(rateCardId, `ratecardid .........`);
  // console.log(tableItemData, `tableItemData .........`);

  // serviceGroup

  const serviceGroupHandler = async (e: any) => {
    let cardTypeText: any =
      e.target.options[e.target.options.selectedIndex].text;
    setServiceGroup(cardTypeText);
  };
  useEffect(() => {
    subGroupService(rateCardId, serviceGroup);
  }, [serviceGroup]);

  //service sub group
  const serviceSubGroupHandler = async (e: any) => {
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
      contentData["item.itemName"] = {
        $regex: `.*${serviceInput}.*`,
        $options: "i",
      };
    }
    if (serviceGroup) {
      contentData["item.group.groupName"] = serviceGroup;
    }
    if (serviceSubGroup) {
      contentData["item.subGroup.subGroupName"] = serviceSubGroup;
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
      .then((res) => {
        console.log(res, "response from servicegroupfilter");
      });
    searchResult?.data?.rateCard.map((res: any) => {
      setServiceGroups1(res?.serviceGroupName);
    });
  };

  //api call for service sub Group  dropdown

  const subGroupService = async (rateCardId: any, serviceGroup: any) => {
    let contentData: any = {
      rateCardId: rateCardId,
      "item.group.groupName": serviceGroup,
    };
    const searchResult: any = await conetnt.getServiceSubGroupByFilter(
      contentData
    );
    searchResult?.data?.rateCard.map((res: any) => {
      setServiceSubGroups1(res?.serviceSubGroupName);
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
        <div className="px-4 py-3">
          <h3 className="text-lg leading-6 font-medium text-gray-900">Search and Add an Item</h3>
          <div className="w-full items-center grid sm:grid-cols-3">
            <select
                id="serviceType"
                onChange={(e: any) => serviceGroupHandler(e)}
                disabled={status == MedexOrderStatus.CLOSED}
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
                    disabled={status == MedexOrderStatus.CLOSED}
                    className="sm:col-span-1 max-w-sm focus:ring-indigo-500 cursor-pointer focus:border-indigo-500 shadow-sm sm:max-w-xs sm:text-sm border-gray-300 rounded-md"
                >
                  <option defaultValue="">Select Sub-Group</option>
                  {serviceSubGroups1
                      ? serviceSubGroups1.map((res: any, idx: any) => {
                        return <option key={idx}>{res}</option>;
                      })
                      : ""}
                </select>
            ) : (
                " "
            )}
            <input
                id="inputField"
                type="text"
                onChange={(e) => {
                  serviceGroup ? filterService(e) : filterFun(e);
                }}
                disabled={status == MedexOrderStatus.CLOSED}
                placeholder="Search Here.."
                className="sm:col-span-1 form-control block w-full px-3 py-3 text-base font-normal text-gray-700 bg-white bg-clip-padding border border-solid border-gray-300 rounded transition ease-in-out my-5 ml-2 focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <ul className="ml-48 px-4">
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
        </ul>
      </div>
  );
};

export default BillAddItem;
