'use client';

import * as React from 'react';
import {zodResolver} from '@hookform/resolvers/zod';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import {Controller, useForm} from 'react-hook-form';
import {z as zod} from 'zod';
import Grid from "@mui/material/Grid";
import {addDepartment} from "@/lib/axios/service/department-service";

const schema = zod.object({
  id: zod.number().optional(),
  departmentName: zod.string().min(1, {message: 'Name of department is required.'})
});

type DepartmentValues = zod.infer<typeof schema>;

const defaultValues = {
  id: 0,
  departmentName: ""
} satisfies DepartmentValues;

export function DepartmentForm(props: { triggerRefresh: () => void }): React.JSX.Element {
  const {triggerRefresh} = props
  const [isPending, setIsPending] = React.useState<boolean>(false);

  const {
    control,
    handleSubmit,
    setError,
    formState: {errors},
    reset
  } = useForm<DepartmentValues>({defaultValues, resolver: zodResolver(schema)});

  const onSubmit = React.useCallback(
    async (values: DepartmentValues): Promise<void> => {
      setIsPending(true);

      await addDepartment({
        ...values
      })
      setIsPending(false);
      reset(defaultValues)
      triggerRefresh()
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
              name="departmentName"
              render={({field}) => (
                <FormControl error={Boolean(errors.departmentName)} fullWidth>
                  <InputLabel>Department Name</InputLabel>
                  <OutlinedInput
                    {...field}
                    label="Department Name"
                    type="text"
                  />
                  {errors.departmentName ? <FormHelperText>{errors.departmentName.message}</FormHelperText> : null}
                </FormControl>
              )}
            />
          </Grid>
          {errors.root ? <Alert color="error">{errors.root.message}</Alert> : null}

          <Grid container item md={12} xs={12}  justifyContent="flex-end">
            <Button disabled={isPending} type="submit" variant="contained">
              Save
            </Button>
          </Grid>
        </Grid>
      </form>
    </Stack>
  );
}
