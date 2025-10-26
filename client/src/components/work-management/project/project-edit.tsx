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
import { editProject, getProject } from "@/lib/axios/service/project-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { ProjectEdit, ProjectsStatusValueOptions } from "@/lib/axios/model/project";
import { Employee } from "@/lib/axios/model/employee";
import { icons } from "@/components/work-management/layout/icons";
import dayjs from "dayjs";
import IconButton from "@mui/material/IconButton";
import { toast } from "sonner";
import { projectSchema, ProjectValues } from "@/lib/schema/project";
import { handleApiError } from "@/lib/axios/error-handler";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";


function transform(projectValues: ProjectValues
): ProjectEdit {
  return {
    ...projectValues,
    id: projectValues.id ?? 0,
    projectName: projectValues.projectName,
    description: projectValues.description,
    managementId: projectValues.management?.id,
    status: projectValues.status,
    budget: projectValues.budget,
    projectStaffs: projectValues.staffs.map(n => {
      return {
        employeeId: n.employee.id ?? 0,

      }
    }),
    startDate: projectValues.startDate,
    endDate: projectValues.endDate,
    //taiLieuEditDTOs: taiLieus
  }
}

// const EditIcon = icons.edit
const DeleteIcon = icons.delete

export function ProjectEditModal(props: {
  projectId: number
  afterSubmit: () => void
}): React.JSX.Element {
  const { afterSubmit, projectId } = props
  const [isPending, setIsPending] = React.useState<boolean>(false);
  const [managements, setManagements] = useState<Employee[]>([])
  const [staffs, setStaffs] = useState<Employee[]>([])

  useEffect(() => {
    if (projectId !== 0) getProject(projectId)
      .then(data => {
        if (!data) {
          toast.error("Not found project.")
          return;
        }
        setValue('id', data.id)
        setValue('projectName', data.projectName)
        setValue('description', data.description)
        setValue('management', data.management)
        if (data.management) setValue('management', data.management)
        setValue('status', data.status ?? "")
        setValue('budget', data.budget ?? 0)
        // setValue('startDate', dayjs(data.startDate).format('YYYY-MM-DD'))
        // setValue('endDate', data.endDate ? dayjs(data.endDate).format('YYYY-MM-DD') : null)


        setValue('startDate', dayjs(data.startDate).format('YYYY-MM-DD'))


        // @ts-expect-error: unknown error will be fixed late
        setValue('endDate', data.endDate ? dayjs(data.endDate) : null);


        if (data.projectStaffs && data.projectStaffs.length >= 1) {
          const nth1 = data.projectStaffs[0]
          setValue('staffs', [
            {
              employee: {
                fullName: nth1.employee.fullName,
                id: nth1.employee.id
              },

            },
            ...data.projectStaffs
              .filter((nth, index) => index > 0)
              .map(nth => {
                return {
                  employee: {
                    fullName: nth.employee.fullName,
                    id: nth.employee.id
                  }
                }
              })
          ])
        }
        console.log(data.projectStaffs)

      })
      .catch(handleApiError)
  }, [projectId])
  const {
    control,
    handleSubmit,
    register,
    setError,
    formState: { errors },
    setValue
  } = useForm<ProjectValues>({
    resolver: zodResolver(projectSchema)
  });
  const { fields, append, remove } = useFieldArray({
    name: "staffs",
    control
  });
  useEffect(() => {
    getAllEmployeeByRole("MANAGER")
      .then((data) => {
        setManagements(data)
      })
      .catch(handleApiError)
    getAllEmployeeByRole("STAFF")
      .then((data) => {
        setStaffs(data)
      })
      .catch(handleApiError)
  }, []);

  const onSubmit = React.useCallback(
    async (values: ProjectValues) => {
      setIsPending(true);
      //const projectResult = await editProject(transform(values, taiLieus))
      const projectResult = await editProject(transform(values))

      if (projectResult) {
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
              name="projectName"
              render={({ field }) => (
                <FormControl error={Boolean(errors.projectName)} fullWidth>
                  <InputLabel shrink>Project Name</InputLabel>
                  <OutlinedInput {...field} label="Project Name" notched multiline
                  />
                  {errors.projectName ? <FormHelperText>{errors.projectName.message}</FormHelperText> : null}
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


          <Grid item md={4} xs={12}>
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

          <Grid item md={4} xs={12}>
            <Controller
              control={control}
              name="endDate"
              render={({ field }) => (
                <FormControl error={Boolean(errors.endDate)} fullWidth>
                  <DatePicker
                    {...field}
                    format="YYYY-MM-DD"
                    label="End Date"
                  />
                  {errors.endDate ?
                    <FormHelperText>{errors.endDate.message!}</FormHelperText> : null}
                </FormControl>
              )}
            />
          </Grid>

          <Grid item md={4} xs={12}>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  options={ProjectsStatusValueOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) => option.value === value?.value}
                  value={ProjectsStatusValueOptions.find(option => option.value === field.value) || null}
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


          <Grid item md={6} xs={12}>
            <Controller
              control={control}
              name="management"
              render={({ field }) => (
                <FormControl error={Boolean(errors.management)} fullWidth>
                  <Autocomplete
                    {...field}
                    renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}

                      inputProps={{ ...params.inputProps, value: field.value?.fullName }}
                      InputLabelProps={{ ...params.InputLabelProps, shrink: true }}

                      label="Management" />}
                    onChange={(e, newValue) => {
                      if (newValue !== null) setValue('management', newValue)
                    }}
                    options={managements}
                    getOptionLabel={(option) => option.fullName}
                  />
                  {errors.management ? <FormHelperText>{errors.management.message?.toString()}</FormHelperText> : null}
                </FormControl>
              )}
            />
          </Grid>

          <Grid item md={6} xs={12}>
            <Controller
              control={control}
              name="budget"
              render={({ field }) => (
                <FormControl error={Boolean(errors.budget)} fullWidth>
                  <InputLabel>Budget</InputLabel>
                  <OutlinedInput
                    {...field}
                    label="Budget"
                    type="number"
                    inputProps={{ min: 1 }}
                    value={Number(field.value)}
                    onChange={(e) => {
                      field.onChange(Number(e.target.value))
                    }}
                  />
                  {errors.budget ? <FormHelperText>{errors.budget.message}</FormHelperText> : null}
                </FormControl>
              )}
            />
          </Grid>



          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Staff</Divider>
          </Grid>
          <Grid item md={12} xs={12}>
            <Button variant="text">
              <IconButton onClick={() => {
                append({
                  employee: {
                    fullName: '',
                  },

                })
              }}>
                <PlusCircle />
              </IconButton>
              {errors.staffs ?
                <FormHelperText error>Staff is required.</FormHelperText> : null}
            </Button>
          </Grid>

          {
            fields.map((item, index) => (
              <Grid container spacing={2} marginBottom={2}
                key={`staff-${item.id}`}>
                <Grid item md={2} xs={12}></Grid>
                <Grid item md={8} xs={12}>
                  <Controller
                    control={control}
                    {...register(`staffs.${index}.employee`)}
                    render={({ field }) => (
                      <FormControl error={Boolean(errors.staffs?.[index]?.employee)} fullWidth>
                        <Autocomplete
                          {...field}
                          renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params}
                            label="Staff" />}
                          onChange={(e, newValue) => {
                            if (newValue) setValue(`staffs.${index}.employee`, newValue)
                          }}
                          options={staffs}
                          getOptionLabel={(option) => option.fullName}
                        />
                        {errors.staffs?.[index]?.employee ?
                          <FormHelperText>Staff is required.</FormHelperText> : null}
                      </FormControl>
                    )}
                  />
                </Grid>

                <Grid item md={2} xs={12}>
                  <Button variant="text">
                    <IconButton onClick={() => {
                      remove(index)
                    }}><DeleteIcon color="red" /></IconButton>
                  </Button>
                </Grid>
              </Grid>
            ))
          }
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
