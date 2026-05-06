import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "../../api/baseQuery";

// RTK Query API slice for project endpoints.
//
// Cache invalidation strategy:
// - GET endpoints use providesTags so RTK Query knows what data they supply.
// - Mutation endpoints use invalidatesTags to tell RTK Query which cached data
//   is now stale and should be re-fetched automatically.
//
// Example: after createProject mutation, the Projects list tag is invalidated,
// so useGetProjectsQuery re-fetches without the developer doing anything manually.

export const projectApi = createApi({
  reducerPath: "projectApi",
  baseQuery: axiosBaseQuery({ baseUrl: "/projects" }),
  tagTypes: ["Projects", "Project"],
  endpoints: (builder) => ({
    getProjects: builder.query({
      query: () => ({ url: "/", method: "GET" }),
      providesTags: ["Projects"],
    }),

    getProjectById: builder.query({
      query: (id) => ({ url: `/${id}`, method: "GET" }),
      providesTags: (result, error, id) => [{ type: "Project", id }],
    }),

    createProject: builder.mutation({
      query: (body) => ({ url: "/", method: "POST", body }),
      invalidatesTags: ["Projects"],
    }),

    updateProject: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/${id}`, method: "PATCH", body }),
      invalidatesTags: (result, error, { id }) => [
        "Projects",
        { type: "Project", id },
      ],
    }),

    deleteProject: builder.mutation({
      query: (id) => ({ url: `/${id}`, method: "DELETE" }),
      invalidatesTags: ["Projects"],
    }),

    addMember: builder.mutation({
      query: ({ projectId, userId }) => ({
        url: `/${projectId}/members`,
        method: "POST",
        body: { userId },
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: "Project", id: projectId },
      ],
    }),

    removeMember: builder.mutation({
      query: ({ projectId, userId }) => ({
        url: `/${projectId}/members/${userId}`,
        method: "DELETE",
      }),
      invalidatesTags: (result, error, { projectId }) => [
        { type: "Project", id: projectId },
      ],
    }),
  }),
});

export const {
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useAddMemberMutation,
  useRemoveMemberMutation,
} = projectApi;
