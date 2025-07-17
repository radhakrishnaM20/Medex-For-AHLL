import { NextRouter, useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { RootState } from "../../redux/store";
import { PREFERENCE_TYPES } from "../../constants";
import AddTemplateComponent from "../../components/specialityTemplates/AddTemplate";
import NotAuthorized from "../../components/NotAuthorized/notAuthorized";

const EditTemplate = () => {
    const router: NextRouter = useRouter();
    // state variables
    const getScopes = useAppSelector((state: RootState) => state.preferences);
    // component variables
    const [isEditEnabled, setIsEditEnabled] = useState<boolean>(true);

    useEffect(() => {
        if (getScopes) {
            let templateScopes = getScopes.find((item: any) => item.preferenceType === PREFERENCE_TYPES.ONEHUB_USER_RIGHTS);
            let editInfo = templateScopes?.preferenceInfo?.templates?.isTemplatesActionEnable?.config?.isEditTemplatesEnable;
            setIsEditEnabled(editInfo);
        }
    },[getScopes]);


    return (
        <>{ isEditEnabled ? <AddTemplateComponent mode={"edit"} templateId={router?.query?.templateId} /> : <NotAuthorized /> }</>
    )
};

export default EditTemplate;