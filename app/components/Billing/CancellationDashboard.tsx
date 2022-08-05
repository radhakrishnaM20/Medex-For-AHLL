import AHLLBilling from "../../services/ahllbilling.service";
import { useAppSelector } from "../../redux/hooks";

import { useEffect, useState } from "react";


const moment = require("moment");

function CancellationDashboard() {

    const [orderDataByFilter, setOrderDataByFilter] = useState([]);
    const [facilityID, setFacilityID] = useState("");
    const [getDataFromDates, setGetDataFromDates] = useState([]);
    const [storeAllData, setStoreAllData] = useState([]);


    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
      );

      const getData = async (fromDateFilter: any, toDateFilter: any) => {
        
        setOrderDataByFilter([]);
        console.log(fromDateFilter, toDateFilter, "getting date in date ");
        let fromUnix = moment(fromDateFilter, "DD/MM/YYYY").unix();
        let passingToDate = moment(toDateFilter, "DD/MM/YYYY").unix();
        let toUnix = passingToDate + 86399;
    
        console.log(fromUnix, toUnix, "from and to passing in unixs");
        const orderStatus = await AHLLBilling.getOrderList(
          loggedInUser?.decodedTokenInfo?.facility?.facilityId,
          fromUnix,
          toUnix
        );
        setFacilityID(loggedInUser?.decodedTokenInfo?.facility?.facilityId);
        setOrderDataByFilter(orderStatus?.data?.orders);
        setGetDataFromDates(orderStatus?.data?.orders);
        setStoreAllData(orderStatus?.data?.orders);
      };

  return (
    <div>CancellationDashboard</div>
  )
}

export default CancellationDashboard