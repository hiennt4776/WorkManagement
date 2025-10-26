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
import { UserQueries, UserRole, UserLockValueOptions, UserRoleValueOptions } from "@/lib/axios/model/user";
import { Controller, useForm } from "react-hook-form";
import { userFilterSchema, UserFilterValues } from "@/lib/schema/user";
import { zodResolver } from "@hookform/resolvers/zod";
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import { CaretDown } from '@phosphor-icons/react';

import dayjs from "dayjs";

export function UserSearch(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const {
    control,
    getValues,
    setValue,
    reset
  } = useForm<UserFilterValues>({
    resolver: zodResolver(userFilterSchema)
  })

  const onUpdateSearchParam = useCallback(() => {
    addQuery([
      {
        name: UserQueries.username,
        value: getValues('username') ?? ''
      },
      {
        name: UserQueries.role,
        value: getValues('role') ?? ''
      },
      {
        name: UserQueries.isLocked,
        value: getValues('isLocked') ?? ''
      },


    ])
  }, [addQuery, getValues])

  const onRemoveSearchParam = useCallback(() => {
    addQuery([
      {
        name: UserQueries.username,
        value: ''
      },
      {
        name: UserQueries.role,
        value: ''
      },
      {
        name: UserQueries.isLocked,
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
          {/* 
          <Grid item md={12} xs={12}>
            <Divider textAlign="left">User Name</Divider>
          </Grid> */}

          <Grid item md={4} xs={12}>
            <Controller
              control={control}
              name="username"
              render={({ field }) => (
                <OutlinedInput
                  {...field}
                  fullWidth
                  placeholder="User Name Filter..."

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
              name="role"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  options={UserRoleValueOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) => option.value === value?.value}
                  value={UserRoleValueOptions.find(option => option.value === field.value) || null}
                  renderInput={(params: AutocompleteRenderInputParams) => {
                    return <TextField {...params}
                      inputProps={{ ...params.inputProps }}
                      InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                      label="role" />
                  }}
                  onChange={(e, newValue) => {
                    setValue('role', newValue ? newValue.value : undefined)
                  }}
                />
              )} />
          </Grid>

          <Grid item md={4} xs={12}>
            <Controller
              name="isLocked"
              control={control}
              render={({ field }) => (
                <Autocomplete
                  {...field}
                  options={UserLockValueOptions}
                  getOptionLabel={(option) => option.label}
                  isOptionEqualToValue={(option, value) => option.value === value?.value}
                  value={UserLockValueOptions.find(option => option.value === field.value) || null}
                  renderInput={(params: AutocompleteRenderInputParams) => {
                    return <TextField {...params}
                      inputProps={{ ...params.inputProps }}
                      InputLabelProps={{ ...params.InputLabelProps, shrink: true }}
                      label="Locked" />
                  }}
                  onChange={(e, newValue) => {
                    setValue('isLocked', newValue ? newValue.value : undefined)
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
