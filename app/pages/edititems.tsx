import React from "react";
import { Fragment } from "react";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";

import ItemMaster from "../components/Billing/itemMaster";

const EditItem = () => {
  const [status1, setStatus1] = useState(false);

  const router = useRouter();
  const { ItemId } = router.query;
  useEffect(() => {
    if (ItemId) {
      setStatus1(true);
    }
  }, [ItemId]);
  return (
    

    <Fragment>
      <ItemMaster ItemId={ItemId} status2={status1}/>
    </Fragment>
  );
}

export default EditItem;
