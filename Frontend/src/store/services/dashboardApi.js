import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../api/baseQuery";

export const dashboardApi = createApi({
  reducerPath: "dashboardApi",
  baseQuery: axiosBaseQuery({ baseUrl: "/dashboard" }),
  tagTypes: ["Dashboard"],
  endpoints: (builder) => ({
    getDashboard: builder.query({
      query: () => ({ url: "/", method: "GET" }),
      providesTags: ["Dashboard"],
    }),
  }),
});

export const { useGetDashboardQuery } = dashboardApi;
