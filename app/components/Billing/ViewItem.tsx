import { useRouter } from "next/router";
import React from "react";
import { useState, useEffect } from "react";
import EditItemMaster from "./EditItemMaster";
import axios from "axios";





function ViewItem() {
  const [disableStatus, setDisableStatus] = useState(false);
  const router = useRouter();
  const [itemData, setItemData] = useState([]);
  const [items, setItems] = useState([]);

  const { ItemId } = router.query;
  useEffect(() => {
    if (ItemId) {
      setDisableStatus(true);
    }
  }, [ItemId]);

  const getData = async () => {
    try {
      const GettingAxios = await axios
        .get("https://8d9f-183-82-1-143.ngrok.io/Item/ahll/getItem")
        .then((response) => {
          const responseData = JSON.parse(JSON.stringify(response.data));
          
          setItemData(responseData.ahllProduct);
        });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    getData();
  }, []);

  console.log(itemData, "view")

let itemsArray: any='';

const compareId=itemData.map((item:any)=>{
    if(ItemId == item?.itemId)
    
      itemsArray=item;
  
      
})

console.log(itemsArray, "hemArray")



  return (
    <div>
      <EditItemMaster status={disableStatus} ItemId={ItemId} itemsArray={itemsArray}/>
    </div>
  );
}

export default ViewItem;
