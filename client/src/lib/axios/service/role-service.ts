import axiosInstance from "@/lib/axios/axios";
import { Role } from "@/lib/axios/model/role";
import { handleApiError } from "@/lib/axios/error-handler";

export async function getListRole() {
  const response = await axiosInstance.get(`/Role/GetRoles`)
  return response.data as Role[]
}
