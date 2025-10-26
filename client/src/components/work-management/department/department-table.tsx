"use client";

import * as React from 'react';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';

import { useSelection } from '@/hooks/use-selection';
import IconButton from "@mui/material/IconButton";
import { icons } from "@/components/work-management/layout/icons";
import { Department, DepartmentPage } from "@/lib/axios/model/department";

import { useModal } from "@/hooks/use-modal";
import { Transition } from "@/components/modal/form-modal";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { DepartmentEdit } from "@/components/work-management/department/department-edit";
import { DepartmentDelete } from "@/components/work-management/department/department-delete";
import { useUser } from "@/hooks/use-user";

interface DepartmentTableProps {
  departmentPage: DepartmentPage;
  rowsPerPage?: number;
  triggerRefresh?: () => void;
  onPageChange: (page: number) => void;
}

export function DepartmentTable({
  departmentPage,
  rowsPerPage = 0,
  onPageChange,
  triggerRefresh
}: DepartmentTableProps): React.JSX.Element {
  const { isOpen: isEditViewOpen, open: openEditView, close: closeEditView } = useModal(false);
  const { isOpen: isDeleteViewOpen, open: openDeleteView, close: closeDeleteView } = useModal(false);
  const { user } = useUser()
  const [currentDepartment, setCurrentDepartment] = useState<Department>()
  const rowIds = React.useMemo(() => {
    return departmentPage.content.map((department) => department.id);
  }, [departmentPage]);

  const { selected } = useSelection(rowIds);


  const EditIcon = icons.edit
  const DeleteIcon = icons.delete

  return (
    <Card>
      <Box sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: '800px' }}>
          <TableHead>
            <TableRow>
              <TableCell>Department</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {departmentPage.content.map((row) => {
              const isSelected = selected?.has(row.id);

              return (
                <TableRow hover key={row.id} selected={isSelected}>

                  <TableCell>
                    {row.departmentName}
                  </TableCell>

                  <TableCell align="right">
                    <IconButton
                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                      onClick={() => {
                        setCurrentDepartment(row)
                        openEditView()
                      }}
                      edge="start"
                      color="info">
                      <EditIcon />
                    </IconButton>

                    <IconButton
                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                      onClick={() => {
                        setCurrentDepartment(row)
                        openDeleteView()
                      }}
                      edge="start"
                      color="info">
                      <DeleteIcon color="red" />
                    </IconButton>
                  </TableCell>

                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Divider />
      <TablePagination
        component="div"
        count={departmentPage.pageable.TotalCount}
        onPageChange={(event, page) => {
          onPageChange(page)
        }}
        page={departmentPage.pageable.CurrentPage - 1}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[20]}
      />
      <Dialog
        open={isEditViewOpen}
        TransitionComponent={Transition}
        onClose={closeEditView}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Edit Department</DialogTitle>
        <DialogContent dividers>
          {currentDepartment &&
            <DepartmentEdit department={currentDepartment}
              triggerRefresh={() => {
                closeEditView()
                triggerRefresh?.()
              }} />}
        </DialogContent>
      </Dialog>

      <Dialog
        open={isDeleteViewOpen}
        TransitionComponent={Transition}
        onClose={closeDeleteView}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Delete Department</DialogTitle>
        <DialogContent dividers>
          {currentDepartment &&
            <DepartmentDelete department={currentDepartment}
              triggerRefresh={() => {
                closeDeleteView()
                triggerRefresh?.()
              }} />}
        </DialogContent>
      </Dialog>
    </Card>
  );
}
