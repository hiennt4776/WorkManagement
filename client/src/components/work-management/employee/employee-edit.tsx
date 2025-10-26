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
import { getAllDepartments } from "@/lib/axios/service/department-service";
import Grid from "@mui/material/Grid";
import { editEmployee, getEmployeeById } from "@/lib/axios/service/employee-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { Radio, RadioGroup, FormControlLabel } from '@mui/material';
import { EmployeeEdit, EmployeesJobStatusValueOptions } from "@/lib/axios/model/employee";
import { Employee } from "@/lib/axios/model/employee";
import { icons } from "@/components/work-management/layout/icons";
import dayjs from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { employeeEditSchema, EmployeeEditValues } from "@/lib/schema/employee";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import { Department } from '@/lib/axios/model/department';


function transform(employeeValues: EmployeeEditValues
): EmployeeEdit {
    return {
        ...employeeValues,
        id: employeeValues.id ?? 0,
        fullName: employeeValues.fullName,
        email: employeeValues.email,
        phoneNumber: employeeValues.phoneNumber,
        address: employeeValues.address,
        dateOfBirth: employeeValues.dateOfBirth,
        departmentId: employeeValues.department?.id,
        jobStatus: employeeValues.jobStatus,
        salary: employeeValues.salary,
        gender: employeeValues.gender,

    }
}

// const EditIcon = icons.edit
const DeleteIcon = icons.delete

export function EmployeeEditModal(props: {
    employeeId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, employeeId } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [departments, setDepartments] = useState<Department[]>([])

    useEffect(() => {
        if (employeeId !== 0) getEmployeeById(employeeId)
            .then(data => {
                if (!data) {
                    toast.error("Not found employee.")
                    return;
                }
                setValue('id', data.id)
                setValue('fullName', data.fullName)
                setValue('email', data.email)
                setValue('phoneNumber', data.phoneNumber)
                setValue('address', data.address)
                setValue('jobStatus', data.jobStatus ?? "")
                setValue('dateOfBirth', dayjs(data.dateOfBirth).format('YYYY-MM-DD'))
                setValue('salary', data.salary ?? 0)
                setValue('phoneNumber', data.phoneNumber)
                setValue('gender', data.gender)
                if (data.department) setValue('department', data.department)

            })
            .catch(handleApiError)
    }, [employeeId])
    const {
        control,
        handleSubmit,
        register,
        setError,
        formState: { errors },
        setValue
    } = useForm<EmployeeEditValues>({
        resolver: zodResolver(employeeEditSchema)
    });
    useEffect(() => {
        getAllDepartments()
            .then((data) => {
                setDepartments(data)
            })
            .catch(handleApiError)
    }, []);

    const onSubmit = React.useCallback(
        async (values: EmployeeEditValues) => {
            setIsPending(true);
            //const employeeResult = await editEmployee(transform(values, taiLieus))
            const employeeResult = await editEmployee(transform(values))

            if (employeeResult) {
                toast.success('Update success.')
            }
            setIsPending(false)
            afterSubmit()
        },
        [setError]
    );

    return (
        <Stack spacing={4}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
                    <Grid item md={9} xs={12}>
                        <Controller
                            control={control}
                            name="fullName"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.fullName)} fullWidth>
                                    <InputLabel shrink>Employee Name</InputLabel>
                                    <OutlinedInput {...field} label="Employee Name" notched multiline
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
                                        value={field.value === true ? "true" : "false"}
                                        onChange={(e) => field.onChange(e.target.value === "true")}
                                    >
                                        <FormControlLabel value="true" control={<Radio />} label="Male" />
                                        <FormControlLabel value="false" control={<Radio />} label="Female" />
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
                                    <InputLabel shrink>Email</InputLabel>
                                    <OutlinedInput {...field} label="Email" notched multiline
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
                                    <InputLabel shrink>Phone Number</InputLabel>
                                    <OutlinedInput {...field} label="phoneNumber" notched multiline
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
                                    <InputLabel shrink>Address</InputLabel>
                                    <OutlinedInput {...field} label="address" notched multiline
                                    />
                                    {errors.address ? <FormHelperText>{errors.address.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>






                    <Grid item md={4} xs={12}>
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
                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="department"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.department)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}

                                            inputProps={{ ...params.inputProps, value: field.value?.departmentName }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}

                                            label="Department" />}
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

                    <Grid item md={4} xs={12}>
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
        </Stack >
    );
}
