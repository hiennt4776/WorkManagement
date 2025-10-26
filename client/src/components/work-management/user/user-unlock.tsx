'use client';

import * as React from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import { Controller, useForm } from 'react-hook-form';
import { z as zod } from 'zod';
import { unLockUser } from "@/lib/axios/service/user-service";
import Grid from "@mui/material/Grid";
import { User } from "@/lib/axios/model/user";
import { UserInfo } from "@/lib/axios/model/user";

const schema = zod.object({
    id: zod.number(),
    reasonLock: zod.string()
});

type UnLockValues = zod.infer<typeof schema>;

export function UnLockUser(props: { userInfo: UserInfo, triggerRefresh: () => void }): React.JSX.Element {
    const { triggerRefresh, userInfo } = props
    const [isPending, setIsPending] = React.useState<boolean>(false);
    const {
        control,
        handleSubmit,
        setError,
        formState: { errors }
    } = useForm<UnLockValues>({
        defaultValues: {
            ...userInfo,
            reasonLock: userInfo.reasonLock ?? ''
        }, resolver: zodResolver(schema)
    });

    const onSubmit = React.useCallback(
        async (values: UnLockValues): Promise<void> => {
            setIsPending(true);
            await unLockUser({
                id: userInfo.id,
                reasonLock: values.reasonLock
            })
            setIsPending(false);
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
                            name="reasonLock"
                            render={({ field }) => (
                                <FormControl error={Boolean(errors.reasonLock)} fullWidth>
                                    <InputLabel>Reason Lock</InputLabel>
                                    <OutlinedInput
                                        {...field}
                                        label="Reason Lock"
                                        type="text"
                                    />
                                    {errors.reasonLock ? <FormHelperText>{errors.reasonLock.message}</FormHelperText> : null}
                                </FormControl>
                            )}
                        />
                    </Grid>
                    <Grid container item md={12} xs={12} justifyContent="flex-end">
                        <Button disabled={isPending} type="submit" variant="contained">
                            Unlock User
                        </Button>
                    </Grid>
                </Grid>
            </form>
        </Stack>
    );
}
