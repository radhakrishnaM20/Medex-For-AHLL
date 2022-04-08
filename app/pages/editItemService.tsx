import React from "react";
import { Fragment } from "react";
import { useRouter } from "next/router";

import ItemService from "../components/Billing/itemService";

const EditItemService = () => {

  const router = useRouter();
  const { ItemId, FacilityId } = router.query;
  
  return (
    

    <Fragment>
      <ItemService ItemId={ItemId} FacilityId={FacilityId} />
    </Fragment>
  );
}

export default EditItemService;
