import { Page, SearchParameter } from "@/lib/axios/model/pagination";
import { Department } from "./department";

export interface Employee {
  id?: number
  username: string
  password: string
  roleId: number
  fullName: string
  email: string
  phoneNumber: string

  address: string

  jobStatus: string
  dateOfBirth: string
  salary: number
  departmentId?: number
}

export interface EmployeeDetail {
  id: number
  fullName: string
  email: string
  phoneNumber: string

  address: string

  jobStatus: string
  dateOfBirth: string
  salary?: number
  departmentId?: number
  department: Department
  gender: boolean
}


export interface EmployeeCreate {
  username: string
  password: string
  roleId: number
  fullName: string
  email: string
  phoneNumber: string

  address: string

  jobStatus: string
  dateOfBirth: string
  salary: number
  departmentId: number
  gender: boolean
}

export interface EmployeeEdit {
  id?: number
  fullName: string
  email: string
  phoneNumber: string

  address: string

  jobStatus: string
  dateOfBirth: string
  salary: number
  departmentId: number
  gender: boolean
}

export interface EmployeeEditByUser {
  id?: number
  email: string
  phoneNumber: string
  address: string
}

export interface EmployeeUpdatePasswordByUser {
  id?: number
  password: string
}

export interface EmployeeView extends Employee {
  id: number
}

export interface EmployeePage extends Page<EmployeeDetail> {
}

export interface EmployeeSearchParameter extends SearchParameter {
  fullName?: string
  email?: string
  address?: string
  phoneNumber?: string
  jobStatus?: string
  from?: string
  to?: string
}

export const statusMap: Record<EmployeesJobStatusValue, { label: string, color: "success" | "default" | "warning" | "error" }> = {
  "ACTIVE": { label: 'active', color: 'success' },
  "INACTIVE": { label: 'inactive', color: 'default' },
  "ON_LEAVE": { label: 'on leave', color: 'warning' },
  "TERMINATED": { label: 'terminated', color: 'error' },
} as const;



export type EmployeesJobStatusValue = "ACTIVE"
  | "INACTIVE"
  | "ON_LEAVE"
  | "TERMINATED";

export const EmployeesJobStatusValueOptions = [
  { value: "ACTIVE", label: "active" },
  { value: "INACTIVE", label: "inactive" },
  { value: "ON_LEAVE", label: "on leave" },
  { value: "TERMINATED", label: "terminated" }
];




export const EmployeeQueries = {
  fullName: 'q1',
  email: 'q2',
  address: 'q3',
  phoneNumber: 'q4',
  jobStatus: 'q5',
  department: 'q6',
  from: 'q7',
  to: 'q8',
  pageNumber: 'p1'
}

