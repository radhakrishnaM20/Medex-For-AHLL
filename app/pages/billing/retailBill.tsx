import React, { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";

import { PREFERENCE_TYPES } from "../../constants";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import OrdersComponent from "../../components/Billing/Orders/OrdersComponent";
import { AppDispatch, RootState } from "../../redux/store";
import ordersService from "../../services/orders.service";
import { setActiveOrder } from "../../redux/slices/billing";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

function retailBill() {
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const loggedInUser = useAppSelector((state: RootState) => state.loggedInUserInfo);
  const userPreferences: any = useAppSelector((state: any) => state.preferences);
  // local variables
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>({});

  // side-effects
  useEffect(() => {
    if (userPreferences && Object.keys(userPreferences).length > 0) {
      getAhllAppScopes();
      if (router.query.orderId) {
        getOrderInfo();
      }
    }
  }, [userPreferences, router]);

  async function getOrderInfo(): Promise<void> {
    let orderId: any = router.query.orderId;
    let result: any = await ordersService.getOrderByOrderId(orderId, loggedInUser?.decodedTokenInfo?.facility?.facilityId);
    dispatch(setActiveOrder(result.data.order));
  };

  const getAhllAppScopes = async () => {
    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find(
        (AllScopes: any) =>
          AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS
      );
      setOneHubUserPreferences(preferneces);
    }
  };
  return (
    <>
      {oneHubUserPreferences?.preferenceInfo?.billing?.billingPage
        ?.isBillingPageEnable ? (
        <OrdersComponent />
      ) : (
        <NotAuthorized />
      )}
    </>
  );
}

export default retailBill;
