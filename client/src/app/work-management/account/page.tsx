'use client'
import * as React from 'react';
import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import { AccountDetailsForm } from '@/components/work-management/account/account-details-form';
import { ChangePasswordForm } from "@/components/work-management/account/change-password-form";
import { useUser } from "@/hooks/use-user";
import { getEmployeeByUserId, } from "@/lib/axios/service/employee-service";
import { handleApiError } from "@/lib/axios/error-handler";
import { getEmployeeById, deleteEmployeeById } from "@/lib/axios/service/employee-service";
import { EmployeeDetail } from "@/lib/axios/model/employee";
export default function Page(): React.JSX.Element {
    const { user } = useUser()
    const [employee, setEmployee] = useState<EmployeeDetail>()
    const triggerRefresh = () => {
        if (user) {
            console.log(user)
            getEmployeeByUserId(parseInt(user.id))
                .then(res => {
                    if (res && typeof res.id === 'number') {
                        setEmployee(res as EmployeeDetail);
                    } else {
                        setEmployee(undefined);
                    }
                })
                .catch(handleApiError);
        }

    };
    useEffect(() => {
        triggerRefresh();

    }, []);
    return (
        <>
            <title>Personal Profile</title>
            <Stack spacing={3}>
                <div>
                    <Typography variant="h4">Account</Typography>
                </div>
                <Grid container spacing={3}>

                    <Grid lg={6} md={6} xs={12}>
                        {employee && <AccountDetailsForm employee={employee} />}

                    </Grid>
                    <Grid lg={6} md={6} xs={12}>
                        <ChangePasswordForm />
                    </Grid>
                </Grid>
            </Stack>
        </>
    );
}
