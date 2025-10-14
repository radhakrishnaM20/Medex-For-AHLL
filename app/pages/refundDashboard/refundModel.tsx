import { useEffect, useState } from "react";

import RefundModel from "../../components/RefundDashboard/RefundModel";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

const RefundModelPage = () => {
    // state variables
    const scopes = useAppSelector((state: RootState) => state.preferences);
    // component variables
    const [isEnabled, setIsEnabled] = useState<boolean>(false);

    useEffect(() => {
        if (scopes) {
            let prefInfo: any = scopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
            let refundInfo: any = prefInfo.preferenceInfo.refundDashBoard.isEnabled;
            setIsEnabled(refundInfo);
        }
    }, [scopes]);


  return <>{isEnabled ? <RefundModel /> : <NotAuthorized />}</>;
};
export default RefundModelPage;
