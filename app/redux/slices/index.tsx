import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';
import FacilitiesSlice from './facilities';
import LoggedInUserPreferencesSlice from './preferences';
import PharmacyOrdersSlice from "./pharmacyorders";

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice,
    facilities: FacilitiesSlice,
    preferences: LoggedInUserPreferencesSlice,
    pharmacyOrders: PharmacyOrdersSlice
})
