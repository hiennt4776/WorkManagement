import axiosInstance from "@/lib/axios/axios";

import {
  Project,
  ProjectDetail,
  ProjectEdit,
  ProjectPage,
  ProjectSearchParameter

} from "@/lib/axios/model/project";
import { handleApiError } from "@/lib/axios/error-handler";
import { toast } from "sonner";

export async function getListProject(page: number, size: number) {
  const response = await axiosInstance.post(`/project/search`, {
    pageNumber: page,
    pageSize: size
  } satisfies ProjectSearchParameter)
  const pagination = JSON.parse(response.headers['x-pagination'] as string)
  return {
    content: response.data,
    pageable: pagination
  } satisfies ProjectPage
}

export async function addProject(project: Project) {
  try {
    const res = await axiosInstance.post('/project', project)
    toast.success('add project success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function editProject(project: ProjectEdit) {
  try {
    const res = await axiosInstance.put(`/project/${project.id}`, project)
    toast.success('edit project success.')
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getProject(projectId: number) {
  try {
    const res = await axiosInstance.get(`/project/${projectId}`)
    return res.data as ProjectDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}




export async function getSearchProject(param: ProjectSearchParameter) {
  try {
    const res = await axiosInstance.post(`/project/getSearch`, param);
    const pagination = JSON.parse(res.headers['x-pagination'] as string)
    return {
      content: res.data,
      pageable: pagination
    } satisfies ProjectPage
  } catch (error) {
    handleApiError(error)
  }
}




export async function getProjectById(projectId: number) {
  try {
    const res = await axiosInstance.get(`/project/${projectId}`)
    return res.data as ProjectDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function deleteProjectById(id: number) {
  try {
    const res = await axiosInstance.delete(`/project/${id}`)
    return res.data as ProjectDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}