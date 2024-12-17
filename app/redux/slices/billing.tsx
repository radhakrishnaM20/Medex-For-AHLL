import { createSlice, PayloadAction } from '@reduxjs/toolkit';
interface InitialStateModel {
    activeOrder: any
}

const initialState: InitialStateModel = {
    activeOrder: {},
};

const billingSlice = createSlice({
    name: 'Billing',
    initialState: initialState,
    reducers: {
        setActiveOrder(state, action: PayloadAction<any>) {
            state.activeOrder = action.payload;
        }
    },
});
export const { setActiveOrder } = billingSlice.actions;
export default billingSlice.reducer;