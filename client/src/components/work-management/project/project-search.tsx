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
import { ProjectQueries, ProjectsStatusValueOptions } from "@/lib/axios/model/project";
import { Controller, useForm } from "react-hook-form";
import { projectFilterSchema, ProjectFilterValues } from "@/lib/schema/project";
import { zodResolver } from "@hookform/resolvers/zod";
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { CaretDown } from '@phosphor-icons/react';

import dayjs from "dayjs";

export function ProjectSearch(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const fromParam = getQuery(ProjectQueries.from)
  const toParam = getQuery(ProjectQueries.to)
  const {
    control,
    getValues,
    setValue,
    reset
  } = useForm<ProjectFilterValues>({
    resolver: zodResolver(projectFilterSchema)
  })



  const onUpdateSearchParam = useCallback(() => {
    addQuery([
      {
        name: ProjectQueries.projectName,
        value: getValues('projectName') ?? ''
      },
      {
        name: ProjectQueries.status,
        value: getValues('status') ?? ''
      },
      {
        name: ProjectQueries.from,
        value: getValues('from') ?? ''
      },
      {
        name: ProjectQueries.to,
        value: getValues('to') ?? ''
      },

    ])
  }, [addQuery, getValues])

  const onRemoveSearchParam = useCallback(() => {
    addQuery([
      {
        name: ProjectQueries.projectName,
        value: ''
      },
      {
        name: ProjectQueries.status,
        value: ''
      },
      {
        name: ProjectQueries.from,
        value: ''
      },
      {
        name: ProjectQueries.to,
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
            <Divider textAlign="left">Project Name</Divider>
          </Grid>

          <Grid item md={12} xs={12}>
            <Controller
              control={control}
              name="projectName"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="Project Name Filter..."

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


          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Status</Divider>
          </Grid>

          <Grid item md={12} xs={12}>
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
                    setValue('status', newValue ? newValue.value : undefined)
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
