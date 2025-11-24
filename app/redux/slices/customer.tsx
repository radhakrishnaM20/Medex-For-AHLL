import { createSlice, PayloadAction } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any,
    customerInfo: any,
}

const initialState: InitialStateModel = {
    customerInfo: {},
    patientInfo: {},
};

const customerInfoSlice = createSlice({
    name: 'Customer',
    initialState: initialState,
    reducers: {
        setActiveCustomer(state, action: PayloadAction<any>) {
            state.customerInfo = action.payload;
        },
        setPatientInfo(state, action: PayloadAction<any>) {
            state.patientInfo = action.payload;
        }
    },
});
export const { setActiveCustomer, setPatientInfo } = customerInfoSlice.actions;
export default customerInfoSlice.reducer;