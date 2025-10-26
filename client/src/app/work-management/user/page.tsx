"use client";
import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Plus as PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { Transition } from "@/components/modal/form-modal";
import { UsersTable } from "@/components/work-management/user/users-table";
import { UserSearch } from "@/components/work-management/user/user-search";
import { UserForm } from "@/components/work-management/user/user-form";
import { getSearchUser } from "@/lib/axios/service/user-service";
import { UserInfoPage, UserRole, UserLock } from "@/lib/axios/model/user";
import { useSearch } from "@/hooks/use-search";
import { useRefresh } from "@/hooks/use-refresh";
import { handleApiError } from "@/lib/axios/error-handler";
import { UserQueries } from "@/lib/axios/model/user";
import { useModal } from "@/hooks/use-modal";
import { useUser } from "@/hooks/use-user";

export default function Page(): React.JSX.Element {
    const { getQuery, addQuery } = useSearch()
    const { refresh, toggleRefresh } = useRefresh()
    const { isOpen: userViewOpen, open: openUserView, close: closeUserView } = useModal(false);

    const [users, setUsers] = useState<UserInfoPage>()
    const { user } = useUser()
    const usernameParam = getQuery(UserQueries.username)
    const roleParam = getQuery(UserQueries.role)
    const isLockedParam = getQuery(UserQueries.isLocked)
    const pageParam = getQuery(UserQueries.pageNumber) ?? '1'
    const changePage = useCallback((changedPage: number) => {
        addQuery([
            { name: UserQueries.pageNumber, value: (changedPage + 1).toString() }
        ])
    }, [addQuery])

    useEffect(() => {
        getSearchUser({
            pageNumber: Number(pageParam),
            pageSize: 20,
            username: usernameParam ?? undefined,
            role: roleParam ? (roleParam as UserRole) : undefined,
            isLocked: isLockedParam ? (isLockedParam as UserLock) : undefined,

        })
            .then(value => {
                setUsers(value)
            })
            .catch(handleApiError)
    }, [
        refresh,
        usernameParam,
        roleParam,
        isLockedParam,
        pageParam
    ])
    return (
        <>
            <title>User</title>
            <Stack spacing={3}>
                <Stack direction="row" spacing={3}>


                    <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
                        <Typography variant="h4">User List</Typography>

                    </Stack>

                    {user && (
                        (user.roles.includes('ADMIN') || user.roles.includes('DIRECTOR')) && (
                            <div>
                                <Button
                                    onClick={openUserView}
                                    startIcon={<PlusIcon fontSize="var(--icon-fontSize-md)" />}
                                    variant="contained">
                                    Add User
                                </Button>
                            </div>
                        )
                    )}

                </Stack>
                <UserSearch />


                {users &&
                    <UsersTable
                        onPageChange={changePage}
                        userInfoPage={users}
                        rowsPerPage={20}
                        triggerRefresh={toggleRefresh}
                    />
                }
            </Stack>

            <Dialog
                open={userViewOpen}
                TransitionComponent={Transition}
                onClose={closeUserView}


                fullWidth
                maxWidth="lg"
            >
                <DialogTitle>Create User</DialogTitle>
                <DialogContent dividers>
                    <UserForm afterSubmit={() => {
                        closeUserView()

                        toggleRefresh()
                    }} />
                </DialogContent>
            </Dialog>


        </>
    );
}

