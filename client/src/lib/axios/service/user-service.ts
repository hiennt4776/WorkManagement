import axiosInstance from "@/lib/axios/axios";
import { User, UserCreate, UserEdit, UserInfo, UserInfoPage, PasswordChange, UserResetPassword, LockUser, UserSearchParameter } from "@/lib/axios/model/user";
import { handleApiError } from "@/lib/axios/error-handler";
import { toast } from "sonner";




export async function getListUser(page: number, size: number) {
    const response = await axiosInstance.post(`/user/search`, {
        pageNumber: page,
        pageSize: size
    } satisfies UserSearchParameter)
    const pagination = JSON.parse(response.headers['x-pagination'] as string)
    return {
        content: response.data,
        pageable: pagination
    } satisfies UserInfoPage
}

export async function getSearchUser(param: UserSearchParameter) {
    try {
        const res = await axiosInstance.post(`/user/getSearch`, param);
        const pagination = JSON.parse(res.headers['x-pagination'] as string)
        return {
            content: res.data,
            pageable: pagination
        } satisfies UserInfoPage
    } catch (error) {
        handleApiError(error)
    }
}

export async function getInfoUserById(id: number) {
    try {
        const res = await axiosInstance.get(`/user/getInfoUserById/${id}`)
        return res.data as UserInfo
    } catch (err: unknown) {
        handleApiError(err)
    }
}


export async function addUser(user: UserCreate) {
    try {
        const res = await axiosInstance.post('/user', user)
        toast.success('add user success.')
        return res
    } catch (err: unknown) {
        handleApiError(err)
    }
}

export async function editUser(user: UserEdit) {
    try {
        const res = await axiosInstance.put(`/user/${user.id}`, user)
        toast.success('update user success.')
        return res
    } catch (err: unknown) {
        handleApiError(err)
    }

}

export async function resetPassword(userResetPassword: UserResetPassword) {
    try {

        const res = await axiosInstance.put(`/user/resetPassword/${userResetPassword.id}`, userResetPassword)
        toast.success('reset Password success.')
        return res
    } catch (err: unknown) {
        handleApiError(err)
    }
}

export async function changePassword(user: PasswordChange) {
    try {
        const res = await axiosInstance.put(`/user/changePassword`, user)

        toast.success('change Password success.')
        return res
    } catch (err: unknown) {
        handleApiError(err)
    }
}

export async function lockUser(userlock: LockUser) {
    try {
        const res = await axiosInstance.put(`/user/lockuser/${userlock.id}`, userlock)
        toast.success('Account locked.')
        return res
    } catch (err) {
        handleApiError(err)
    }
}

export async function unLockUser(userlock: LockUser) {
    try {
        const res = await axiosInstance.put(`/user/unlockuser/${userlock.id}`)
        toast.success('Account unlocked.')
        return res
    } catch (err) {
        handleApiError(err)
    }
}


export async function deleteUserById(id: number) {
    await axiosInstance.delete(`/user/${id}`)
}

