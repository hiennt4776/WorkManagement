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
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { getAllEmployee } from "@/lib/axios/service/employee-service";
import { getListRole } from "@/lib/axios/service/role-service";
import Grid from "@mui/material/Grid";
import { addUser } from "@/lib/axios/service/user-service";
import InputAdornment from "@mui/material/InputAdornment";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { User } from "@/lib/axios/model/user";
import { Employee } from "@/lib/axios/model/employee";
import { Role } from "@/lib/axios/model/role";
import { userCreateSchema, UserCreateValues, transform } from "@/lib/schema/user";
import { Eye, EyeClosed } from "@phosphor-icons/react";
import { handleApiError } from "@/lib/axios/error-handler";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import dayjs from 'dayjs';
import { icons } from "@/components/work-management/layout/icons";
import Checkbox from "@mui/material/Checkbox";
import FormControlLabel from "@mui/material/FormControlLabel";
const DeleteIcon = icons.delete

export function UserForm(props: {
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [employees, setEmployees] = useState<Employee[]>([])
    const [roles, setRoles] = useState<Role[]>([])
    //const [staffs, setStaffs] = useState<Employee[]>([])
    //const dateToDay = new Date();

    const [showPassword, setShowPassword] = React.useState(false);
    const [showRepeatPassword, setShowRepeatPassword] = React.useState<boolean>(false);

    const toggleRepeatPass = () => {
        setShowRepeatPassword(cur => !cur);
    }

    const handleClickShowPassword = () => {
        setShowPassword((show) => !show)
    };

    useEffect(() => {
        getAllEmployee()
            .then((data) => {
                setEmployees(data)
            })
            .catch(handleApiError)

        getListRole().then((data) => {
            setRoles(data)
        })
            .catch(handleApiError)


    }, [])
    const {
        control,
        register,
        handleSubmit,
        setError,
        setValue,
        formState: { errors }
    } = useForm<UserCreateValues>({ resolver: zodResolver(userCreateSchema) });


    const onSubmit = React.useCallback(
        async (values: UserCreateValues) => {
            setIsPending(true);
            console.log(transform(values));
            await addUser(transform(values))
            setIsPending(false)
            afterSubmit()
        },
        [setError]
    );

    return (
        <Stack spacing={4}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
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


                    <Grid item md={8} xs={12}>
                        <Controller
                            control={control}
                            name="employee"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.employee)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}
                                            inputProps={{ ...params.inputProps, value: field.value?.fullName }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                                            label="Employee" />}
                                        onChange={(e, newValue) => {
                                            if (newValue !== null) setValue('employee', newValue)
                                        }}
                                        options={employees}
                                        getOptionLabel={(option) => option.fullName}
                                    />
                                    {errors.employee ? <FormHelperText>{errors.employee.message?.toString()}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="role"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.role)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}
                                            inputProps={{ ...params.inputProps, value: field.value?.roleName }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                                            label="Role" />}
                                        onChange={(e, newValue) => {
                                            if (newValue !== null) setValue('role', newValue)
                                        }}
                                        options={roles}
                                        getOptionLabel={(option) => option.roleName}
                                    />
                                    {errors.employee ? <FormHelperText>{errors.employee.message?.toString()}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>


                    <Grid item md={2} xs={12}>
                        <Controller
                            control={control}
                            name="isLocked"
                            render={({ field }) => (
                                <FormControl fullWidth>
                                    <FormControlLabel
                                        control={
                                            <Checkbox
                                                checked={field.value || false}
                                                onChange={(e) => field.onChange(e.target.checked)}
                                            />
                                        }
                                        label="Lock Account"
                                    />
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={10} xs={12}>
                        <Controller
                            control={control}
                            name="reasonLock"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.reasonLock)} fullWidth>
                                    <InputLabel>Reason Lock</InputLabel>
                                    <OutlinedInput {...field} label="reasonLock"
                                        value={field.value}
                                    />
                                    {errors.reasonLock ? <FormHelperText>{errors.reasonLock.message}</FormHelperText> : null}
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
