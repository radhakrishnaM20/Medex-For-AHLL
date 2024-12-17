import React, { useEffect, useState } from "react";
import { NextRouter, useRouter } from "next/router";

import OrdersComponent from "../../components/Billing/Orders/OrdersComponent";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { setActiveOrder } from "../../redux/slices/billing";
import { AppDispatch, RootState } from "../../redux/store";
import ordersService from "../../services/orders.service";
import { PREFERENCE_TYPES } from "../../constants";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

const corporatebill = () => {
  const router: NextRouter = useRouter();
  // state variables
  const dispatch: AppDispatch = useAppDispatch();
  const loggedInUser = useAppSelector(
    (state: RootState) => state.loggedInUserInfo
  );
  const userPreferences: any = useAppSelector(
    (state: any) => state.preferences
  );
  // local variables
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>({});

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
      if (router.query.orderId) {
        getOrderInfo();
      }
    }
  }, [userPreferences, router]);

  async function getOrderInfo(): Promise<void> {
    let orderId: any = router.query.orderId;
    let result: any = await ordersService.getOrderByOrderId(
      orderId,
      loggedInUser?.decodedTokenInfo?.facility?.facilityId
    );
    dispatch(setActiveOrder(result.data.order));
  }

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
};

export default corporatebill;
