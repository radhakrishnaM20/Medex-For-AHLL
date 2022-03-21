import { useRouter } from "next/router";
import React from "react";
import { useState, useEffect } from "react";
import ItemMaster from "./itemMaster";
function ViewItem() {
  const [disableStatus, setDisableStatus] = useState(false);
  const router = useRouter();
  const { ItemCode } = router.query;
  useEffect(() => {
    if (ItemCode) {
      setDisableStatus(true);
    }
  }, [ItemCode]);

  console.log(disableStatus, "disable status");
  return (
    <div>
      <ItemMaster status={disableStatus} ItemCode={ItemCode} />
    </div>
  );
}

export default ViewItem;
