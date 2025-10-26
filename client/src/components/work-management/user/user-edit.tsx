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
import { getAllEmployeeByRole } from "@/lib/axios/service/employee-service";
import Grid from "@mui/material/Grid";
import { editUser, getInfoUserById } from "@/lib/axios/service/user-service";
import { getListRole } from "@/lib/axios/service/role-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { UserEdit, UserInfo } from "@/lib/axios/model/user";
import { Employee } from "@/lib/axios/model/employee";
import { Role } from "@/lib/axios/model/role";
import { icons } from "@/components/work-management/layout/icons";
import dayjs from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { userSchemaEdit, UserValueEdit } from "@/lib/schema/user";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";


function transform(userValues: UserValueEdit
): UserEdit {
    return {
        ...userValues,
        id: userValues.id,
        roleId: userValues.role.id,
        isLocked: userValues.isLocked,
        reasonLock: userValues.reasonLock
    }
}


export function UserEditModal(props: {
    userId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, userId } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [roles, setRoles] = useState<Role[]>([])
    const [user, setUser] = useState<UserInfo>()


    useEffect(() => {
        if (userId !== 0) getInfoUserById(userId)
            .then(data => {
                if (!data) {
                    toast.error("Not found project.")
                    return;
                }
                setValue('id', data.id)
                setValue('isLocked', data.isLocked)
                setValue('role', data.role)
                if (data.role) setValue('role', data.role)
                setValue('reasonLock', data.reasonLock)


            })
            .catch(handleApiError)
    }, [userId])

    useEffect(() => {
        getListRole().then((data) => {
            setRoles(data)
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
    } = useForm<UserValueEdit>({
        resolver: zodResolver(userSchemaEdit)
    });

    useEffect(() => {
        getListRole()
            .then((data) => {
                setRoles(data)
            })
            .catch(handleApiError)

    }, []);

    const onSubmit = React.useCallback(
        async (values: UserValueEdit) => {
            setIsPending(true);
            const userResult = await editUser(transform(values))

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
                                    {errors.role ? <FormHelperText>{errors.role.message?.toString()}</FormHelperText> : null}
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

                    <Grid item md={6} xs={12}>
                        <Controller
                            control={control}
                            name="reasonLock"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.reasonLock)} fullWidth>
                                    <InputLabel shrink>Reason Lock</InputLabel>
                                    <OutlinedInput {...field}
                                        {...field}
                                        notched
                                        multiline
                                        label="Reason Lock"
                                        type="text"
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
