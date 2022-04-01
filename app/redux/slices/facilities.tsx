import { createSlice } from '@reduxjs/toolkit';
interface InitialStateModel {
    [key: string] : any
}

const initialState: InitialStateModel[] = [];

const facilitiesSlice = createSlice({
    name: 'Facilities',
    initialState: initialState,
    reducers: {
        storeFacilities: (state, action) => action.payload
    },
});
export const { storeFacilities } = facilitiesSlice.actions;
export default facilitiesSlice.reducer;