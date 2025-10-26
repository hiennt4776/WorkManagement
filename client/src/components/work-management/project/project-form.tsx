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
import { addProject } from "@/lib/axios/service/project-service";
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { Employee } from "@/lib/axios/model/employee";
import { ProjectsStatusValueOptions } from "@/lib/axios/model/project";
import { projectSchema, ProjectValues, transform } from "@/lib/schema/project";
import { handleApiError } from "@/lib/axios/error-handler";
import IconButton from "@mui/material/IconButton";
import Divider from "@mui/material/Divider";
import { PlusCircle } from "@phosphor-icons/react";
import dayjs from 'dayjs';
import { icons } from "@/components/work-management/layout/icons";

const DeleteIcon = icons.delete

export function ProjectForm(props: {
  afterSubmit: () => void
}): React.JSX.Element {
  const { afterSubmit } = props
  const [isPending, setIsPending] = React.useState<boolean>(false);
  const [managements, setManagements] = useState<Employee[]>([])
  const [staffs, setStaffs] = useState<Employee[]>([])
  //const dateToDay = new Date();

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
  }, [])
  const {
    control,
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors }
  } = useForm<ProjectValues>({ resolver: zodResolver(projectSchema) });
  const { fields, append, remove } = useFieldArray({
    name: "staffs",
    control
  });
  // const {fields, append, remove} = useFieldArrayVaiTro({
  //   name: "vaiTros",
  //   control
  // });


  const onSubmit = React.useCallback(
    async (values: ProjectValues) => {
      setIsPending(true);
      console.log(transform(values));
      await addProject(transform(values))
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
                  <InputLabel>Project Name</InputLabel>
                  <OutlinedInput {...field} label="Project Name"
                    value={field.value}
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
                  <InputLabel>Description</InputLabel>
                  <OutlinedInput
                    {...field}
                    multiline
                    label="Description"
                    type="text"
                    value={field.value}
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
                    label="Start Date"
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
                    value={null}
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
                    renderInput={(params: AutocompleteRenderInputParams) => <TextField {...params} label="Management" />}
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
            {/* <Button variant="text">*/}

            <IconButton onClick={() => {
              append({
                employee: {
                  fullName: '',
                }

              })
            }}>
              <PlusCircle />
            </IconButton>
            {errors.staffs ?



              <Grid container spacing={2}>
                <Grid item md={1} xs={12}></Grid>
                <Grid item md={11} xs={12}>

                  <FormHelperText error>
                    Staff is required.
                  </FormHelperText>
                </Grid>

              </Grid>

              : null}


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

                  <IconButton onClick={() => {
                    remove(index)
                  }}><DeleteIcon color="red" /></IconButton>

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
