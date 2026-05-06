import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../api/baseQuery";

// RTK Query API slice for auth endpoints.
// createApi generates hooks automatically: useLoginMutation, useRegisterMutation, etc.
// The reducerPath must be unique — it names the slice in the Redux store.

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: axiosBaseQuery({ baseUrl: "/auth" }),
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (credentials) => ({
        url: "/register",
        method: "POST",
        body: credentials,
      }),
    }),

    login: builder.mutation({
      query: (credentials) => ({
        url: "/login",
        method: "POST",
        body: credentials,
      }),
    }),

    logout: builder.mutation({
      query: () => ({
        url: "/logout",
        method: "POST",
      }),
    }),

    getMe: builder.query({
      query: () => ({ url: "/me", method: "GET" }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetMeQuery,
} = authApi;
