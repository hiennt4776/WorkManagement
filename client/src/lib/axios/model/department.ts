import { Page, SearchParameter } from "@/lib/axios/model/pagination";

export interface Department {
  id: number
  departmentName: string
  createDate: string
  updateDate: string
  delete?: boolean
}

export interface DepartmentPage extends Page<Department> {

}

export interface DepartmentSearchParameter extends SearchParameter {
}

export interface DepartmentCreation {
  departmentName: string
}
export interface DepartmentEdit {
  id: number
  departmentName: string
}