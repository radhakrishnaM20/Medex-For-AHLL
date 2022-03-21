import { useRouter } from "next/router";
import React from "react";
import { useState, useEffect } from "react";
import EditItemMaster from "./EditItemMaster";
import axios from "axios";
import itemMaster from '../../services/content.service'




function EditItem() {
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
      const GettingAxios = await itemMaster.getItemsData()
      console.log(GettingAxios.data.ahllItems);
      setItemData(GettingAxios.data.ahllItems);
        // .then((response) => {
        //   const responseData = JSON.parse(JSON.stringify(response.data));
          
          
        // });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    getData();
  }, []);


let itemsArray: any='';

const compareId=itemData.map((item:any)=>{
    if(ItemId == item?.itemId)
    
      itemsArray=item;
  
      
})

console.log(itemsArray, "hemArray")



  return (
    <div>
      <EditItemMaster  ItemId={ItemId} itemsArray={itemsArray} />
    </div>
  );
}

export default EditItem;
