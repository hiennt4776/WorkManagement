import { z as zod } from "zod";
import dayjs from "dayjs";
import { EmployeeCreate } from "@/lib/axios/model/employee";
const departmentSelectionSchema = zod.object({
    id: zod.number(),
    departmentName: zod.string()
})
const roleSelectionSchema = zod.object({
    id: zod.number(),
    roleName: zod.string()
}, {
    required_error: 'Role is required'
})


const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&^])[A-Za-z\d@$!%*#?&^]{6,}$/;


export const employeeCreateSchema = zod.object({
    username: zod.string({ required_error: 'UserName is required.' }),
    password: zod.string({ required_error: 'Password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    repeatPassword: zod.string({ required_error: 'Re-enter password is required.' })
        .regex(passwordRegex, 'Password must be at least 6 characters, include one uppercase letter, one number, and one special character.'),
    role: roleSelectionSchema,
    fullName: zod.string({ required_error: 'Name is required.' }),
    email: zod.string({ required_error: 'Email is required.' }).email('Invalid email format.'),
    address: zod.string({ required_error: 'Address is required.' }),
    phoneNumber: zod.string({ required_error: 'PhoneNumber is required.' })
        .regex(/^(0|\+84)\d{9}$/, 'Invalid phone number format.'),
    jobStatus: zod.string(),
    dateOfBirth: zod.preprocess(
        (val) => dayjs(val as string).format("YYYY-MM-DD"),
        zod.string({ required_error: "Start date is required." })
    ),
    salary: zod.preprocess(
        (val) => Number(val),
        zod.number().min(0, "Salary must be greater than or equal to 0")
    ),
    gender: zod.preprocess(
        (val) => val === "true" || val === true,
        zod.boolean({ required_error: 'Gender is required.' })
    ),
    department: departmentSelectionSchema,
})
    .refine((data) => data.password === data.repeatPassword, {
        message: "Passwords don't match.",
        path: ["repeatPassword"],
    });



export type EmployeeCreateValues = zod.infer<typeof employeeCreateSchema>;

export function transform(employeeCreateValues: EmployeeCreateValues): EmployeeCreate {
    return {
        ...employeeCreateValues,
        departmentId: employeeCreateValues.department.id,
        roleId: employeeCreateValues.role.id,
        dateOfBirth: employeeCreateValues.dateOfBirth,
        gender: employeeCreateValues.gender,
    }

}

export const employeeEditSchema = zod.object({
    id: zod.number(),
    fullName: zod.string({ required_error: 'Name is required.' }),
    email: zod.string({ required_error: 'Email is required.' }),
    phoneNumber: zod.string({ required_error: 'PhoneNumber is required.' }),
    address: zod.string({ required_error: 'Address is required.' }),
    jobStatus: zod.string(),
    dateOfBirth: zod.preprocess((val) => {
        return dayjs(val as string).format("YYYY-MM-DD");
    }, zod.string({ required_error: "Start date is required." }).date()),
    salary: zod.number(),
    gender: zod.boolean({ required_error: 'Gender is required.' }),
    department: departmentSelectionSchema
});
export type EmployeeEditValues = zod.infer<typeof employeeEditSchema>;

export const employeeFilterSchema = zod.object({
    fullName: zod.string().optional(),
    email: zod.string().optional(),
    phoneNumber: zod.string().optional(),
    address: zod.string().optional(),
    jobStatus: zod.string().optional(),
    from: zod.preprocess((val) => {
        const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
        return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
    }, zod.string().nullable()),
    to: zod.preprocess((val) => {
        const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
        return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
    }, zod.string().nullable())
})
export type EmployeeFilterValues = zod.infer<typeof employeeFilterSchema>;




export const employeeEditByUserSchema = zod.object({
    id: zod.number(),
    email: zod.string({ required_error: 'Email is required.' }),
    phoneNumber: zod.string({ required_error: 'PhoneNumber is required.' }),
    address: zod.string({ required_error: 'Address is required.' }),
});
export type EmployeeEditByUserValues = zod.infer<typeof employeeEditByUserSchema>;