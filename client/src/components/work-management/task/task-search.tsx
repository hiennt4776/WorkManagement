import * as React from 'react';
import { useCallback } from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import { MagnifyingGlass as MagnifyingGlassIcon } from '@phosphor-icons/react/dist/ssr/MagnifyingGlass';
import IconButton from "@mui/material/IconButton";
import { useSearch } from "@/hooks/use-search";
import Button from '@mui/material/Button';
import { Autocomplete, AutocompleteRenderInputParams, TextField } from "@mui/material";
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import { DatePicker } from "@mui/x-date-pickers";
import { ProjectTaskQueries, TasksStatusValueOptions, TaskPriorityValueOptions } from "@/lib/axios/model/task";
import { Controller, useForm } from "react-hook-form";
import { projectTaskFilterSchema, ProjectTaskFilterSchema } from "@/lib/schema/task";
import { zodResolver } from "@hookform/resolvers/zod";
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { CaretDown } from '@phosphor-icons/react';

import dayjs from "dayjs";

export function ProjectTaskSearch(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const fromParam = getQuery(ProjectTaskQueries.from)
  const toParam = getQuery(ProjectTaskQueries.to)
  const {
    control,
    getValues,
    setValue,
    reset
  } = useForm<ProjectTaskFilterSchema>({
    resolver: zodResolver(projectTaskFilterSchema)
  })

  const onUpdateSearchParam = useCallback(() => {
    addQuery([
      {
        name: ProjectTaskQueries.title,
        value: getValues('title') ?? ''
      },
      {
        name: ProjectTaskQueries.status,
        value: getValues('status') ?? ''
      },
      {
        name: ProjectTaskQueries.priority,
        value: getValues('priority') ?? ''
      },
      {
        name: ProjectTaskQueries.from,
        value: getValues('from') ?? ''
      },
      {
        name: ProjectTaskQueries.to,
        value: getValues('to') ?? ''
      },

    ])
  }, [addQuery, getValues])

  const onRemoveSearchParam = useCallback(() => {
    addQuery([
      {
        name: ProjectTaskQueries.title,
        value: ''
      },
      {
        name: ProjectTaskQueries.status,
        value: ''
      },
      {
        name: ProjectTaskQueries.priority,
        value: ''
      },
      {
        name: ProjectTaskQueries.from,
        value: ''
      },
      {
        name: ProjectTaskQueries.to,
        value: ''
      }


    ])
  }, [addQuery, getValues])

  return (
    <Accordion defaultExpanded>
      <AccordionSummary
        expandIcon={<CaretDown />}
        aria-controls="panel3-content"
        id="panel3-header"
      >
        <Typography component="span">Filter</Typography>
      </AccordionSummary>
      <AccordionDetails>
        <Grid container spacing={2}>

          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Start Day</Divider>
          </Grid>

          <Grid item md={6} xs={12}>
            <Controller
              control={control}
              name="from"
              render={({ field }) => (
                <DatePicker
                  {...field}
                  slotProps={{ textField: { fullWidth: true } }}
                  format="YYYY-MM-DD"
                  label="From date"
                  value={fromParam ? dayjs(fromParam) : undefined}
                  onChange={(newValue) => {
                    if (newValue) setValue('from', newValue.format('YYYY-MM-DD'))
                  }}
                />)} />
          </Grid>
          <Grid item md={6} xs={12}>
            <Controller
              control={control}
              name="to"
              render={({ field }) => (
                <DatePicker
                  {...field}
                  slotProps={{ textField: { fullWidth: true } }}
                  format="YYYY-MM-DD"
                  label="To date"
                  value={toParam ? dayjs(toParam) : undefined}
                  onChange={(newValue) => {
                    if (newValue) setValue('to', newValue.format('YYYY-MM-DD'))
                  }}
                />)} />
          </Grid>



          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Title</Divider>
          </Grid>

          <Grid item md={12} xs={12}>
            <Controller
              control={control}
              name="title"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="Task Title Filter..."

                  value={field.value}
                  endAdornment={
                    <InputAdornment position="start">
                      <IconButton onClick={onUpdateSearchParam}>
                        <MagnifyingGlassIcon fontSize="var(--icon-fontSize-md)" />
                      </IconButton>
                    </InputAdornment>
                  }
                // sx={{maxWidth: '400px'}}
                />
              )} />

          </Grid>

          <Grid item md={6} xs={12}>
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
                    setValue('status', newValue ? newValue.value : undefined)
                  }}
                />
              )} />
          </Grid>



          <Grid item md={6} xs={12}>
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
                    setValue('priority', newValue ? newValue.value : undefined)
                  }}
                />
              )} />
          </Grid>

        </Grid>
      </AccordionDetails>
      <AccordionActions>
        <Grid container item md={12} xs={12} justifyContent="flex-end">
          <Button variant="contained"
            sx={{ marginRight: '10px' }}
            onClick={() => {
              onRemoveSearchParam()
              reset()
            }}>
            Not Filter
          </Button>
          <Button variant="contained" onClick={() => {
            onUpdateSearchParam()
          }}>
            Filter
          </Button>
        </Grid>
      </AccordionActions>
    </Accordion>


  );
}
