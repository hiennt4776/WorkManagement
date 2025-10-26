import axiosInstance from "@/lib/axios/axios";
import { handleApiError } from "@/lib/axios/error-handler";
import { toast } from "sonner";
import { Department, DepartmentCreation, DepartmentEdit, DepartmentPage, DepartmentSearchParameter } from "@/lib/axios/model/department";


export async function getListDepartments(page: number, size: number) {
  const response = await axiosInstance.post(`/department/search`, {
    pageNumber: page,
    pageSize: size
  } satisfies DepartmentSearchParameter)
  const pagination = JSON.parse(response.headers['x-pagination'] as string)
  return {
    content: response.data,
    pageable: pagination
  } satisfies DepartmentPage
}

export async function addDepartment(input: DepartmentCreation) {
  await axiosInstance.post(`/department`, input)
}

export async function updateDepartment(input: DepartmentEdit) {
  await axiosInstance.put(`/department/${input.id}`, input)
}
export async function deleteDepartment(input: Department) {

  try {
    const res = await axiosInstance.delete(`/department/${input.id}`)
    toast.success('delete department success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }


}
export async function getListDepartmentByName(name: string) {
  const response = await axiosInstance.get(`/department/search?name=${name}`)
  return response.data as Department[]
}

export async function getListDepartmentById(id: number) {
  const response = await axiosInstance.get(`/department/${id}`)
  return response.data as Department
}

export async function getAllDepartments() {
  const response = await axiosInstance.get(`/department/getAllDepartments`)
  return response.data as Department[]
}