"use client";

import * as React from 'react';
import { useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
//import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import { EmployeePage, statusMap } from "@/lib/axios/model/employee";
import Chip from '@mui/material/Chip';
import { icons } from "@/components/work-management/layout/icons";
import IconButton from "@mui/material/IconButton";
import { Transition } from "@/components/modal/form-modal";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { EmployeeDetailModal } from "@/components/work-management/employee/employee-detail";
import { EmployeeEditModal } from "@/components/work-management/employee/employee-edit";
import { EmployeeDeleteModal } from "@/components/work-management/employee/employee-delete";
import { useUser } from "@/hooks/use-user";


interface EmployeesTableProps {
  employeePage: EmployeePage;
  rowsPerPage?: number;
  triggerRefresh?: () => void;
  onPageChange: (page: number) => void;
}

export function EmployeesTable({
  employeePage,
  rowsPerPage = 0,
  triggerRefresh,
  onPageChange
}: EmployeesTableProps): React.JSX.Element {
  const [detailViewOpen, setDetailViewOpen] = React.useState(false);
  const [editViewOpen, setEditViewOpen] = React.useState(false);
  const [deleteViewOpen, setDeleteViewOpen] = React.useState(false);
  const [currentEmployeeId, setCurrentEmployeeId] = React.useState<number | undefined>();
  const { user } = useUser()

  const openDetailView = useCallback((employeeId: number) => {
    setCurrentEmployeeId(employeeId)
    setDetailViewOpen(true);
  }, [currentEmployeeId]);
  const closeDetailView = useCallback(() => {
    setDetailViewOpen(false);
  }, []);

  const openEditView = useCallback((employeeId: number) => {
    setCurrentEmployeeId(employeeId)
    setEditViewOpen(true);
  }, [currentEmployeeId]);
  const closeEditView = useCallback(() => {
    setEditViewOpen(false);
  }, []);

  const openDeleteView = useCallback((employeeId: number) => {
    setCurrentEmployeeId(employeeId)
    setDeleteViewOpen(true);
  }, [currentEmployeeId]);
  const closeDeleteView = useCallback(() => {
    setDeleteViewOpen(false);
  }, []);


  const DetailIcon = icons.detail
  const EditIcon = icons.edit
  const DeleteIcon = icons.delete
  return (
    <>
      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: '850px' }}>
            <colgroup>

              <col style={{ width: '25%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '12%' }} />
              <col style={{ width: '10%' }} />
              <col style={{ width: '17%' }} />

            </colgroup>
            <TableHead>
              <TableRow>
                <TableCell>Employee Name</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Phone Number</TableCell>
                <TableCell>Date Of Birth</TableCell>
                <TableCell>Job Status</TableCell>
                <TableCell>Action</TableCell>

              </TableRow>
            </TableHead>
            <TableBody>
              {employeePage.content.map((row) => {
                const status = (row.jobStatus ?? "TO_DO") as keyof typeof statusMap;
                const statusChip = statusMap[status] ?? { label: 'to do', color: 'default' };

                return (
                  <TableRow hover key={row.id}>
                    <TableCell>
                      {row.fullName}
                    </TableCell>
                    <TableCell>{row.department.departmentName}</TableCell>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.phoneNumber}</TableCell>
                    <TableCell>{row.dateOfBirth}</TableCell>
                    <TableCell align="center">
                      <Chip color={statusChip.color} label={statusChip.label} size="small" />
                    </TableCell>
                    <TableCell align="center">
                      <IconButton edge="start" color="info"
                        onClick={() => {
                          openDetailView(row.id ?? 0)
                        }}>
                        <DetailIcon />
                      </IconButton>

                      <IconButton
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        edge="start" color="success"

                        onClick={() => {
                          openEditView(row.id ?? 0)
                        }}>
                        <EditIcon />
                      </IconButton>

                      <IconButton edge="start" color="error"
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          openDeleteView(row.id ?? 0)
                        }}>
                        <DeleteIcon />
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
          count={employeePage.pageable.TotalCount}
          onPageChange={(event, page) => {
            onPageChange(page)
          }}
          page={employeePage.pageable.CurrentPage - 1}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[20]}
        />
      </Card>
      <Dialog
        open={detailViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeDetailView()
          triggerRefresh?.()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Employee Details</DialogTitle>
        <DialogContent dividers>
          <EmployeeDetailModal employeeId={currentEmployeeId}

          />
        </DialogContent>
      </Dialog>



      <Dialog
        open={editViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeEditView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Employee Edit</DialogTitle>
        <DialogContent dividers>
          <EmployeeEditModal employeeId={currentEmployeeId ?? 0}
            afterSubmit={() => {
              closeEditView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleteViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeDeleteView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Employee Delete</DialogTitle>
        <DialogContent dividers>
          <EmployeeDeleteModal employeeId={currentEmployeeId ?? 0}
            afterSubmit={() => {
              closeDeleteView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>





    </>

  );
}
