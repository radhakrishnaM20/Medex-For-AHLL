import { createSlice } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any
}

const initialState: InitialStateModel = {};

const loggedInUserSlice = createSlice({
    name: 'Logged In User Info',
    initialState: initialState,
    reducers: {
        storeLoggedInUserInfo: (state, action) => action.payload,
        storeDecodedTokenInfo: (state, action) => {
            state.decodedTokenInfo = action.payload
        }
    },
});
export const { storeLoggedInUserInfo, storeDecodedTokenInfo } = loggedInUserSlice.actions;
export default loggedInUserSlice.reducer;