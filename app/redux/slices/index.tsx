import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';
import FacilitiesSlice from './facilities';

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice,
    facilities: FacilitiesSlice
})
