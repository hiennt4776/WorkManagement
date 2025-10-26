"use client";

import * as React from 'react';
import { useCallback } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import { UserInfoPage, UserInfo } from "@/lib/axios/model/user";
import { icons } from "@/components/work-management/layout/icons";
import IconButton from "@mui/material/IconButton";
import { Transition } from "@/components/modal/form-modal";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { UserDetailModal } from "@/components/work-management/user/user-detail";
import { UserEditModal } from "@/components/work-management/user/user-edit";
import { UserResetPasswordModal } from "@/components/work-management/user/user-resetpass";
// import { UserDeleteModal } from "@/components/work-management/user/user-delete";
import { useUser } from "@/hooks/use-user";
import { LockKey } from "@phosphor-icons/react";
import { LockKeyOpen } from "@phosphor-icons/react";
import { useModal } from "@/hooks/use-modal";
import { useState } from "react";
import { LockUser } from "@/components/work-management/user/user-lock";
import { UnLockUser } from "@/components/work-management/user/user-unlock"

interface UsersTableProps {
  userInfoPage: UserInfoPage;
  rowsPerPage?: number;
  triggerRefresh?: () => void;
  onPageChange: (page: number) => void;
}

export function UsersTable({
  userInfoPage,
  rowsPerPage = 0,
  triggerRefresh,
  onPageChange
}: UsersTableProps): React.JSX.Element {
  const [detailViewOpen, setDetailViewOpen] = React.useState(false);
  const [editViewOpen, setEditViewOpen] = React.useState(false);
  const [resetPasswordViewOpen, setResetPasswordViewOpen] = React.useState(false);
  const [deleteViewOpen, setDeleteViewOpen] = React.useState(false);
  const [currentUserId, setCurrentUserId] = React.useState<number | undefined>();
  const { open: openlockView, isOpen: lockViewOpen, close: closeLockView } = useModal(false);
  const { open: openUnLockView, isOpen: UnLockViewOpen, close: closeUnLockView } = useModal(false);
  const [lockUser, setLockUser] = useState<UserInfo>()
  const [unLockUser, setUnLockUser] = useState<UserInfo>()
  const { user } = useUser()

  const openDetailView = useCallback((userId: number) => {
    setCurrentUserId(userId)
    setDetailViewOpen(true);
  }, [currentUserId]);
  const closeDetailView = useCallback(() => {
    setDetailViewOpen(false);
  }, []);

  const openResetPasswordView = useCallback((userId: number) => {
    setCurrentUserId(userId)
    setResetPasswordViewOpen(true);
  }, [currentUserId]);
  const closeResetPasswordView = useCallback(() => {
    setResetPasswordViewOpen(false);
  }, []);

  const openEditView = useCallback((userId: number) => {
    setCurrentUserId(userId)
    setEditViewOpen(true);
  }, [currentUserId]);
  const closeEditView = useCallback(() => {
    setEditViewOpen(false);
  }, []);

  const openDeleteView = useCallback((userId: number) => {
    setCurrentUserId(userId)
    setDeleteViewOpen(true);
  }, [currentUserId]);
  const closeDeleteView = useCallback(() => {
    setDeleteViewOpen(false);
  }, []);


  const DetailIcon = icons.detail
  const EditIcon = icons.edit
  const DeleteIcon = icons.delete

  const PasswordIcon = icons.password
  return (
    <>
      <Card>
        <Box sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: '850px' }}>
            <colgroup>

              <col style={{ width: '30%' }} />
              <col style={{ width: '30%' }} />
              <col style={{ width: '15%' }} />
              <col style={{ width: '5%' }} />
              <col style={{ width: '20%' }} />

            </colgroup>
            <TableHead>
              <TableRow>
                <TableCell>User Name</TableCell>
                <TableCell>Employee</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Locked</TableCell>
                <TableCell>Action</TableCell>

              </TableRow>
            </TableHead>
            <TableBody>
              {userInfoPage.content.map((row) => {
                return (
                  <TableRow hover key={row.id}>
                    <TableCell>
                      {row.username}
                    </TableCell>
                    <TableCell>
                      {row.employee.fullName}
                    </TableCell>
                    <TableCell>{row.role.roleName}</TableCell>
                    <TableCell><Checkbox disabled checked={row.isLocked} /></TableCell>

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


                      <IconButton
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        edge="start" color="warning"

                        onClick={() => {
                          openResetPasswordView(row.id ?? 0)
                        }}>
                        <PasswordIcon />
                      </IconButton>
                      {/* <IconButton edge="start" color="error"
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          openDeleteView(row.id ?? 0)
                        }}>
                        <DeleteIcon />
                      </IconButton> */}


                      {row.isLocked ? <IconButton
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          setUnLockUser(row)
                          openUnLockView()
                        }}
                        edge="start"
                        color="success">
                        <LockKeyOpen />
                      </IconButton> : <IconButton
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          setLockUser(row)
                          openlockView()
                        }}
                        edge="start"
                        color="error">
                        <LockKey />



                      </IconButton>}


                      {/* <IconButton edge="start" color="error"
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          openDeleteView(row.id ?? 0)
                        }}>
                        <DeleteIcon />
                      </IconButton> */}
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
          count={userInfoPage.pageable.TotalCount}
          onPageChange={(event, page) => {
            onPageChange(page)
          }}
          page={userInfoPage.pageable.CurrentPage - 1}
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
        <DialogTitle>User Details</DialogTitle>
        <DialogContent dividers>
          <UserDetailModal userId={currentUserId}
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

        <DialogTitle>User Edit</DialogTitle >
        <DialogContent dividers>
          <UserEditModal userId={currentUserId ?? 0}
            afterSubmit={() => {
              closeEditView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>


      <Dialog
        open={resetPasswordViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeResetPasswordView()
        }}
        fullWidth
        maxWidth="lg"
      >

        <DialogTitle>Reset Password</DialogTitle >
        <DialogContent dividers>
          <UserResetPasswordModal userId={currentUserId ?? 0}
            afterSubmit={() => {
              closeResetPasswordView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>


      <Dialog
        open={lockViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeLockView()
        }}
        fullWidth
        maxWidth="lg"
      >

        <DialogTitle>Lock User</DialogTitle>
        <DialogContent dividers>
          {lockUser &&
            <LockUser userInfo={lockUser}
              triggerRefresh={() => {
                closeLockView()
                triggerRefresh?.()
              }}
            />}
        </DialogContent>
      </Dialog>

      <Dialog
        open={UnLockViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeUnLockView()
        }}
        fullWidth
        maxWidth="lg"
      >

        <DialogTitle>Unlock User</DialogTitle>
        <DialogContent dividers>
          {unLockUser &&
            <UnLockUser userInfo={unLockUser}
              triggerRefresh={() => {
                closeUnLockView()
                triggerRefresh?.()
              }}
            />}
        </DialogContent>
      </Dialog>

      {/* <Dialog
        open={deleteViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeDeleteView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>User Delete</DialogTitle>
        <DialogContent dividers>
          <UserDeleteModal userId={currentUserId ?? 0}
            afterSubmit={() => {
              closeDeleteView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>  */}






    </>

  );
}
