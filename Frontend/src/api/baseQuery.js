import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import axiosInstance from "../api/axiosInstance";

// RTK Query needs a baseQuery function that makes the actual HTTP call.
// The default fetchBaseQuery uses the native fetch API.
// We wrap our axiosInstance instead so all interceptors (token inject, 401 refresh)
// work automatically for RTK Query calls too.

const axiosBaseQuery =
  ({ baseUrl } = { baseUrl: "" }) =>
  async ({ url, method, body, params }) => {
    try {
      const result = await axiosInstance({
        url: baseUrl + url,
        method,
        data: body,
        params,
      });
      return { data: result.data };
    } catch (axiosError) {
      return {
        error: {
          status: axiosError.response?.status,
          data: axiosError.response?.data || axiosError.message,
        },
      };
    }
  };

export default axiosBaseQuery;
