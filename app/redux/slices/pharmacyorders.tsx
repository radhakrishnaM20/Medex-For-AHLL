import { createSlice } from '@reduxjs/toolkit';

type batch_item = {
    batch_no: string;
    quanity: number;
};

type product_item = {
    item_name: string;
    item_code: string;
    quantity: number;
    batch_quantity: batch_item[];
};
interface InitialStateModel {
    customerInfo : any;
    products: product_item[];
    productsInFacility: any[];
}

const initialState: InitialStateModel = { customerInfo: {} , products:[], productsInFacility: []};

const pharmacyOrdersSlice = createSlice({
    name: 'Pharmacy orders',
    initialState: initialState,
    reducers: {
        tagUserToOrder(state, action) {
            state.customerInfo = action.payload;
        },
        addProductsToOrder(state, action) {
            state.products = [ ...action.payload ];
        },
        addProductsAvailableInFacility(state, action) {
            state.productsInFacility = [ ...action.payload ];
        },
        clearSlice(state) {
            return { ...state, customerInfo : {}, products: [], };
        }
    },
});
export const { tagUserToOrder, addProductsToOrder, addProductsAvailableInFacility, clearSlice } = pharmacyOrdersSlice.actions;
export default pharmacyOrdersSlice.reducer;
