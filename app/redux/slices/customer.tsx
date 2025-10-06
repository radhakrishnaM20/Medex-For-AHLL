import { createSlice, PayloadAction } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any,
    customerInfo: any,
}

const initialState: InitialStateModel = {
    customerInfo: {}
};

const customerInfoSlice = createSlice({
    name: 'Customer',
    initialState: initialState,
    reducers: {
        setActiveCustomer(state, action: PayloadAction<any>) {
            state.customerInfo = action.payload;
        }
    },
});
export const { setActiveCustomer } = customerInfoSlice.actions;
export default customerInfoSlice.reducer;