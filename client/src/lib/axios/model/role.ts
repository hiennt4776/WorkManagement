import { Page } from "@/lib/axios/model/pagination";
import { SearchParameter } from "@/lib/axios/model/pagination";

export interface Role {
  id: number
  roleName: string

}

export interface RolePage extends Page<Role> {
}

export interface RoleSearchParameter extends SearchParameter {
}
