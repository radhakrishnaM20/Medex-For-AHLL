import { Fragment } from "react";
import Billinfo from "./Billinfo";
import BillingDetails from "./billingDetails";
import ItemsList from "./ItemsList";
import BillTotal from "./BillTotal";
import { useState, useEffect } from "react";
import axios from "axios";
import { Router, useRouter } from "next/router";
import AHLLBilling from "../../services/ahllbilling.service";

// interface Props {
//   disablePost?: boolean;
//   orderId?: string;
// }
const AllComponentView = ({ disablePost, orderId }: any) => {
  // const router = useRouter();
  // const { orderId } = router.query;
  const [apiData, setApiData] = useState<any>([]);
  const getData = async () => {
    try {
      const GettingAxios = await AHLLBilling.getOrdersByOrderId(orderId);
      console.log(
        GettingAxios.data,
        "response data in api page of gettinaxios"
      );
      setApiData(GettingAxios.data.ahllOrder);

      // await axios
      //   .get(
      //     `https://payments.play.medeintegra.dev/orders/ahll/getOrdersByOrderId?orderId=${orderId}`
      //   )
      //   .then((response) => {
      //     const responseData = JSON.parse(JSON.stringify(response.data));
      //     console.log(responseData?.ahllOrder, "response data in api page");

      //     //   console.log(responseData.ahllOrder);
      //     // const ahllOrdersData = responseData.data.ahllOrder;
      //     setApiData(responseData.ahllOrder);
      //   });
    } catch (error: any) {
      console.log(error.message);
    }
  };
  useEffect(() => {
    if (orderId) {
      getData();
    }
  }, [orderId]);

  return (
    <div className="overflow-x-hidden">
      <div>
        <Billinfo ApiData={apiData} />
      </div>
      <div>
        <BillingDetails disablePost={disablePost} billingData={apiData} />
      </div>
      <div className="mb-4">
        <ItemsList disablePost={disablePost} ApiData={apiData} />
      </div>
      <div className="mb-4">
        <BillTotal disablePost={disablePost} billingDataTotal={apiData} />
      </div>
    </div>
  );
};
export default AllComponentView;
