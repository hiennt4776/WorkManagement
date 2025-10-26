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
import { editTask, getAllProjectByUser, getAllStaffByProjectId } from "@/lib/axios/service/task-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { TaskEdit, TaskPriorityValueOptions, TasksStatusValueOptions } from "@/lib/axios/model/task";
import { Employee } from "@/lib/axios/model/employee";
import { icons } from "@/components/work-management/layout/icons";
import dayjs from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { taskSchemaEdit, TaskValuesEdit } from "@/lib/schema/task";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import { getTask } from '@/lib/axios/service/task-service';
import { ProjectPage, ProjectDetail } from '@/lib/axios/model/project';


function transform(taskEditValues: TaskValuesEdit
): TaskEdit {
  return {
    ...taskEditValues,
    id: taskEditValues.id,
    title: taskEditValues.title,
    projectId: taskEditValues.project.id,
    description: taskEditValues.description,
    status: taskEditValues.status,
    priority: taskEditValues.priority,
    startDate: taskEditValues.startDate,
    dueDate: taskEditValues.dueDate,
  }
}

export function TaskEditModal(props: {
  taskId: number
  afterSubmit: () => void
}): React.JSX.Element {
  const { afterSubmit, taskId } = props
  const [isPending, setIsPending] = React.useState<boolean>(false);
  const [assignedTos, setAssignedTos] = useState<Employee[]>([])
  const [staffs, setStaffs] = useState<Employee[]>([])
  const [projects, setProjects] = useState<ProjectDetail[]>([])
  //const { afterSubmit, projectId } = props

  useEffect(() => {
    if (taskId !== 0) getTask(taskId)
      .then(data => {
        if (!data) {
          toast.error("Not found project.")
          return;
        }
        setValue('id', data.id)
        setValue('project', data.project)
        setValue('title', data.title)
        setValue('description', data.description)
        setValue('status', data.status ?? "")
        setValue('priority', data.priority ?? "")
        setValue('assignedTo', data.assignedTo)
        setValue('startDate', dayjs(data.startDate).format('YYYY-MM-DD'))
        // @ts-expect-error: unknown error will be fixed late
        setValue('dueDate', data.dueDate ? dayjs(data.dueDate) : null);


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
  } = useForm<TaskValuesEdit>({
    resolver: zodResolver(taskSchemaEdit)
  });

  const onInvalid = (errors: any) => {
    console.warn('Validation failed:', errors);
  };



  useEffect(() => {
    getAllProjectByUser()
      .then((data) => {
        setProjects(data)
      })
      .catch(handleApiError)

    getAllEmployeeByRole("STAFF")
      .then((data) => {
        setStaffs(data)
      })
      .catch(handleApiError)
  }, []);

  const onSubmit = React.useCallback(
    async (values: TaskValuesEdit) => {
      setIsPending(true);
      //const taskResult = await editTask(transform(values, taiLieus))
      const taskResult = await editTask(transform(values))

      if (taskResult) {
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
          <Grid item md={12} xs={12}>
            <Controller
              control={control}
              name="project"
              render={({ field }) => (
                <FormControl error={Boolean(errors.project)} fullWidth>
                  <Autocomplete
                    {...field}
                    renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}

                      inputProps={{ ...params.inputProps, value: field.value?.projectName }}
                      InputLabelProps={{ ...params.InputLabelProps, shrink: true }}

                      label="Project" />}
                    onChange={(e, newValue) => {
                      if (newValue !== null) setValue('project', newValue)
                    }}
                    options={projects}
                    getOptionLabel={(option) => option.projectName}
                  />
                  {errors.project ? <FormHelperText>{errors.project.message?.toString()}</FormHelperText> : null}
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
