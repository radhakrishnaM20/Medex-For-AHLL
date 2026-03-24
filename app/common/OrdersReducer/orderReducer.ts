import { OrderAction, OrderState } from "../../schemaFiles/orders/order.types";


export const orderReducer = (state: OrderState, action: OrderAction): OrderState => {
  switch (action.type) {
    case 'SET_ORDER_DATA':
      return { ...state, ...action.payload };

    case 'ADD_ITEM':
      return {
        ...state,
        tableItemData: [...state.tableItemData, action.payload],
      };

    case 'UPDATE_ITEM': {
      const updated = [...state.tableItemData];
      updated[action.payload.index] = {
        ...updated[action.payload.index],
        ...action.payload.data,
      };
      return { ...state, tableItemData: updated };
    }

    case 'REMOVE_ITEM':
      return {
        ...state,
        tableItemData: state.tableItemData.filter(
          (item) =>
            !(
              item.itemId === action.payload.itemId &&
              item.rateCardInfo?.rateCardId === action.payload.rateCardId
            )
        ),
      };

    case 'APPLY_DISCOUNT':
      return {
        ...state,
        discountInfo: action.payload,
      };

    case 'RESET_DISCOUNT':
      return {
        ...state,
        discountInfo: {},
      };

    case 'SYNC_MAPPED_ITEMS':
      return {
        ...state,
        mappedItems: action.payload,
        tableItemData: action.payload, // 🔥 single source sync
      };

    case 'SET_APPROVALS':
      return {
        ...state,
        approvals: action.payload,
      };

    default:
      return state;
  }
};