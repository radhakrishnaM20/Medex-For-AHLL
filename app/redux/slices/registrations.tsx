import { createSlice, PayloadAction } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any,
    registrationData: any,
    formData: any
}

const initialState: InitialStateModel = {
    registrationData: {},
    formData: {}
};

const registrationsSlice = createSlice({
    name: 'Regsitrations',
    initialState: initialState,
    reducers: {
        setRegistrationData(state, action: PayloadAction<any>) {
            state.formData = action.payload.form;
            state.registrationData = action.payload.currentUserData;
        }
    },
});
export const { setRegistrationData } = registrationsSlice.actions;
export default registrationsSlice.reducer;