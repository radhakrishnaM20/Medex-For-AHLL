import { useEffect, useState } from "react";

import AddTemplateComponent from "../../components/specialityTemplates/AddTemplate";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";
import { PREFERENCE_TYPES } from "../../constants";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";

const AddTemplate = () => {
    // state variables
    const getScopes = useAppSelector((state: RootState) => state.preferences);
    // component variables
    const [isAddTempEnable, setIsAddTempEnable] = useState<boolean>(true);

    useEffect(() => {
        if (getScopes) {
            const oneHubScopes = getScopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
            const tempScopes = oneHubScopes?.preferenceInfo?.templates?.isTemplatesActionEnable?.config?.isAddTemplatesEnable;
            setIsAddTempEnable(tempScopes);
        }
    },[getScopes]);

    return (
        <>{ isAddTempEnable ? <AddTemplateComponent mode="add" templateId={null} /> : <NotAuthorized />}</>
    )
};

export default AddTemplate;