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
import { EmployeeQueries, EmployeesJobStatusValue, EmployeesJobStatusValueOptions } from "@/lib/axios/model/employee";
import { Controller, useForm } from "react-hook-form";
import { employeeFilterSchema, EmployeeFilterValues } from "@/lib/schema/employee";
import { zodResolver } from "@hookform/resolvers/zod";
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { CaretDown } from '@phosphor-icons/react';

import dayjs from "dayjs";

export function EmployeeSearch(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const fromParam = getQuery(EmployeeQueries.from)
  const toParam = getQuery(EmployeeQueries.to)
  const {
    control,
    getValues,
    setValue,
    reset
  } = useForm<EmployeeFilterValues>({
    resolver: zodResolver(employeeFilterSchema)
  })



  const onUpdateSearchParam = useCallback(() => {
    addQuery([
      {
        name: EmployeeQueries.fullName,
        value: getValues('fullName') ?? ''
      },
      {
        name: EmployeeQueries.email,
        value: getValues('email') ?? ''
      },
      {
        name: EmployeeQueries.phoneNumber,
        value: getValues('phoneNumber') ?? ''
      },
      {
        name: EmployeeQueries.jobStatus,
        value: getValues('jobStatus') ?? ''
      },
      {
        name: EmployeeQueries.from,
        value: getValues('from') ?? ''
      },
      {
        name: EmployeeQueries.to,
        value: getValues('to') ?? ''
      },

    ])
  }, [addQuery, getValues])

  const onRemoveSearchParam = useCallback(() => {
    addQuery([
      {
        name: EmployeeQueries.fullName,
        value: ''
      },
      {
        name: EmployeeQueries.email,
        value: ''
      },
      {
        name: EmployeeQueries.phoneNumber,
        value: ''
      },
      {
        name: EmployeeQueries.jobStatus,
        value: ''
      },
      {
        name: EmployeeQueries.from,
        value: ''
      },
      {
        name: EmployeeQueries.to,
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
            <Controller
              control={control}
              name="fullName"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="Employee Name Filter..."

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

          <Grid item md={4} xs={12}>
            <Controller
              control={control}
              name="email"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="Email Filter..."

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

          <Grid item md={4} xs={12}>
            <Controller
              control={control}
              name="phoneNumber"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="Phone Number Filter..."

                  value={field.value}
                  endAdornment={
                    <InputAdornment position="start">
                      <IconButton onClick={onUpdateSearchParam}>
                        <MagnifyingGlassIcon fontSize="var(--icon-fontSize-md)" />
                      </IconButton>
                    </InputAdornment>
                  }
                />
              )} />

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
                    setValue('jobStatus', newValue ? newValue.value : undefined)
                  }}
                />
              )} />
          </Grid>

          <Grid item md={12} xs={12}>
            <Controller
              control={control}
              name="address"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="address"

                  value={field.value}
                  endAdornment={
                    <InputAdornment position="start">
                      <IconButton onClick={onUpdateSearchParam}>
                        <MagnifyingGlassIcon fontSize="var(--icon-fontSize-md)" />
                      </IconButton>
                    </InputAdornment>
                  }
                />
              )} />

          </Grid>

          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Day Of Birth</Divider>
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
