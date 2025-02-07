import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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
    approvalInfo: any;
    cancelOrder: any;
    productsInFacility: any[];
    selectedLineItems: string[];
    referralDoctors: any[];
    agreeementsList: any[];
    activeOrder: any;
    activeDiscount: any;
    referredDoctor: any
}

const initialState: InitialStateModel = { referredDoctor: {}, agreeementsList: [], customerInfo: {}, approvalInfo: {}, products:[], cancelOrder: {}, productsInFacility: [], referralDoctors: [], selectedLineItems: [], activeOrder: {}, activeDiscount: {}};

const pharmacyOrdersSlice = createSlice({
    name: 'Pharmacy orders',
    initialState: initialState,
    reducers: {
        tagUserToOrder(state, action: PayloadAction<any>) {
            state.customerInfo = action.payload;
        },
        tagDoctorToOrder(state, action: PayloadAction<any>) {
            state.referredDoctor = action.payload;
        },
        addAgreementsList(state, action: PayloadAction<any>) {
            state.agreeementsList = [ ...action.payload ];
        },
        addProductsToOrder(state, action: PayloadAction<any>) {
            state.products = [ ...action.payload ];
        },
        addActiveCancelOrder(state, action: PayloadAction<any>) {
            state.cancelOrder = { ...action.payload };
        },
        addProductsAvailableInFacility(state, action: PayloadAction<any>) {
            state.productsInFacility = [ ...action.payload ];
        },
        addSelectedLineItems(state, action: PayloadAction<any>) {
            state.selectedLineItems = [ ...action.payload ];
        },
        addActiveOrder(state, action: PayloadAction<any>) {
            state.activeOrder = { ...action.payload };
        },
        addReferralDoctorsList(state, action: PayloadAction<any>){
            state.referralDoctors = { ...action.payload };
        },
        addDiscountToOrder(state, action: PayloadAction<any>) {
            state.activeDiscount = { ...action.payload };
        },
        addApprovalInfoToOrder(state, action: PayloadAction<any>) {
            state.approvalInfo = { ...action.payload };
        },
        clearSlice(state) {
            return { ...state, activeDiscount: {}, agreeementsList: [], customerInfo : {}, approvalInfo: {}, cancelOrder: {}, products: [], selectedLineItems: [], activeOrder: {} };
        }
    },
});
export const { tagDoctorToOrder, tagUserToOrder, addAgreementsList,  addDiscountToOrder, addApprovalInfoToOrder, addProductsToOrder, addActiveCancelOrder, addProductsAvailableInFacility, addSelectedLineItems, addActiveOrder, addReferralDoctorsList, clearSlice } = pharmacyOrdersSlice.actions;
export default pharmacyOrdersSlice.reducer;
