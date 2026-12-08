import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import api from "../api/axios";

interface IAuth {
  isAuthenticated: boolean;
  userId: number | null;
  userName: string | null;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
}

export const checkAuth = createAsyncThunk(
  "auth/checkAuth",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/auth/me");
      return res.data;
    } catch (error) {
      return rejectWithValue("Not authenticated");
    }
  },
);

const initialValue: IAuth = {
  isAuthenticated: false,
  userName: null,
  userId: null,
  email: null,
  firstName: null,
  lastName: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState: initialValue,
  reducers: {
    login(state, action: PayloadAction<IAuth>) {
      state.email = action.payload.email;
      state.userName = action.payload.userName;
      state.userId = action.payload.userId;
      state.firstName = action.payload.firstName;
      state.lastName = action.payload.lastName;
      state.isAuthenticated = true;
    },
    logout(state) {
      state.email = null;
      state.userId = null;
      state.userName = null;
      state.firstName = null;
      state.lastName = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(
      checkAuth.fulfilled,
      (state, action: PayloadAction<IAuth>) => {
        state.email = action.payload.email;
        state.userId = action.payload.userId;
        state.userName = action.payload.userName;
        state.firstName = action.payload.firstName;
        state.lastName = action.payload.lastName;
        state.isAuthenticated = true;
      },
    );
    builder.addCase(checkAuth.rejected, (state, action) => {
      state.email = null;
      state.isAuthenticated = false;
      state.userId = null;
      state.userName = null;
      state.firstName = null;
      state.lastName = null;
    });
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
