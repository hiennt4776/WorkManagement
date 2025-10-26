import React, { useEffect, useState } from "react";
import { UserInfo } from "@/lib/axios/model/user";
import { getInfoUserById } from "@/lib/axios/service/user-service";
import Checkbox from "@mui/material/Checkbox";
import dayjs, { Dayjs } from "dayjs";

import Chip from '@mui/material/Chip';
import { handleApiError } from "@/lib/axios/error-handler";
import FormControlLabel from "@mui/material/FormControlLabel";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";



export function UserDetailModal({ userId }: {
    userId?: number

}) {
    const [user, setUser] = useState<UserInfo>()

    const [reset, setReset] = useState<boolean>(true);
    const [, setValue] = React.useState<Dayjs | null>(dayjs(new Date()));

    useEffect(() => {
        if (userId && reset) getInfoUserById(userId).then(data => {
            setUser(data)
            setReset(false)
        }).catch(handleApiError)
    }, [userId, reset])

    return (
        <Stack spacing={4}>
            <Grid container spacing={2}>
                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>User Name</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="User Name"
                            type="text"
                            value={user?.username}
                            readOnly
                        />
                    </FormControl>
                </Grid>
                <Grid item md={6} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Full name</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Full name"
                            type="text"
                            value={user?.employee.fullName}
                            readOnly
                        />
                    </FormControl>
                </Grid>




                <Grid item md={4} xs={12}>
                    <FormControl fullWidth>
                        <InputLabel shrink>Role</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Role"
                            type="text"
                            value={user?.role.roleName}
                            readOnly
                        />
                    </FormControl>
                </Grid>


                <Grid item md={2} xs={12}>
                    <FormControlLabel control={<Checkbox readOnly checked={(user?.isLocked) ? true : false} />}
                        label="Locked" />
                </Grid>

                <Grid item md={6} xs={12}>
                    <FormControl fullWidth
                        sx={{ display: (user?.isLocked) ? 'inline-flex' : 'none' }}
                    >
                        <InputLabel shrink>Reason Locked</InputLabel>
                        <OutlinedInput
                            multiline notched
                            label="Reason Locked"
                            type="text"
                            value={user?.reasonLock}
                            readOnly
                        />
                    </FormControl>
                </Grid>






                <Grid item md={12} xs={12}>
                    <Divider />
                </Grid>

            </Grid>
        </Stack>
    )
}
