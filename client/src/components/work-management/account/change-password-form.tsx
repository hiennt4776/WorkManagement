'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import { Controller, useForm } from 'react-hook-form';
import { userSchemaChangePassword, UserSchemaChangePassword, toUser } from "@/lib/schema/user";
import { Employee, EmployeeDetail, EmployeeUpdatePasswordByUser } from "@/lib/axios/model/employee";
import CardContent from "@mui/material/CardContent";
import Divider from "@mui/material/Divider";
import CardActions from "@mui/material/CardActions";
import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import { Eye, EyeClosed } from "@phosphor-icons/react";
import { changePassword } from "@/lib/axios/service/user-service";
import { useUser } from "@/hooks/use-user";
import CardHeader from "@mui/material/CardHeader";

export function ChangePasswordForm(): React.JSX.Element {
  const { user } = useUser()
  const [isPending, setIsPending] = React.useState<boolean>(false);
  const [showOldPass, setShowOldPass] = React.useState<boolean>(false);
  const [showNewPass, setShowNewPass] = React.useState<boolean>(false);
  const [showRepeatNewPass, setShowRepeatNewPass] = React.useState<boolean>(false);
  const toggleOldPass = () => {
    setShowOldPass(cur => !cur);
  }
  const toggleNewPass = () => {
    setShowNewPass(cur => !cur);
  }
  const toggleRepeatNewPass = () => {
    setShowRepeatNewPass(cur => !cur);
  }

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserSchemaChangePassword>({ resolver: zodResolver(userSchemaChangePassword) });

  const onSubmit = React.useCallback(
    async (values: UserSchemaChangePassword) => {

      setIsPending(true);
      if (user) {

        await changePassword(toUser(values));
      }

      setIsPending(false);
    },
    [setError]
  );

  const onInvalid = (errors: any) => {
    console.warn("Validation failed:", errors);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit, onInvalid)}>
      <Card>
        <CardHeader title="Change Password" subheader="..." />
        <Divider />
        <CardContent>
          <Grid container spacing={2}>
            <Grid item md={12} xs={12}>
              <Controller
                control={control}
                name="oldPassword"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.oldPassword)} fullWidth>
                    <InputLabel>Old Password</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Old Password"
                      type={showOldPass ? 'text' : 'password'}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={
                              showOldPass ? 'hide the password' : 'display the password'
                            }
                            onClick={toggleOldPass}
                            edge="end"
                          >
                            {showOldPass ? <Eye /> : <EyeClosed />}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                    {errors.oldPassword ? <FormHelperText>{errors.oldPassword.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item md={12} xs={12}>
              <Controller
                control={control}
                name="newPassword"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.newPassword)} fullWidth>
                    <InputLabel>New Password</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="New Password"
                      type={showNewPass ? 'text' : 'password'}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={
                              showNewPass ? 'hide the password' : 'display the password'
                            }
                            onClick={toggleNewPass}
                            edge="end"
                          >
                            {showNewPass ? <Eye /> : <EyeClosed />}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                    {errors.newPassword ? <FormHelperText>{errors.newPassword.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
            <Grid item md={12} xs={12}>
              <Controller
                control={control}
                name="repeatNewPassword"
                render={({ field }) => (
                  <FormControl error={Boolean(errors.repeatNewPassword)} fullWidth>
                    <InputLabel>Re-enter new password</InputLabel>
                    <OutlinedInput
                      {...field}
                      label="Re-enter new password"
                      type={showRepeatNewPass ? 'hide the password' : 'display the password'}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label={
                              showRepeatNewPass ? 'hide the password' : 'display the password'
                            }
                            onClick={toggleRepeatNewPass}
                            edge="end"
                          >
                            {showRepeatNewPass ? <Eye /> : <EyeClosed />}
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                    {errors.repeatNewPassword ?
                      <FormHelperText>{errors.repeatNewPassword.message}</FormHelperText> : null}
                  </FormControl>
                )}
              />
            </Grid>
          </Grid>
        </CardContent>
        <Divider />
        <CardActions sx={{ justifyContent: 'flex-end' }}>
          <Button disabled={isPending} type="submit" variant="contained">Save</Button>
        </CardActions>
      </Card>
    </form>
  );
}
