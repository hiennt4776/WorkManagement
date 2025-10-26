'use client';

import * as React from 'react';
// import {ChangeEvent, useCallback, useEffect, useState} from 'react';
import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { getAllStaffByProjectId, addTask } from "@/lib/axios/service/task-service";
import Grid from "@mui/material/Grid";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { Employee } from "@/lib/axios/model/employee";
import dayjs from "dayjs";
import { toast } from "sonner";
import { taskSchemaCreate, TaskValues, transform } from "@/lib/schema/task";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { TaskPriorityValueOptions, TasksStatusValueOptions } from '@/lib/axios/model/task';


export function TaskForm(props: {
    projectId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, projectId } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [staffs, setStaffs] = useState<Employee[]>([])
    useEffect(() => {
        getAllStaffByProjectId(projectId)
            .then((data) => {
                setStaffs(data)
            })
            .catch(handleApiError)

    }, [projectId])

    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<TaskValues>({
        resolver: zodResolver(taskSchemaCreate),
        defaultValues: {
            projectId, // ← set giá trị mặc định từ props
        },
    });
    // const onInvalid = (errors: any) => {
    //     console.warn('Validation failed:', errors);
    // };



    const onSubmit = React.useCallback(
        async (values: TaskValues) => {
            setIsPending(true);
            values.projectId = projectId;
            const taskResult = await addTask(transform(values));
            if (taskResult) toast.success('Create Task success.');
            setIsPending(false);
            afterSubmit();
        },
        [projectId, afterSubmit]
    );

    return (
        <Stack spacing={4}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
                    <Grid item md={6} xs={12}
                        sx={{ display: "none" }}
                    >
                        <Controller
                            control={control}
                            name="projectId"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.projectId)} fullWidth>
                                    <InputLabel>Project ID</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Project ID"
                                        type="number"
                                        readOnly
                                    />
                                    {errors.projectId ? (
                                        <FormHelperText>{errors.projectId.message}</FormHelperText>
                                    ) : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={12} xs={12}>
                        <Controller
                            control={control}
                            name="title"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.title)} fullWidth>
                                    <InputLabel shrink>Tilte</InputLabel>
                                    <OutlinedInput {...field} label="Tilte" notched multiline
                                    />
                                    {errors.title ? <FormHelperText>{errors.title.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid item md={12} xs={12}>
                        <Controller
                            control={control}
                            name="description"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.description)} fullWidth>
                                    <InputLabel shrink>Description</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        notched
                                        multiline
                                        label="Description"
                                        type="text"
                                    />
                                    {errors.description ? <FormHelperText>{errors.description.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>


                    <Grid item md={2} xs={12}>
                        <Controller
                            control={control}
                            name="startDate"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.startDate)} fullWidth>
                                    <DatePicker
                                        {...field}
                                        format="YYYY-MM-DD"
                                        label="start Date"
                                        value={field.value ? dayjs(field.value) : dayjs()} // Chuyển thành dayjs object
                                    />
                                    {errors.startDate ? (
                                        <FormHelperText>{errors.startDate.message!}</FormHelperText>
                                    ) : null}
                                </FormControl>
                            )}
                        />
                    </Grid>

                    <Grid item md={2} xs={12}>
                        <Controller
                            control={control}
                            name="dueDate"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.dueDate)} fullWidth>
                                    <DatePicker
                                        {...field}
                                        format="YYYY-MM-DD"
                                        label="End Date"
                                    />
                                    {errors.dueDate ?
                                        <FormHelperText>{errors.dueDate.message!}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>




                    <Grid item md={2} xs={12}>
                        <Controller
                            name="priority"
                            control={control}
                            render={({ field }) => (
                                <Autocomplete
                                    {...field}
                                    options={TaskPriorityValueOptions}
                                    getOptionLabel={(option) => option.label}
                                    isOptionEqualToValue={(option, value) => option.value === value?.value}
                                    value={TaskPriorityValueOptions.find(option => option.value === field.value) || null}
                                    renderInput={(params: AutocompleteRenderInputParams) => {
                                        return <TextField {...params}
                                            inputProps={{ ...params.inputProps }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                                            label="Priority" />
                                    }}
                                    onChange={(e, newValue) => {
                                        setValue('priority', newValue ? newValue.value : '')
                                    }}
                                />
                            )} />
                    </Grid>

                    <Grid item md={2} xs={12}>
                        <Controller
                            name="status"
                            control={control}
                            render={({ field }) => (
                                <Autocomplete
                                    {...field}
                                    options={TasksStatusValueOptions}
                                    getOptionLabel={(option) => option.label}
                                    isOptionEqualToValue={(option, value) => option.value === value?.value}
                                    value={TasksStatusValueOptions.find(option => option.value === field.value) || null}
                                    renderInput={(params: AutocompleteRenderInputParams) => {
                                        return <TextField {...params}
                                            inputProps={{ ...params.inputProps }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                                            label="Status" />
                                    }}
                                    onChange={(e, newValue) => {
                                        setValue('status', newValue ? newValue.value : '')
                                    }}
                                />
                            )} />
                    </Grid>

                    <Grid item md={4} xs={12}>
                        <Controller
                            control={control}
                            name="assignedTo"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.assignedTo)} fullWidth>
                                    <Autocomplete
                                        {...field}
                                        renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}

                                            inputProps={{ ...params.inputProps, value: field.value?.fullName }}
                                            InputLabelProps={{ ...params.InputLabelProps, shrink: true }}

                                            label="Staffs" />}
                                        onChange={(e, newValue) => {
                                            if (newValue !== null) setValue('assignedTo', newValue)
                                        }}
                                        options={staffs}
                                        getOptionLabel={(option) => option.fullName}
                                    />
                                    {errors.assignedTo ? <FormHelperText>{errors.assignedTo.message?.toString()}</FormHelperText> : null}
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
