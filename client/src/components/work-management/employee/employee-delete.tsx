import React, { useEffect, useState } from "react";
import { EmployeeDetail, EmployeesJobStatusValue, statusMap } from "@/lib/axios/model/employee";
import { getEmployeeById, deleteEmployeeById } from "@/lib/axios/service/employee-service";

import dayjs from "dayjs";

import Chip from '@mui/material/Chip';
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import { Radio, RadioGroup, FormControlLabel } from '@mui/material';
import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";
import Button from '@mui/material/Button';
import { handleApiError } from "@/lib/axios/error-handler";
import { useUser } from "@/hooks/use-user";
export function EmployeeDeleteModal(props: {
    employeeId: number
    afterSubmit: () => void
}): React.JSX.Element {
    const { afterSubmit, employeeId } = props

    const [isPending, setIsPending] = useState(false);
    const [employee, setEmployee] = useState<EmployeeDetail>()

    const [reset, setReset] = useState<boolean>(true);
    const { user } = useUser()
    useEffect(() => {
        if (employeeId && reset) getEmployeeById(employeeId).then(data => {
            setEmployee(data)
            setReset(false)
        }).catch(handleApiError)
    }, [employeeId, reset])

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsPending(true);
            if (!employeeId) return;
            await deleteEmployeeById(employeeId);
            setReset(true);

            afterSubmit()
        } catch (err) {
            handleApiError(err);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <form onSubmit={onSubmit}>
            <Stack spacing={4}>
                <Grid container spacing={2}>
                    <Grid item md={9} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Employee Name</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Employee Name"
                                type="text"
                                value={employee?.fullName}
                                readOnly
                            />
                        </FormControl>
                    </Grid>

                    <Grid item md={3} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Gender</InputLabel>
                            <RadioGroup
                                row
                                value={employee?.gender === true ? "true" : "false"}
                            >
                                <FormControlLabel value="true" control={<Radio />} label="Male" />
                                <FormControlLabel value="false" control={<Radio />} label="Female" />
                            </RadioGroup>
                        </FormControl>


                    </Grid>


                    <Grid item md={4} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Date Of Birth</InputLabel>
                            <DatePicker
                                format="YYYY-MM-DD"
                                label="Date Of Birth"
                                value={dayjs(employee?.dateOfBirth)}

                                readOnly
                            />
                        </FormControl>
                    </Grid>


                    <Grid item md={4} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Email</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Email"
                                type="text"
                                value={employee?.email}
                                readOnly
                            />
                        </FormControl>
                    </Grid>

                    <Grid item md={4} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Phone Number</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Phone Number"
                                type="text"
                                value={employee?.phoneNumber}
                                readOnly
                            />
                        </FormControl>
                    </Grid>

                    <Grid item md={12} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Address</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Address"
                                type="text"
                                value={employee?.address}
                                readOnly
                            />
                        </FormControl>
                    </Grid>
                    <Grid item md={4} xs={12}>

                        <Typography variant="h6">
                            Status:
                            {employee?.jobStatus &&

                                <Typography variant="body1" component="span">
                                    <Chip
                                        color={statusMap[employee.jobStatus as EmployeesJobStatusValue].color}
                                        label={statusMap[employee.jobStatus as EmployeesJobStatusValue].label}
                                        size="medium"
                                    />
                                </Typography>

                            }
                        </Typography>

                    </Grid>

                    <Grid item md={4} xs={12}>
                        <FormControl fullWidth>
                            <InputLabel shrink>Department</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Department"
                                type="text"
                                value={employee?.department?.departmentName}
                                readOnly
                            />
                        </FormControl>
                    </Grid>


                    <Grid item md={4} xs={12}>
                        <FormControl fullWidth
                            sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR') || user?.roles.includes('MANAGER')) ? 'inline-flex' : 'none' }}
                        >
                            <InputLabel shrink>Salary</InputLabel>
                            <OutlinedInput
                                multiline notched
                                label="Salary"
                                type="number"
                                inputProps={{ min: 1 }}
                                value={employee?.salary || ''}
                                readOnly
                            />
                        </FormControl>
                    </Grid>



                    <Grid item md={12} xs={12}>
                        <Divider />
                    </Grid>


                    <Grid container item md={12} xs={12} justifyContent="flex-end">
                        <Button disabled={isPending} type="submit" variant="contained" color="error">
                            Delete
                        </Button>
                    </Grid>
                </Grid>
            </Stack>



        </form >
    );
}
