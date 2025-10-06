import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';
import FacilitiesSlice from './facilities';
import LoggedInUserPreferencesSlice from './preferences';
import PharmacyOrdersSlice from "./pharmacyorders";
import CustomerInfoSlice from './customer';

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice,
    customer: CustomerInfoSlice,
    facilities: FacilitiesSlice,
    preferences: LoggedInUserPreferencesSlice,
    pharmacyOrders: PharmacyOrdersSlice
})
