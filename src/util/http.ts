import api from "../api/axios";
import type { CheckoutFormData } from "../pages/Checkout";

export interface ICartItemDetail {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  thumbnail: string;
  quantity: number;
}

export interface IAddCartRes {
  items: ICartItemDetail[];
  totalItems: number;
  subtotal: number;
  shippingCharge: number;
  tax: number;
  total: number;
}

interface IOrderDetailItem {
  productId: number;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
}

export type OrderStatus = "PENDING" | "IN_PROGRESS" | "SHIPPED" | "DELIVERED" | "CANCELLED";

export interface IOrderDetail {
  id: number;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  total: number;
  title: string;
  extraItems: number;
  subtotal: number;
  shippingCharge: number;
  tax: number;
  delivery: string;
  shipping: {
    email: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    postal: number;
  };
  items: IOrderDetailItem[];
}

export async function fetchFrontPageData() {
  try {
    const res = await api.get("/products/front-page");
    return res.data;
  } catch (error) {
    console.log("Something went wrong");
  }
}

type Category = "all" | "groceries" | "smartphones";

export async function fetchBestSellers(cat: Category, skip?: number) {
  let url = "/products?category=";

  if (cat === "groceries") url += "groceries";
  else if (cat === "smartphones") url += "smartphones";
  else url += "all";
  url += `&limit=10&skip=${skip ?? 0}`;
  // console.log(url);

  try {
    const res = await api.get(url);
    return res.data;
  } catch (error) {
    console.log(error);
    throw new Error("Something went wrong");
  }
}

export async function fetchProductById(id: string) {
  try {
    const res = await api.get(`/products/${id}`);
    return res.data;
  } catch (error) {
    console.log(error);
  }
}

export async function addItemsToCart(
  productId: number,
  quantity: number,
): Promise<IAddCartRes> {
  try {
    const res = await api.post<IAddCartRes>("/cart/items", {
      productId,
      quantity,
    });
    return res.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export async function patchItemsInCart(
  productId: number,
  quantity: number,
): Promise<IAddCartRes> {
  try {
    const res = await api.patch<IAddCartRes>(`/cart/items/${productId}`, {
      quantity,
    });
    return res.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
}

export async function fetchCartItems(): Promise<IAddCartRes> {
  try {
    const res = await api.get<IAddCartRes>("/cart");
    return res.data;
  } catch (error) {
    throw error;
  }
}
export async function checkout(data: CheckoutFormData) {
  try {
    const res = await api.post("/cart/checkout", {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      address: data.address,
      city: data.city,
      postal: data.postal,
      delivery: data.delivery,
      card: data.card,
      expiry: data.expiry,
      cvc: data.cvc,
      cardName: data.cardName,
    });
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function fetchOrders() {
  try {
    const res = await api.get("/orders");
    return res.data;
  } catch (error) {
    throw error;
  }
}

export async function fetchOrderById(orderId: string): Promise<IOrderDetail> {
  try {
    const res = await api.get(`/orders/${orderId}`);
    return res.data;
  } catch (error) {
    throw error;
  }
}

export interface IUser {
  userId: number;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  dateOfBirth: string | null;
  country: string | null;
  hasAvatar: boolean;
}

export interface ICountry {
  code: string;
  name: string;
}

export type ProfilePatch = Partial<
  Pick<IUser, "firstName" | "lastName" | "phone" | "dateOfBirth" | "country">
>;

export const AVATAR_URL = `${api.defaults.baseURL}/auth/me/avatar`;

export async function fetchMe(): Promise<IUser> {
  const res = await api.get<IUser>("/auth/me");
  return res.data;
}

export async function fetchCountries(): Promise<ICountry[]> {
  const res = await api.get<ICountry[]>("/countries");
  return res.data;
}

export async function updateProfile(patch: ProfilePatch): Promise<IUser> {
  const res = await api.patch<IUser>("/auth/me", patch);
  return res.data;
}

export async function uploadAvatar(image: string): Promise<IUser> {
  const res = await api.put<IUser>("/auth/me/avatar", { image });
  return res.data;
}

export async function removeAvatar(): Promise<IUser> {
  const res = await api.delete<IUser>("/auth/me/avatar");
  return res.data;
}

export function getApiError(error: unknown): { code: string; message: string } {
  const e = (error as { response?: { data?: { error?: { code?: string; message?: string } } } })
    ?.response?.data?.error;
  if (e?.code) return { code: e.code, message: e.message ?? "Something went wrong. Please try again." };
  return { code: "NETWORK_ERROR", message: "Something went wrong. Please try again." };
}
