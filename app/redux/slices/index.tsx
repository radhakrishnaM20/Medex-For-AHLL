import { combineReducers } from 'redux';
import LoggedInUserSlice from './loggedInUser';

export default combineReducers({
    loggedInUserInfo: LoggedInUserSlice
})
