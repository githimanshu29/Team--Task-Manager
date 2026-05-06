import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../api/baseQuery";

export const taskApi = createApi({
  reducerPath: "taskApi",
  baseQuery: axiosBaseQuery({ baseUrl: "/tasks" }),
  tagTypes: ["Tasks", "Task", "MyTasks", "Dashboard"],
  endpoints: (builder) => ({
    getTasks: builder.query({
      query: (params) => ({ url: "/", method: "GET", params }),
      providesTags: ["Tasks"],
    }),

    getMyTasks: builder.query({
      query: () => ({ url: "/my", method: "GET" }),
      providesTags: ["MyTasks"],
    }),

    getTaskById: builder.query({
      query: (id) => ({ url: `/${id}`, method: "GET" }),
      providesTags: (result, error, id) => [{ type: "Task", id }],
    }),

    createTask: builder.mutation({
      query: (body) => ({ url: "/", method: "POST", body }),
      invalidatesTags: ["Tasks", "MyTasks", "Dashboard"],
    }),

    updateTask: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/${id}`, method: "PATCH", body }),
      invalidatesTags: (result, error, { id }) => [
        "Tasks",
        "MyTasks",
        "Dashboard",
        { type: "Task", id },
      ],
    }),

    deleteTask: builder.mutation({
      query: (id) => ({ url: `/${id}`, method: "DELETE" }),
      invalidatesTags: ["Tasks", "MyTasks", "Dashboard"],
    }),
  }),
});

export const {
  useGetTasksQuery,
  useGetMyTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
} = taskApi;
