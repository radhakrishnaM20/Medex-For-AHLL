import React, { useEffect, useState } from 'react'
import NotAuthorized from '../../components/NotAuthorized/notAuthorized';
import TemplatesDashboard from '../../components/specialityTemplates/TemplatesDashboard'
import { PREFERENCE_TYPES } from '../../constants';
import { useAppSelector } from '../../redux/hooks';
import { RootState } from '../../redux/store';

const templatesDashboard = () => {
  const [oneHubUserPreferences, setOneHubUserPreferences] = useState<any>()
  const userPreferences: any = useAppSelector(
    (state: RootState) => state.preferences
  );

  useEffect(() => {
    if (userPreferences) {
      getAhllAppScopes();
    }
  }, [userPreferences]);
  const getAhllAppScopes = async () => {

    if (userPreferences?.length > 0) {
      let preferneces = userPreferences?.find((AllScopes: any) => AllScopes?.preferenceType === PREFERENCE_TYPES?.ONEHUB_USER_RIGHTS)
      setOneHubUserPreferences(preferneces)
    }

  };

  return (
    <div>
    {oneHubUserPreferences?.preferenceInfo.templates.isTemplatesDashboardEnable ?
    <div>
    <TemplatesDashboard/>
    
    </div>
    :<NotAuthorized />}
    </div>
  )
}

export default templatesDashboard