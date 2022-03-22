import { useRouter } from "next/router";
import React from "react";
import { useState, useEffect } from "react";
import axios from "axios";
import itemMaster from '../../services/content.service'
import ItemMaster from "./itemMaster";




function ViewItem() {
  const [disableStatus, setDisableStatus] = useState(false);
  const [status1, setStatus1] = useState(false);

  const router = useRouter();
  const [itemData, setItemData] = useState([]);
  const [items, setItems] = useState([]);

  const { ItemId } = router.query;
  useEffect(() => {
    if (ItemId) {
      setDisableStatus(true);
      setStatus1(true)
    }
  }, [ItemId]);

//   const getData = async () => {
//     try {
//       const GettingAxios = await itemMaster.getItemsData()
//       console.log(GettingAxios.data.ahllItems);
//       setItemData(GettingAxios.data.ahllItems);
//         // .then((response) => {
//         //   const responseData = JSON.parse(JSON.stringify(response.data));
          
          
//         // });
//     } catch (error: any) {
//       console.log(error.message);
//     }
//   };
//   useEffect(() => {
//     getData();
//   }, []);

//   console.log(itemData, "view")

// let itemsArray: any='';

// const compareId=itemData.map((item:any)=>{
//     if(ItemId == item?.itemId)
    
//       itemsArray=item;
  
      
// })

// console.log(itemsArray, "hemArray")



  return (
    <div>
      {/* <ItemMaster status={disableStatus} itemsArray={itemsArray} ItemId={ItemId} /> */}
      <ItemMaster status={disableStatus} status2={status1}  ItemId={ItemId}/>
    </div>
  );
}

export default ViewItem;
