"use client";
import * as React from 'react';
import {useCallback, useEffect, useState} from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import {Plus as PlusIcon} from '@phosphor-icons/react/dist/ssr/Plus';
import {Dialog, DialogContent, DialogTitle} from "@mui/material";
import {Transition} from "@/components/modal/form-modal";
import {handleApiError} from "@/lib/axios/error-handler";
import {useSearch} from "@/hooks/use-search";
import {useRefresh} from "@/hooks/use-refresh";
//import {CauHinh, CauHinhPage} from "@/lib/axios/model/cau-hinh";
import {DepartmentPage} from "@/lib/axios/model/department";
import {getListDepartments} from "@/lib/axios/service/department-service";
import {DepartmentTable} from "@/components/work-management/department/department-table";
import {DepartmentForm} from "@/components/work-management/department/department-form";
import {useModal} from "@/hooks/use-modal";
import {useUser} from "@/hooks/use-user";

export default function Page(): React.JSX.Element {
  const {searchParams, addSearchParam} = useSearch()
  const page = Number(searchParams.get('page') ?? 1)
  const rowsPerPage = Number(searchParams.get('size') ?? 20)
  const {refresh, toggleRefresh} = useRefresh()
  const {isOpen, open, close} = useModal(false)
  const [departments, setDepartments] = useState<DepartmentPage>();
  const {user} = useUser()
  const changePage = useCallback((changedPage: number) => {
    addSearchParam('page', (changedPage + 1).toString())
  }, [])

  useEffect(() => {
    getListDepartments(page, rowsPerPage)
      .then(value => {
        setDepartments(value)
      })
      .catch(handleApiError)
  }, [refresh])

  return (
    <>
      <title>Department</title>
      <Stack spacing={3}>
        <Stack direction="row" spacing={3}>
          <Stack spacing={1} sx={{flex: '1 1 auto'}}>
            <Typography variant="h4">List of Department</Typography>
          </Stack>
       
            {user && ( 
              (user.roles.includes('ADMIN') || user.roles.includes('DIRECTOR')) && (
                <div>
                <Button onClick={open} startIcon={<PlusIcon fontSize="var(--icon-fontSize-md)"/>}
                        variant="contained">
                  Create
                </Button>
                  </div>
            )
              )}
 
        </Stack>
        {departments && <DepartmentTable
          onPageChange={changePage}
          departmentPage={departments}
          rowsPerPage={20}
          triggerRefresh={toggleRefresh}
        />}
      </Stack>
      <Dialog
        open={isOpen}
        TransitionComponent={Transition}
        onClose={close}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Create New Department</DialogTitle>
        <DialogContent dividers>
          <DepartmentForm triggerRefresh={() => {
            close()
            toggleRefresh()
          }}/>
        </DialogContent>
      </Dialog>
    </>
  );
}

