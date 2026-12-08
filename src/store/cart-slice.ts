import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import api from "../api/axios";

interface ICartItems {
  totalItems: number;
  total: number;
  shippingCharge: number;
  tax?: number;
  subtotal: number;
}

const initialValue: ICartItems = {
  totalItems: 0,
  total: 0,
  shippingCharge: 0,
  tax: 0,
  subtotal: 0,
};

export const getCartDetails = createAsyncThunk(
  "cart/details",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/cart");
      return res.data;
    } catch (error) {
      return rejectWithValue(error);
    }
  },
);

const cartSlice = createSlice({
  name: "cart",
  initialState: initialValue,
  reducers: {
    addItem(state, action: PayloadAction<ICartItems>) {
      state.shippingCharge = action.payload.shippingCharge;
      state.totalItems = action.payload.totalItems;
      state.total = action.payload.total;
      state.subtotal = action.payload.subtotal;
      state.tax = action.payload.tax;
    },
    removeItem(state, action) {
      // const idx = state.items.findIndex(
      //   (item) => item.id === action.payload.id,
      // );
      // if (idx === -1) return;
      // state.totalItems -= 1;
      // state.totalValue -= state.items[idx].price;
      // state.shippingCharge =
      //   state.totalValue === 0 ? null : state.totalValue < 500 ? 20 : null;
      // if (state.items[idx].quantity > 1) {
      //   state.items[idx] = {
      //     ...state.items[idx],
      //     quantity: state.items[idx].quantity - 1,
      //   };
      // } else {
      //   state.items = state.items.filter(
      //     (item) => item.id !== action.payload.id,
      //   );
      // }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      getCartDetails.fulfilled,
      (state, action: PayloadAction<ICartItems>) => {
        state.shippingCharge = action.payload.shippingCharge;
        state.totalItems = action.payload.totalItems;
        state.total = action.payload.total;
        state.subtotal = action.payload.subtotal;
        state.tax = action.payload.tax;
      },
    );
    builder.addCase(getCartDetails.rejected, (state, action) => {
      state.shippingCharge = 0;
      state.subtotal = 0;
      state.tax = 0;
      state.total = 0;
      state.totalItems = 0;
    });
  },
});

export const { addItem, removeItem } = cartSlice.actions;
export default cartSlice.reducer;
