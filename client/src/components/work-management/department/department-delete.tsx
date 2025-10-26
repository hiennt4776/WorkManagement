'use client';

import * as React from 'react';
import {zodResolver} from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import {Controller, useForm} from 'react-hook-form';
import {z as zod} from 'zod';
import Grid from "@mui/material/Grid";
import {deleteDepartment} from "@/lib/axios/service/department-service";
import {Department} from "@/lib/axios/model/department";


const schema = zod.object({
  id: zod.number(),
  departmentName: zod.string().min(1, {message: 'Name of department is required.'})
});

type DepartmentValues = zod.infer<typeof schema>;

export function DepartmentDelete(props: {  department: Department, triggerRefresh: () => void }): React.JSX.Element {
  const {triggerRefresh, department} = props
  const [isPending, setIsPending] = React.useState<boolean>(false);
  const {
    control,
    handleSubmit,
      setError,
    formState: {errors}
  } = useForm<DepartmentValues>({
    defaultValues: {
     ...department
    }, resolver: zodResolver(schema)
  });

  const onSubmit = React.useCallback(
    async (_values: DepartmentValues): Promise<void> => {
      setIsPending(true);
      await deleteDepartment(department);
      setIsPending(false);
      triggerRefresh();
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
                  <InputLabel>Department</InputLabel>
                  <OutlinedInput
                    {...field}
                    disabled
                    label="departmentName"
                    type="text"
                  />
                  {errors.departmentName ? <FormHelperText>{errors.departmentName.message}</FormHelperText> : null}
                </FormControl>
              )}
            />
          </Grid>
          
          <Grid container item md={12} xs={12} justifyContent="flex-end">
            <Button disabled={isPending} type="submit" variant="contained"    color="error">
              Delete
            </Button>
          </Grid>
        </Grid>
      </form>
    </Stack>
  );
}
