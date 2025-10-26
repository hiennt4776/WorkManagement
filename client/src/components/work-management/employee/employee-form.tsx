'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import { Controller, useForm } from 'react-hook-form';
import { getListRole } from "@/lib/axios/service/role-service";
import { getAllDepartments } from "@/lib/axios/service/department-service";
import Grid from "@mui/material/Grid";
import { addEmployee } from "@/lib/axios/service/employee-service";
import { Radio, RadioGroup, FormControlLabel } from '@mui/material';
import { Autocomplete, AutocompleteRenderInputParams, createFilterOptions, TextField } from "@mui/material";
import InputAdornment from "@mui/material/InputAdornment";
import { DatePicker } from "@mui/x-date-pickers";;
import { Role } from "@/lib/axios/model/role";
import { Department } from "@/lib/axios/model/department";
import { EmployeesJobStatusValueOptions } from "@/lib/axios/model/employee";
import { employeeCreateSchema, EmployeeCreateValues, transform } from "@/lib/schema/employee";
import { Eye, EyeClosed } from "@phosphor-icons/react";
import { handleApiError } from "@/lib/axios/error-handler";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import dayjs from 'dayjs';
import { icons } from "@/components/work-management/layout/icons";

const DeleteIcon = icons.delete

export function EmployeeForm(props: {
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [showPassword, setShowPassword] = React.useState(false);
    const [showRepeatPassword, setShowRepeatPassword] = React.useState<boolean>(false);

    const toggleRepeatPass = () => {
        setShowRepeatPassword(cur => !cur);
    }

    const handleClickShowPassword = () => {
        setShowPassword((show) => !show)
    };

    useEffect(() => {
        getAllDepartments()
            .then((data) => {
                setDepartments(data)
            })
            .catch(handleApiError)
        getListRole()
            .then((data) => {
                setRoles(data)
            })
            .catch(handleApiError)
    }, [])


    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors }
    } = useForm<EmployeeCreateValues>({
        defaultValues: {
            gender: true, // Mặc định là Male
        },
        resolver: zodResolver(employeeCreateSchema),
    });

    const onSubmit = React.useCallback(
        async (values: EmployeeCreateValues) => {
            try {
                setIsPending(true);
                console.log("Submit values:", transform(values));
                await addEmployee(transform(values));
                afterSubmit();
            } catch (err) {
                handleApiError(err);
            } finally {
                setIsPending(false);
            }
        },
        [afterSubmit]
    );

    const onInvalid = (errors: any) => {
        console.warn("Validation failed:", errors);
    };

    return (
        <Stack spacing={4}>
            <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
                <Grid container spacing={2}>
                    <Grid item md={9} xs={12}>
                        <Controller
                            control={control}
                            name="fullName"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.fullName)} fullWidth>
                                    <InputLabel>Employee Name</InputLabel>
                                    <OutlinedInput {...field} label="Employee Name"
                                        value={field.value}
                                    />
                                    {errors.fullName ? <FormHelperText>{errors.fullName.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={3} xs={12}>
                        <Controller
                            control={control}
                            name="gender"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.gender)} fullWidth>
                                    <InputLabel shrink>Gender</InputLabel>
                                    <RadioGroup
                                        row
                                        {...field}
                                        value={field.value} // Luôn sync với form
                                        onChange={(e) => field.onChange(e.target.value === "true")}
                                    >
                                        <FormControlLabel value={true} control={<Radio />} label="Male" />
                                        <FormControlLabel value={false} control={<Radio />} label="Female" />
                                    </RadioGroup>
                                    {errors.gender && <FormHelperText>{errors.gender.message}</FormHelperText>}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="dateOfBirth"

                            render={({ field }) => (
                                <FormControl error={Boolean(errors.dateOfBirth)} fullWidth>
                                    <DatePicker
                                        {...field}
                                        format="YYYY-MM-DD"
                                        label="Date Of Birth"
                                        value={field.value ? dayjs(field.value) : dayjs()} // Chuyển thành dayjs object
                                    />
                                    {errors.dateOfBirth ? (
                                        <FormHelperText>{errors.dateOfBirth.message!}</FormHelperText>
                                    ) : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="email"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.email)} fullWidth>
                                    <InputLabel>email</InputLabel>
                                    <OutlinedInput {...field} label="email"
                                        value={field.value}
                                    />
                                    {errors.email ? <FormHelperText>{errors.email.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="phoneNumber"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.phoneNumber)} fullWidth>
                                    <InputLabel>Phone Number</InputLabel>
                                    <OutlinedInput {...field} label="phoneNumber"
                                        value={field.value}
                                    />
                                    {errors.phoneNumber ? <FormHelperText>{errors.phoneNumber.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <Controller
                            control={control}
                            name="address"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.address)} fullWidth>
                                    <InputLabel>address</InputLabel>
                                    <OutlinedInput {...field} label="address"
                                        value={field.value}
                                    />
                                    {errors.address ? <FormHelperText>{errors.address.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>


                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="username"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.username)} fullWidth>
                                    <InputLabel>username</InputLabel>
                                    <OutlinedInput {...field} label="username"
                                        value={field.value}
                                    />
                                    {errors.username ? <FormHelperText>{errors.username.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="password"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.password)} fullWidth>
                                    <InputLabel>Password</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Password"
                                        type={showPassword ? 'text' : 'password'}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label={
                                                        showPassword ? 'hide the password' : 'display the password'
                                                    }
                                                    onClick={handleClickShowPassword}
                                                    edge="end"
                                                >
                                                    {showPassword ? <Eye /> : <EyeClosed />}
                                                </IconButton>
                                            </InputAdornment>
                                        }
                                    />
                                    {errors.password ? <FormHelperText>{errors.password.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>


                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="repeatPassword"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.repeatPassword)} fullWidth>
                                    <InputLabel>Repeat Password</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Repeat Password"
                                        type={showRepeatPassword ? 'text' : 'password'}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label={
                                                        showRepeatPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'
                                                    }
                                                    onClick={toggleRepeatPass}
                                                    edge="end"
                                                >
                                                    {showRepeatPassword ? <Eye /> : <EyeClosed />}
                                                </IconButton>
                                            </InputAdornment>
                                        }
                                    />
                                    {errors.repeatPassword ?
                                        <FormHelperText>{errors.repeatPassword.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>



                    <Grid item md={3} xs={12}>
                        <Controller
                            control={control}
                            name="role"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.role)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="Role" />}
                                        onChange={(e, newValue) => {
                                            if (newValue !== null) setValue('role', newValue)
                                        }}
                                        options={roles}
                                        getOptionLabel={(option) => option.roleName}
                                    />
                                    {errors.role ? <FormHelperText>{errors.role.message?.toString()}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>



                    <Grid item md={3} xs={12}>
                        <Controller
                            name="jobStatus"
                            control={control}
                            render={({ field }) => (
                                <Autocomplete
                                    {...field}
                                    options={EmployeesJobStatusValueOptions}
                                    getOptionLabel={(option) => option.label}
                                    isOptionEqualToValue={(option, value) => option.value === value?.value}
                                    value={EmployeesJobStatusValueOptions.find(option => option.value === field.value) || null}
                                    renderInput={(params: AutocompleteRenderInputParams) => {
                                        return <TextField {...params}
                                            inputProps={{ ...params.inputProps }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                                            label="Job Status" />
                                    }}
                                    onChange={(e, newValue) => {
                                        setValue('jobStatus', newValue ? newValue.value : '')
                                    }}
                                />
                            )} />
                    </Grid>
                    <Grid item md={3} xs={12}>
                        <Controller
                            control={control}
                            name="department"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.department)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="Department" />}
                                        onChange={(e, newValue) => {
                                            if (newValue !== null) setValue('department', newValue)
                                        }}
                                        options={departments}
                                        getOptionLabel={(option) => option.departmentName}
                                    />
                                    {errors.department ? <FormHelperText>{errors.department.message?.toString()}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={3} xs={12}>
                        <Controller
                            control={control}
                            name="salary"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.salary)} fullWidth>
                                    <InputLabel>Salary</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="salary"
                                        type="number"
                                        inputProps={{ min: 1 }}
                                        value={Number(field.value)}
                                        onChange={(e) => {
                                            field.onChange(Number(e.target.value))
                                        }}
                                    />
                                    {errors.salary ? <FormHelperText>{errors.salary.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>



                    <Grid item md={12} xs={12}>
                        <Divider />
                    </Grid>




                    <Grid item container md={12} xs={12} justifyContent="flex-end">
                        <Button disabled={isPending} type="submit" variant="contained">
                            Save
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Stack>
    );
}
