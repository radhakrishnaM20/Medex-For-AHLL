import axios from "axios";
import { groupCollapsed } from "console";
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

  const [filterData, setFilterData] = useState([]);
  const [dropDownData, setDropDownData] = useState();
  const [serviceGroup, setServiceGroup] = useState("");
  const [serviceGroups1, setServiceGroups1] = useState({});
  const [serviceGroups2, setServiceGroups2] = useState({});
  const [serviceSubGroups1, setServiceSubGroups1] = useState({});
  const [serviceSubGroups2, setServiceSubGroups2] = useState({});


   const [serviceSubGroup, setServiceSubGroup] = useState(null);

  // const [subGroup, setSubGroup] = useState("");
  const [serviceInput, setServiceInput] = useState("");


 





  console.log(rateCardId, `ratecardid .........`);
  console.log(tableItemData, `tableItemData .........`);

  const serviceGroupHandler = async (e: any) => {
    //serviceFilter();

    let cardTypeText :any = e.target.options[e.target.options.selectedIndex].text;
    setServiceGroup(cardTypeText);
  };
  


  useEffect (() => {

    serviceFilter(serviceGroup, "");
    servSubGroup(rateCardId,serviceGroup)
  }, [serviceGroup])



  const serviceSubGroupHandler = async (e: any) => {
    let cardTypeText = e.target.options[e.target.options.selectedIndex].text;
    // setServiceSubGroup(cardTypeText);
    serviceSubFilter(e);
    console.log(cardTypeText, "Card Options Values and text");
  };

  const serviceFilter = async (serviceGroup: any, serviceInput: any ) => {
    console.log("serviceGroup", serviceGroup, serviceInput)
    let contentData :any = {}
    if(serviceInput){

      contentData["rateCardId"]=rateCardId
      contentData["item.serviceGroup.serviceGroupName"]=serviceGroup
      contentData["item.itemName"]= { $regex: `.*${serviceInput}.*`, $options: 'i' }
     
      const searchResult: any = await conetnt.getRateCardByFilter(
        contentData
      );
      setFilterData(searchResult?.data?.rateCard);
      }
      else { 
        contentData["rateCardId"]=rateCardId
       contentData["item.serviceGroup.serviceGroupName"]=serviceGroup
      }
     

     
      // console.log(searchResult?.data?.rateCard, `searchresults 11111`);
      
    }
    
  
  
  const serviceSubFilter = async (e: any) => {
    e.preventDefault();
    let contentData: any = {
      rateCardId: rateCardId,
      "item.serviceGroup.serviceGroupName": serviceGroup,
      "item.serviceSubGroup.serviceSubGroupName": e.target.value,

     
    };
    const searchResult: any = await conetnt.getRateCardByFilter(
      contentData
    );
   // console.log(searchResult?.data?.rateCard, `searchresults 11111`);
    setFilterData(searchResult?.data?.rateCard);

    
  };
  let group:any 
  const servGroup = async(rateCardId:any) => {
    let contentData:any = {
      rateCardId: rateCardId
    }
    const searchResult: any = await conetnt.getAhllRateCardServiceGroupFilter(
      contentData
    );
    console.log(searchResult?.data?.rateCard[0]?.serviceGroupName, `searchresults 11111`);
    // setServiceGroups1(searchResult?.data?.rateCard)
    searchResult?.data?.rateCard.map((res:any)=>{
      if(res?.serviceGroupName.length>1){
        setServiceGroups1(res?.serviceGroupName)
      }
      else{
        setServiceGroups2(res?.serviceGroupName)
      }
      
      
    })
   // se(searchResult?.data?.rateCard);
  }

  const servSubGroup = async(rateCardId:any, serviceGroup:any) => {
    let contentData:any = {
      rateCardId: rateCardId,
      "item.serviceGroup.serviceGroupName" :serviceGroup
    }
    const searchResult: any = await conetnt.getAhllServiceSubGroupByFilter(
      contentData
    );
    console.log(searchResult?.data?.rateCard[0]?.serviceSubGroupName, `searchresults 2222`);
    // setServiceGroups1(searchResult?.data?.rateCard)
    searchResult?.data?.rateCard.map((res:any)=>{
      setServiceSubGroups1(res?.serviceSubGroupName)
      
    })
   // se(searchResult?.data?.rateCard);
  }
  console.log(`serviceGroups2`,serviceSubGroups1)

  const OnServiceType = async (e: any) => {
    let val: any = e.target.value;
    setDropDownData(val);
  };
  console.log("dropDownData", dropDownData);
  const searchItems = async (e: any) => {
   // e.preventDefault();
    if (e.target.value.length > 0) {
      let contentData: any = {
        rateCardId: rateCardId,
        "item.itemName": { $regex: `.*${e.target.value}.*`, $options: "i" },
      };
      const searchResult: any = await conetnt.getRateCardByFilter(contentData);
      console.log(searchResult?.data?.rateCard, `searchresults`);
      setFilterData(searchResult?.data?.rateCard);

      // serviceSubFilter()
    } else {
      setFilterData([]);
    }
  };
  // const searchItems = async (serviceGroup:any, e: any, serviceInput:any) => {
  //   e.preventDefault();
  //   let contentData :any = {}
  //   if(serviceInput){

  //     contentData["rateCardId"]=rateCardId
  //     contentData["item.serviceGroup.serviceGroupName"]=serviceGroup
  //     contentData["item.itemName"]= { $regex: `.*${serviceInput}.*`, $options: 'i' }
      
  //     }
  //     if(serviceGroup) { 
  //       contentData["rateCardId"]=rateCardId
  //      contentData["item.serviceGroup.serviceGroupName"]=serviceGroup
  //     }
  //     else
  //     {
  //       contentData["rateCardId"]=rateCardId
  //     }


  //     const searchResult: any = await conetnt.getRateCardByFilter(contentData);
  //   //  console.log(searchResult?.data?.rateCard, `searchresults`);
  //     setFilterData(searchResult?.data?.rateCard);

  //     // serviceSubFilter()
    
  // };
  //  console.log(filterData, "filterData");
  

  function filterFun(e: any) {
    searchItems(e);
  }
  // console.log(dataFetch, "Datafetch");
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
          if (res?.itemDetails?.itemDetailsId === items?.item?.itemId) {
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
          serviceSubGroupName:
            items?.item?.serviceSubGroup?.serviceSubGroupName,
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

  const servFilter = async (e: any) => {
    setServiceInput(e.target.value);
    
    // serviceFilter("", e.target.value)
    console.log("serviceInput",e.target.value )

  };
  console.log("serviceInput",serviceInput )
useEffect(() => {
  servGroup(rateCardId)
  serviceFilter(serviceGroup,serviceInput)
}, [serviceInput]);
  // console.log(serviceGroup, `serviceGroup`);

  return (
    <div>
      <form>
        <div>
          <label>service Group</label>

          <select
            id="serviceType"
            // className=" block w-100 pl-3 mx-2 mb-3 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            onChange={(e: any) => serviceGroupHandler(e)}
          >
            <option selected value="" >
              select one
            </option>
            {/* <option>{serviceGroups1}</option> */}
{/* 
            {serviceGroups1 ? 
                        //@ts-ignore

            serviceGroups1.map((res:any, idx:any)=> {
              console.log(res, "ressssssss")
              
                return (
                 <option >{res}</option>
                )
              
              

            } ) : ""}  */}
            
          </select>

          <label> service Sub Group</label>

          <select onChange={(e: any) => serviceSubGroupHandler(e)}>
            <option value="">select one</option>
            {/* <option>{serviceSubGroups1}</option> */}
            {/* {serviceSubGroups1 ? serviceSubGroups1.map((res:any, idx:any) => {
              return (
                <option key={idx}>{res}</option>
              )
            }) : ""} */}
            
          </select>
        </div>
        <div></div>

        <input
          id="inputField"
          type="text"
          onChange={(e) => {
            serviceGroup ? servFilter(e) : filterFun(e);
          }}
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
