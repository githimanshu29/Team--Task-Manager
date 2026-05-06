import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../api/baseQuery";

export const userApi = createApi({
  reducerPath: "userApi",
  baseQuery: axiosBaseQuery({ baseUrl: "/users" }),
  tagTypes: ["Users", "User"],
  endpoints: (builder) => ({
    getUsers: builder.query({
      query: () => ({ url: "/", method: "GET" }),
      providesTags: ["Users"],
    }),

    createUser: builder.mutation({
      query: (body) => ({ url: "/", method: "POST", body }),
      invalidatesTags: ["Users"],
    }),

    getUserById: builder.query({
      query: (id) => ({ url: `/${id}`, method: "GET" }),
      providesTags: (result, error, id) => [{ type: "User", id }],
    }),

    updateUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/${id}/role`,
        method: "PATCH",
        body: { role },
      }),
      invalidatesTags: (result, error, { id }) => [
        "Users",
        { type: "User", id },
      ],
    }),

    deleteUser: builder.mutation({
      query: (id) => ({ url: `/${id}`, method: "DELETE" }),
      invalidatesTags: ["Users"],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserRoleMutation,
  useDeleteUserMutation,
} = userApi;
