import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';
import FacilitiesSlice from './facilities';
import LoggedInUserPreferencesSlice from './preferences';
import RegistrationsSlice from "./registrations";
import CustomerInfoSlice from "./customer";

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice,
    facilities: FacilitiesSlice,
    preferences: LoggedInUserPreferencesSlice,
    registrations: RegistrationsSlice,
    customer: CustomerInfoSlice
})
