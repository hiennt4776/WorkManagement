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
import { Eye, EyeClosed } from "@phosphor-icons/react";
import Grid from "@mui/material/Grid";
import { resetPassword, getInfoUserById } from "@/lib/axios/service/user-service";
import { getListRole } from "@/lib/axios/service/role-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { UserEdit, UserInfo, UserResetPassword } from "@/lib/axios/model/user";
import InputAdornment from "@mui/material/InputAdornment";
import { Employee } from "@/lib/axios/model/employee";
import { Role } from "@/lib/axios/model/role";
import { icons } from "@/components/work-management/layout/icons";
import dayjs from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { userSchemaResetPassword, UserValueResetPassword } from "@/lib/schema/user";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";


function transform(userResetPasswordValues: UserValueResetPassword
): UserResetPassword {
    return {
        ...userResetPasswordValues,
        id: userResetPasswordValues.id,
        newPassword: userResetPasswordValues.newPassword,
        repeatNewPassword: userResetPasswordValues.repeatNewPassword
    }
}


export function UserResetPasswordModal(props: {
    userId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, userId } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [user, setUser] = useState<UserInfo>()
    const [showNewPassword, setShowNewPassword] = React.useState(false);
    const [showRepeatNewPassword, setShowRepeatNewPassword] = React.useState<boolean>(false);

    const toggleRepeatPass = () => {
        setShowRepeatNewPassword(cur => !cur);
    }

    const handleClickShowPassword = () => {
        setShowNewPassword((show) => !show)
    };

    useEffect(() => {
        if (userId !== 0) getInfoUserById(userId)
            .then(data => {
                if (!data) {
                    toast.error("Not found project.")
                    return;
                }
                setValue('id', data.id)
            })
            .catch(handleApiError)
    }, [userId])




    useEffect(() => {
        if (userId) getInfoUserById(userId).then(data => {
            setUser(data)

        }).catch(handleApiError)
    }, [userId]);

    const {
        control,
        handleSubmit,
        register,
        setError,
        formState: { errors },
        setValue
    } = useForm<UserValueResetPassword>({
        resolver: zodResolver(userSchemaResetPassword)
    });

    const onSubmit = React.useCallback(
        async (values: UserValueResetPassword) => {
            setIsPending(true);
            const userResult = await resetPassword(transform(values))

            if (userResult) {
                toast.success('Update success.')
            }
            setIsPending(false)
            afterSubmit()
        },
        [setError]
    );

    return (
        <Stack spacing={4}>
            <Grid container spacing={2}>
                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>username</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="username"
                            type="text"
                            value={user?.username}
                            readOnly
                        />
                    </FormControl>
                </Grid>
                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Employee</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Employee"
                            type="text"
                            value={user?.employee.fullName}
                            readOnly

                        />
                    </FormControl>
                </Grid>



            </Grid>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>

                    <Grid item md={6} xs={12}>
                        <Controller
                            control={control}
                            name="newPassword"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.newPassword)} fullWidth>
                                    <InputLabel>Password</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Password"
                                        type={showNewPassword ? 'text' : 'password'}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label={
                                                        showNewPassword ? 'hide the password' : 'display the password'
                                                    }
                                                    onClick={handleClickShowPassword}
                                                    edge="end"
                                                >
                                                    {showNewPassword ? <Eye /> : <EyeClosed />}
                                                </IconButton>
                                            </InputAdornment>
                                        }
                                    />
                                    {errors.newPassword ? <FormHelperText>{errors.newPassword.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>


                    <Grid item md={6} xs={12}>
                        <Controller
                            control={control}
                            name="repeatNewPassword"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.repeatNewPassword)} fullWidth>
                                    <InputLabel>Repeat Password</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Repeat Password"
                                        type={showRepeatNewPassword ? 'text' : 'password'}
                                        endAdornment={
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label={
                                                        showRepeatNewPassword ? 'hide the password' : 'display the password'
                                                    }
                                                    onClick={toggleRepeatPass}
                                                    edge="end"
                                                >
                                                    {showRepeatNewPassword ? <Eye /> : <EyeClosed />}
                                                </IconButton>
                                            </InputAdornment>
                                        }
                                    />
                                    {errors.repeatNewPassword ?
                                        <FormHelperText>{errors.repeatNewPassword.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={12} xs={12}>
                        <Divider />
                    </Grid>


                    <Grid item container md={12} xs={12} justifyContent="flex-end">
                        <Button disabled={isPending} type="submit" variant="contained">
                            Reset Password
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Stack>
    );
}
