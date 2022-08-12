import { createSlice } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any
}

const initialState: InitialStateModel = {};

const loggedInUserPreferencesSlice = createSlice({
    name: 'Logged In User Info',
    initialState: initialState,
    reducers: {
        storeLoggedInUserPreferencesInfo: (state, action) => action.payload
    },
});
export const { storeLoggedInUserPreferencesInfo } = loggedInUserPreferencesSlice.actions;
export default loggedInUserPreferencesSlice.reducer;