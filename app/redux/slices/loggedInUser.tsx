import { createSlice } from '@reduxjs/toolkit';

const loggedInUserSlice = createSlice({
    name: 'Logged In User Info',
    initialState: {},
    reducers: {
        storeLoggedInUserInfo: (state, action) => action.payload,
    },
});
export const { storeLoggedInUserInfo } = loggedInUserSlice.actions;
export default loggedInUserSlice.reducer;