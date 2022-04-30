import axios from "axios";
import { useState, useEffect } from "react";
import conetnt from "../../services/content.service";

const Filter = ({
  rateCardId,
  setRateCardId,
  tableItemData,
  setTableItemData,
  setItemPrice,
  setQty,
  qty,
  serviceTypeData,
}: any) => {
  const [data, setData] = useState([]);
  const [filterData, setFilterData] = useState([]);
  const [packageBooking, setPackageBooking] = useState(false);
  const [dataFetch, setDatFetch] = useState([]);
  const [dropDownData, setDropDownData] = useState();

  console.log(rateCardId, `ratecardid .........`)
  console.log(tableItemData, `tableItemData .........`)

  const OnServiceType = async (e: any) => {
    let val: any = e.target.value;
    setDropDownData(val);
  };
  console.log("dropDownData", dropDownData);
  const searchItems = async (e: any) => {
    e.preventDefault();
    if (e.target.value.length > 0) {
      let contentData: any = {
        "rateCardId": rateCardId,
        "item.itemName": { $regex: `.*${e.target.value}.*`, $options: 'i' }
      };
      const searchResult: any = await conetnt.getRateCardByFilter(contentData);
      console.log(searchResult?.data?.rateCard, `searchresults`);
      setFilterData(searchResult?.data?.rateCard);
    } else {
      setFilterData([]);
    }
  };
  console.log(filterData, "filterData")
  async function serviceTypes() {
    await conetnt.getServiceType().then(res => {
      if (res.status === 200 && res.statusText === 'OK') {
        setDatFetch(res.data.serviceTypes);
        console.log("ItemResults==>", res);
      }

    })

  }
  useEffect(() => {
    serviceTypes();
  }, []);
  const getData = (e: any) => {
    const val = e.target.value;
    if (val === "packagebooking") {
      setPackageBooking(true);
    }
  };

  function filterFun(e: any) {
    searchItems(e);
  }
  console.log(dataFetch, "Datafetch");
  const addFilteredItems = async (items: any) => {
    let compareId: any;
    let indx = 0;
    let itemStatus: boolean = false;
    tableItemData
      ? tableItemData.map((res: any, idx: any) => {
        compareId = res?.itemDetails?.itemDetailsId;
        console.log(
          `comparedId:${compareId} and itemsId:${items?.item?.itemId}`
        );
        if (
          res?.itemDetails?.itemDetailsId ===
          items?.item?.itemId
        ) {
          itemStatus = true;
          const delconfirm = confirm("Are you sure want to Add Another ...!");
          if (delconfirm) {
            tableItemData[idx].quantity = tableItemData[idx].quantity + 1;
            console.log(`tableItemData length:${tableItemData.length}`);
          }
        }
      })
      : null;

    if (!itemStatus) {
      let newItem = {
        itemId: items?.item?.itemId,
        rateCard: {
          rateCardId: items?.rateCardId,
          rateCardName: items?.rateCardName,
        },
        serviceGroup: {
          serviceGroupId: items?.item?.serviceGroup?.serviceGroupId,
          serviceGroupName: items?.item?.serviceGroup?.serviceGroupName,
        },
        itemDetails: {
          itemDetailsId: items?.item?.itemId,
          itemDetailsName: items?.item?.itemName,

        },
        serviceSubGroup: {
          serviceSubGroupId: items?.item?.serviceSubGroup?.serviceSubGroupId,
          serviceSubGroupName: items?.item?.serviceSubGroup?.serviceSubGroupName
        },
        price: items?.item?.itemPrice,
        quantity: 1,
        isPaymentRequired: "true",
        isRemoved: "false",
        others: "",
      };

      console.log(`new item`, newItem);

      tableItemData.push(newItem);
    }

    setItemPrice(
      tableItemData.reduce(function (accumulator: any, item: any) {
        return Number(accumulator) + Number(item.price * item.quantity);
      }, 0)
    );
    console.log(`tableItemData length final:${tableItemData.length}`);
    setTableItemData(tableItemData);
    return tableItemData;
  };
  console.log(tableItemData, "table item data");

  return (
    <div>
      <form>
        <input
          type="text"
          onKeyUp={(e) => filterFun(e)}
          placeholder="Search Here.."
          className="form-control
        block
        w-full
        px-3
        py-3
        text-base
        font-normal
        text-gray-700
        bg-white bg-clip-padding
        border border-solid border-gray-300
        rounded
        transition
        ease-in-out
        my-5
        ml-2
        focus:text-gray-700 focus:bg-white focus:border-blue-600 focus:outline-none"
        />
      </form>

      <ul
        role="list"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {filterData
          ? filterData.map((eachitems: any) => {
            return (
              <li
                key={eachitems.itemId}
                onClick={() => {
                  addFilteredItems(eachitems);
                }}
                className="col-span-1 bg-white rounded-lg cursor-pointer shadow divide-y divide-gray-200"
              >
                <div className="w-full flex items-center justify-between p-6 space-x-6">
                  <div className="flex-1 truncate">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-gray-900 text-sm font-medium truncate">
                        {eachitems?.rateCardName}
                      </h3>
                      <p className="flex-shrink-0 inline-block px-2 py-0.5 text-green-800 text-xs font-medium bg-green-100 rounded-full">
                        {eachitems?.item?.itemName}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })
          : null}
      </ul>
    </div>
  );
};

export default Filter;
