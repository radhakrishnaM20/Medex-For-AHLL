import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';
import FacilitiesSlice from './facilities';
import LoggedInUserPreferencesSlice from './preferences';

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice,
    facilities: FacilitiesSlice,
    preferences: LoggedInUserPreferencesSlice
})
