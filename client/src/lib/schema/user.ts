import { z as zod } from "zod";
import dayjs from "dayjs";
import { EmployeeCreate } from "@/lib/axios/model/employee";
import { User, UserInfo, UserDTO, UserCreate, PasswordChange } from "@/lib/axios/model/user";
const roleSelectionSchema = zod.object({
    id: zod.number(),
    roleName: zod.string()
}, {
    required_error: 'Role is required'
})


const employeeSelectionSchema = zod.object({
    id: zod.number().optional(),
    fullName: zod.string()
}, {
    required_error: 'Employee is required'
})
const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&^])[A-Za-z\d@$!%*#?&^]{6,}$/;



export const userCreateSchema = zod.object({
    username: zod.string({ required_error: 'UserName is required.' }),
    password: zod.string({ required_error: 'Password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    repeatPassword: zod.string({ required_error: 'Re-enter password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    employee: employeeSelectionSchema,
    role: roleSelectionSchema,
    isLocked: zod.boolean().default(false),
    reasonLock: zod.string().optional(),
}).refine((data) => data.password === data.repeatPassword, {
    message: "Passwords don't match.",
    path: ["repeatPassword"],
});
export function transform(userCreateValues: UserCreateValues): UserCreate {
    return {
        ...userCreateValues,
        employeeId: userCreateValues.employee.id,
        roleId: userCreateValues.role.id,
        isLocked: userCreateValues.isLocked,
        reasonLock: userCreateValues.reasonLock
    }
}
export type UserCreateValues = zod.infer<typeof userCreateSchema>;

export const userEditSchema = zod.object({
    id: zod.number(),
    role: roleSelectionSchema,
    isLocked: zod.boolean().default(false),
    reasonLock: zod.string().optional(),
});
export type UserEditValues = zod.infer<typeof userEditSchema>;

export const userFilterSchema = zod.object({
    username: zod.string().optional(),
    role: zod.string().optional(),
    isLocked: zod.string().optional(),
})
export type UserFilterValues = zod.infer<typeof userFilterSchema>;



export const userSchemaEdit = zod.object({
    id: zod.number(),
    role: roleSelectionSchema,
    isLocked: zod.boolean().default(false),
    reasonLock: zod.string().optional(),
});
export type UserValueEdit = zod.infer<typeof userSchemaEdit>;

//
export const userSchemaResetPassword = zod.object({
    id: zod.number(),
    newPassword: zod.string({ required_error: 'Password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    repeatNewPassword: zod.string({ required_error: 'Re-enter password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
}).refine((data) => data.newPassword === data.repeatNewPassword, {
    message: "Passwords don't match.",
    path: ["repeatPassword"],
});
export type UserValueResetPassword = zod.infer<typeof userSchemaResetPassword>;
//
export const userSchemaChangePassword = zod.object({
    oldPassword: zod.string({ required_error: 'Old Password is required.' }),
    newPassword: zod.string({ required_error: 'Password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    repeatNewPassword: zod.string({ required_error: 'Re-enter password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
}).refine((data) => data.newPassword === data.repeatNewPassword, {
    message: "Passwords don't match.",
    path: ["repeatPassword"],
});
export type UserSchemaChangePassword = zod.infer<typeof userSchemaChangePassword>;

export function toUser(userValues: UserSchemaChangePassword): PasswordChange {
    return {
        ...userValues,
        oldPassword: userValues.oldPassword,
        newPassword: userValues.newPassword,
        repeatNewPassword: userValues.repeatNewPassword
    }
}
