'use client';

import * as React from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import { Employee, EmployeeDetail, EmployeeEditByUser } from "@/lib/axios/model/employee";
import { Controller, useForm } from "react-hook-form";
import { editEmployeeByUserId, getEmployeeByUserId } from "@/lib/axios/service/employee-service";
import { employeeEditByUserSchema, EmployeeEditByUserValues } from "@/lib/schema/employee";
import { zodResolver } from "@hookform/resolvers/zod";
import FormHelperText from "@mui/material/FormHelperText";
import Grid from "@mui/material/Grid";
import { toast } from "sonner";


function transform(employeeValues: EmployeeEditByUserValues
): EmployeeEditByUser {
    return {
        ...employeeValues,
        id: employeeValues.id ?? 0,
        email: employeeValues.email,
        phoneNumber: employeeValues.phoneNumber,
        address: employeeValues.address,

    }
}


export function AccountDetailsForm({ employee }: { employee: EmployeeDetail }): React.JSX.Element {
    const [isPending, setIsPending] = React.useState<boolean>(false);

    const {
        control,
        handleSubmit,
        setError,
        formState: { errors }
    } = useForm<EmployeeEditByUserValues>({
        defaultValues: {
            ...employee,
            email: employee.email,
            address: employee.address,
            phoneNumber: employee.phoneNumber

        }, resolver: zodResolver(employeeEditByUserSchema)
    });

    const onSubmit = React.useCallback(
        async (values: EmployeeEditByUserValues): Promise<void> => {
            setIsPending(true);

            const employeeResult = await editEmployeeByUserId(transform(values))

            if (employeeResult) {
                toast.success('Update success.')
            }
            setIsPending(false);
        },
        [setError]
    );

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Card>
                <CardHeader subheader="Editable information" title="Personal profile" />

                <Divider />
                <CardContent>
                    <Grid container spacing={2}>

                        <Grid item md={12} xs={12}>
                            <FormControl fullWidth>
                                <InputLabel shrink>Employee Name</InputLabel>
                                <OutlinedInput
                                    multiline notched
                                    label="Employee Name"
                                    type="text"
                                    value={employee?.fullName}
                                    disabled
                                />
                            </FormControl>
                        </Grid>
                        <Grid item md={6} xs={12}>
                            <Controller
                                control={control}
                                name="email"
                                render={({ field }) => (
                                    <FormControl error={Boolean(errors.email)} fullWidth>
                                        <InputLabel>Email</InputLabel>
                                        <OutlinedInput
                                            {...field}
                                            label="Email"
                                            type="text"
                                        />
                                        {errors.email ? <FormHelperText>{errors.email.message}</FormHelperText> : null}
                                    </FormControl>
                                )}
                            />
                        </Grid>

                        <Grid item md={6} xs={12}>
                            <Controller
                                control={control}
                                name="phoneNumber"
                                render={({ field }) => (
                                    <FormControl error={Boolean(errors.phoneNumber)} fullWidth>
                                        <InputLabel>Phone Number</InputLabel>
                                        <OutlinedInput
                                            {...field}
                                            label="Phone Number"
                                            type="text"
                                        />
                                        {errors.phoneNumber ? <FormHelperText>{errors.phoneNumber.message}</FormHelperText> : null}
                                    </FormControl>
                                )}
                            />
                        </Grid>


                        <Grid item md={12} xs={12}>
                            <Controller
                                control={control}
                                name="address"
                                render={({ field }) => (
                                    <FormControl error={Boolean(errors.address)} fullWidth>
                                        <InputLabel>Address</InputLabel>
                                        <OutlinedInput
                                            {...field}
                                            label="Address"
                                            type="text"
                                        />
                                        {errors.address ? <FormHelperText>{errors.address.message}</FormHelperText> : null}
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
    )
        ;
}
