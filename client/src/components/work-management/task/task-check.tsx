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
import { getProject } from "@/lib/axios/service/project-service";
import { checkTask, getAllProjectByUser, getAllStaffByProjectId } from "@/lib/axios/service/task-service";
import Typography from "@mui/material/Typography";
import Chip from '@mui/material/Chip';
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { TaskDetail, taskPriorityMap, taskStatusMap } from "@/lib/axios/model/task";
import { DatePicker } from "@mui/x-date-pickers";
import { TaskCheck, TaskPriorityValueOptions, TasksStatusValueOptions } from "@/lib/axios/model/task";
import { Employee } from "@/lib/axios/model/employee";
import { icons } from "@/components/work-management/layout/icons";
import dayjs, { Dayjs } from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { taskSchemaCheck, TaskValuesCheck } from "@/lib/schema/task";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import { getTask } from '@/lib/axios/service/task-service';
import { ProjectPage, ProjectDetail } from '@/lib/axios/model/project';


function transform(taskCheckValues: TaskValuesCheck
): TaskCheck {
    return {
        ...taskCheckValues,
        id: taskCheckValues.id,
        status: taskCheckValues.status,
        evaluate: taskCheckValues.evaluate
    }
}

export function TaskCheckModal(props: {
    taskId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, taskId } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const [assignedTos, setAssignedTos] = useState<Employee[]>([])
    const [staffs, setStaffs] = useState<Employee[]>([])
    const [projects, setProjects] = useState<ProjectDetail[]>([])
    const [task, setTask] = useState<TaskDetail>()
    const [reset, setReset] = useState<boolean>(true);

    useEffect(() => {
        if (taskId !== 0) getTask(taskId)
            .then(data => {
                if (!data) {
                    toast.error("Not found task.")
                    return;
                }
                setValue('id', data.id)
                setValue('status', data.status)
                setValue('evaluate', data.evaluate)


            })
            .catch(handleApiError)
    }, [taskId])
    const {
        control,
        handleSubmit,
        register,
        setError,
        formState: { errors },
        setValue
    } = useForm<TaskValuesCheck>({
        resolver: zodResolver(taskSchemaCheck)
    });

    const onInvalid = (errors: any) => {
        console.warn('Validation failed:', errors);
    };



    useEffect(() => {
        if (taskId && reset) getTask(taskId).then(data => {
            setTask(data)
            setReset(false)
        }).catch(handleApiError)
    }, [taskId, reset]);

    const onSubmit = React.useCallback(
        async (values: TaskValuesCheck) => {
            setIsPending(true);
            const taskCheck = await checkTask(transform(values))

            if (taskCheck) {
                toast.success('Update success.')
            }
            setIsPending(false)
            afterSubmit()
        },
        [setError]
    );

    return (
        <Stack spacing={4} >
            <Grid container spacing={2}>
                <Grid item md={12} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Project Name</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Project Name"
                            type="text"
                            value={task?.project.projectName}
                            readOnly
                        />
                    </FormControl>
                </Grid>
                <Grid item md={12} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Title</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Title"
                            type="text"
                            value={task?.title}
                            readOnly

                        />
                    </FormControl>
                </Grid>

                <Grid item md={12} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Description</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Description"
                            type="text"
                            value={task?.description}
                            readOnly


                        />
                    </FormControl>
                </Grid>

                <Grid item md={2} xs={12}>
                    <FormControl fullWidth>
                        <DatePicker
                            format="YYYY-MM-DD"
                            label="Start Date"
                            value={dayjs(task?.startDate)} // Chuyển thành dayjs object

                            readOnly
                        />
                    </FormControl>
                </Grid>
                <Grid item md={2} xs={12}>
                    <FormControl fullWidth>
                        <DatePicker
                            format="YYYY-MM-DD"
                            label="Due Date"
                            value={dayjs(task?.dueDate)}

                            readOnly
                        />
                    </FormControl>
                </Grid>

                <Grid item md={2} xs={12}>
                    <FormControl fullWidth>
                        <DatePicker
                            format="YYYY-MM-DD"
                            label="Complete Date"
                            value={dayjs(task?.completedDate)}

                            readOnly
                        />
                    </FormControl>
                </Grid>
                <Grid item md={3} xl={6} xs={12}>
                    <Typography variant="h6">
                        Status:
                        {task?.status &&
                            <Typography variant="body1" component="span"> {<Chip
                                color={taskStatusMap[task.status].color}
                                label={taskStatusMap[task.status].label}
                                size="medium" />}</Typography>}
                    </Typography>
                </Grid>

                <Grid item md={3} xl={6} xs={12}>
                    <Typography variant="h6">
                        Status:
                        {task?.priority &&
                            <Typography variant="body1" component="span"> {<Chip
                                color={taskPriorityMap[task.priority].color}
                                label={taskPriorityMap[task.priority].label}
                                size="medium" />}</Typography>}
                    </Typography>
                </Grid>

                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Assigned By</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Management"
                            type="text"
                            value={task?.assignedBy.fullName}
                            readOnly
                        />
                    </FormControl>
                </Grid>


                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Assigned To</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Management"
                            type="text"
                            value={task?.assignedTo.fullName}
                            readOnly
                        />
                    </FormControl>
                </Grid>

                <Grid item md={12} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Reason</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Reason"
                            type="text"
                            value={task?.reason}
                            readOnly
                        />
                    </FormControl>
                </Grid>

                <Grid item md={12} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Result</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Result"
                            type="text"
                            value={task?.result}
                            readOnly
                        />
                    </FormControl>
                </Grid>



                <Grid item md={12} xs={12}>
                    <Divider />
                </Grid>

            </Grid>


            <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
                <Grid container spacing={2} >
                    {/* reason: taskCheckValues.reason,
        result: taskCheckValues.result */}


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


                    < Grid item md={12} xs={12} >
                        <Controller
                            control={control}
                            name="evaluate"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.evaluate)} fullWidth >
                                    <InputLabel shrink >Evaluate</InputLabel>
                                    < OutlinedInput
                                        {...field}
                                        notched
                                        multiline
                                        label="Evaluate"
                                        type="text"
                                    />
                                    {errors.evaluate ? <FormHelperText>{errors.evaluate.message} </FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>



                    < Grid item md={12} xs={12} >
                        <Divider />
                    </Grid>


                    < Grid item container md={12} xs={12} justifyContent="flex-end" >
                        <Button disabled={isPending} type="submit" variant="contained" >
                            Save
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Stack>
    );
}
