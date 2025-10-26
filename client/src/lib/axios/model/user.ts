import { Page, SearchParameter } from "@/lib/axios/model/pagination";
import { Employee } from "@/lib/axios/model/employee";
import { Role } from "@/lib/axios/model/role";

export interface User {
  id: string
  username: string
  fullname: string
  roles: UserRole[]
  [key: string]: unknown;
}

export interface UserDTO {
  username: string
  password: string
  employeeId?: number
  roleId?: number
  isLocked?: boolean
  reasonLock?: string

}

export interface UserInfo {
  id: number
  username: string
  employee: Employee
  role: Role
  isLocked: boolean
  reasonLock?: string

}

export interface UserInfoPage extends Page<UserInfo> {
}

export interface PasswordChange {
  oldPassword: string
  newPassword: string
  repeatNewPassword: string
}

export interface UserCreate {
  username: string
  password: string
  employeeId?: number
  roleId: number
  isLocked: boolean
  reasonLock?: string
}

export interface UserEdit {
  id: number
  roleId: number
  isLocked: boolean
  reasonLock?: string
}


export interface UserResetPassword {
  id: number
  newPassword: string
  repeatNewPassword: string
}

export interface UserSearchParameter extends UserParameter {
  from?: string
  to?: string
  role?: UserRoleValue
}


export interface UserParameter extends SearchParameter {
  username?: string
  role?: UserRoleValue
  isLocked?: UserLockValue
}

export const UserQueries = {
  username: 'q1',
  role: 'q2',
  isLocked: 'q3',
  pageNumber: 'p1'
}


export type UserRole = "ADMIN" | "DIRECTOR" | "MANAGER" | "STAFF";
export type UserLock = "0" | "1";
export const UserRoleValueOptions = [
  { value: "ADMIN", label: "ADMIN" },
  { value: "DIRECTOR", label: "DIRECTOR" },
  { value: "MANAGER", label: "MANAGER" },
  { value: "STAFF", label: "STAFF" }
];

export const UserLockValueOptions = [
  { value: "0", label: "UnLock" },
  { value: "1", label: "Lock" }
];

export type UserRoleValue = "TO_DO"
  | "ADMIN"
  | "DIRECTOR"
  | "MANAGER"
  | "STAFF";

export type UserLockValue = "0"
  | "1";

export interface LockUser {
  id?: number
  reasonLock?: string

}
