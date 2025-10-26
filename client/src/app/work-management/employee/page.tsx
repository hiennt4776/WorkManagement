"use client";
import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Plus as PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { Transition } from "@/components/modal/form-modal";
import { EmployeesTable } from "@/components/work-management/employee/employees-table";
import { EmployeeSearch } from "@/components/work-management/employee/employee-search";
import { EmployeeForm } from "@/components/work-management/employee/employee-form";
import { getSearchEmployee } from "@/lib/axios/service/employee-service";
import { EmployeePage, EmployeesJobStatusValue } from "@/lib/axios/model/employee";
import { useSearch } from "@/hooks/use-search";
import { useRefresh } from "@/hooks/use-refresh";
import { handleApiError } from "@/lib/axios/error-handler";
import { EmployeeQueries } from "@/lib/axios/model/employee";
import { useModal } from "@/hooks/use-modal";
import { useUser } from "@/hooks/use-user";


export default function Page(): React.JSX.Element {
    const { getQuery, addQuery } = useSearch()
    const { refresh, toggleRefresh } = useRefresh()
    const { isOpen: employeeViewOpen, open: openEmployeeView, close: closeEmployeeView } = useModal(false);

    const [employees, setEmployees] = useState<EmployeePage>()
    const { user } = useUser()
    const fullNameParam = getQuery(EmployeeQueries.fullName)
    const emailParam = getQuery(EmployeeQueries.email)
    const addressParam = getQuery(EmployeeQueries.address)
    const departmentParam = getQuery(EmployeeQueries.department)
    const phoneNumberParam = getQuery(EmployeeQueries.phoneNumber)
    const jobStatusParam = getQuery(EmployeeQueries.jobStatus)
    const fromParam = getQuery(EmployeeQueries.from)
    const toParam = getQuery(EmployeeQueries.to)
    const pageParam = getQuery(EmployeeQueries.pageNumber) ?? '1'
    const changePage = useCallback((changedPage: number) => {
        addQuery([
            { name: EmployeeQueries.pageNumber, value: (changedPage + 1).toString() }
        ])
    }, [addQuery])

    useEffect(() => {
        getSearchEmployee({
            pageNumber: Number(pageParam),
            pageSize: 20,
            fullName: fullNameParam ?? undefined,
            email: emailParam ?? undefined,
            address: addressParam ?? undefined,
            phoneNumber: phoneNumberParam ?? undefined,
            jobStatus: jobStatusParam ? (jobStatusParam as EmployeesJobStatusValue) : undefined,
            to: toParam,
            from: fromParam,

        })
            .then(value => {
                setEmployees(value)
            })
            .catch(handleApiError)
    }, [
        refresh,
        fullNameParam,
        emailParam,
        addressParam,
        departmentParam,
        phoneNumberParam,
        jobStatusParam,
        fromParam,
        toParam,
        pageParam
    ])
    return (
        <>
            <title>Employee</title>
            <Stack spacing={3}>
                <Stack direction="row" spacing={3}>


                    <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
                        <Typography variant="h4">Employee List</Typography>

                    </Stack>

                    {user && (
                        (user.roles.includes('ADMIN') || user.roles.includes('DIRECTOR')) && (
                            <div>
                                <Button
                                    onClick={openEmployeeView}
                                    startIcon={<PlusIcon fontSize="var(--icon-fontSize-md)" />}
                                    variant="contained">
                                    Add Employee
                                </Button>
                            </div>
                        )
                    )}
                </Stack>
                <EmployeeSearch />


                {employees &&
                    <EmployeesTable
                        onPageChange={changePage}
                        employeePage={employees}
                        rowsPerPage={20}
                        triggerRefresh={toggleRefresh}
                    />
                }
            </Stack>

            <Dialog
                open={employeeViewOpen}
                TransitionComponent={Transition}
                onClose={closeEmployeeView}


                fullWidth
                maxWidth="lg"
            >
                <DialogTitle>Create Employee</DialogTitle>
                <DialogContent dividers>
                    <EmployeeForm afterSubmit={() => {
                        closeEmployeeView()
                        toggleRefresh()
                    }} />
                </DialogContent>
            </Dialog>


        </>
    );
}

