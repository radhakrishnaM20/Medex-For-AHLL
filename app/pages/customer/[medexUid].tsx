import { useEffect } from "react";
import { NextRouter, useRouter } from "next/router";

import CustomerDashboard from "../../components/CustomerDashboard/CustomerDashboard";
import { setActiveCustomer } from "../../redux/slices/customer";
import usersService from "../../services/users.service";
import { useAppDispatch } from "../../redux/hooks";
import { AppDispatch } from "../../redux/store";

export default function MedexUid() {
  const router: NextRouter = useRouter();
  const dispatch: AppDispatch = useAppDispatch();

  useEffect(() => {
    (async () => {
      if (router.query.medexUid) {
        let medexId: any = router.query.medexUid;
        let result: any = await usersService.getMedexUser(medexId);
        dispatch(setActiveCustomer(result));

        // clean-up function
        return () => {
          dispatch(setActiveCustomer({}));
        };
      }
    })();
  }, [router.query]);

  return <CustomerDashboard />;
}
 