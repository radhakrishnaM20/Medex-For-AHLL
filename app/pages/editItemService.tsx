import React from "react";
import { Fragment } from "react";
import { useRouter } from "next/router"
import conetnt from "../../app/services/content.service";
;

import EditItem from "../components/Billing/editItemService";

const EditItemService = () => {

  const router = useRouter();
  const { ItemId, FacilityId } = router.query;
  
  return (
    

    <Fragment>
      <EditItem />
    </Fragment>
  );
}

export default EditItemService;

// export async function getServerSideProps(context:any) {
//   console.log("serverside ", context?.query);
//   // Fetch data from external API
//   //const res = await conetnt.createItemService(context);

//   // Pass data to the page via props
//   return { props: { context} }
// }

