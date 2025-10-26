import axiosInstance from "@/lib/axios/axios";
import { Employee, EmployeePage, EmployeeEdit, EmployeeDetail, EmployeeSearchParameter, EmployeeCreate, EmployeeEditByUser } from "@/lib/axios/model/employee";
import { handleApiError } from "@/lib/axios/error-handler";
import { toast } from "sonner";

export async function getListEmployee(page: number, size: number) {
  const response = await axiosInstance.get(`/employee?page=${page}&size=${size}`)
  return response.data as Employee[]
}

export async function getAllEmployee() {
  const response = await axiosInstance.get(`/employee/getAllEmployee`)
  return response.data as Employee[]
}
export async function getAllEmployeeByRole(role: string) {
  const response = await axiosInstance.get(`/employee/getAllEmployeeByRole/${role}`)
  return response.data as Employee[]
}

export async function getSearchEmployee(param: EmployeeSearchParameter) {
  try {
    const res = await axiosInstance.post(`/employee/getSearch`, param);
    const pagination = JSON.parse(res.headers['x-pagination'] as string)
    return {
      content: res.data,
      pageable: pagination
    } satisfies EmployeePage
  } catch (error) {
    toast.error('error.')
    handleApiError(error)
  }
}
export async function getEmployeeById(employeeId: number) {
  try {
    const res = await axiosInstance.get(`/employee/getEmployeeById/${employeeId}`)
    return res.data as EmployeeDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getEmployeeByUserId(userId: number) {
  try {
    const res = await axiosInstance.get(`/employee/getEmployeeByUserId/${userId}`)
    return res.data as EmployeeDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function addEmployee(employee: EmployeeCreate) {
  try {
    const res = await axiosInstance.post('/employee', employee)
    toast.success('add employee success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function editEmployee(employee: EmployeeEdit) {
  try {
    const res = await axiosInstance.put(`/employee/${employee.id}`, employee)
    toast.success('edit employee success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function editEmployeeByUserId(employee: EmployeeEditByUser) {
  try {
    const res = await axiosInstance.put(`/employee/editEmployeeByUserId/${employee.id}`, employee)

    toast.success('update employee success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}



export async function deleteEmployeeById(id: number) {


  try {
    const res = await axiosInstance.delete(`/employee/${id}`)
    toast.success('delete employee success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }


}