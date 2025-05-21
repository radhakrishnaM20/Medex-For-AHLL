import { combineReducers } from 'redux';

import BillingSlice from "./billing";
import CustomerInfoSlice from "./customer";
import FacilitiesSlice from './facilities';
import LoggedInUserPreferencesSlice from './preferences';
import LoggedInUserSlice from './loggedInUser';
import RegistrationsSlice from "./registrations";
import PharmacyOrdersSlice from "./pharmacyorders";

export default combineReducers({
    billingSlice: BillingSlice,
    customer: CustomerInfoSlice,
    facilities: FacilitiesSlice,
    loggedInUserInfo: LoggedInUserSlice,
    preferences: LoggedInUserPreferencesSlice,
    registrations: RegistrationsSlice,
    pharmacyOrders: PharmacyOrdersSlice
})
