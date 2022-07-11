import { useRouter } from "next/router";
import React from "react";
import { useState, useEffect } from "react";
import ItemMaster from "./itemMaster";




function ViewItem() {
  const [disableStatus, setDisableStatus] = useState(false);
  const [status1, setStatus1] = useState(false);

  const router = useRouter();
  

  const { ItemId } = router.query;
  useEffect(() => {
    if (ItemId) {
      setDisableStatus(true);
      setStatus1(true)
    }
  }, [ItemId]);





  return (
    <div className="w-196">
      <ItemMaster status={disableStatus} status2={status1}  ItemId={ItemId}/>
    </div>
  );
}

export default ViewItem;
