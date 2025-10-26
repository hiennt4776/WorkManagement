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
import { ProjectPage, statusMap } from "@/lib/axios/model/project";
import Chip from '@mui/material/Chip';
import { icons } from "@/components/work-management/layout/icons";
import IconButton from "@mui/material/IconButton";
import { Transition } from "@/components/modal/form-modal";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { ProjectDetailModal } from "@/components/work-management/project/project-detail";
import { ProjectEditModal } from "@/components/work-management/project/project-edit";
import { ProjectDeleteModal } from "@/components/work-management/project/project-delete";
import { useUser } from "@/hooks/use-user";
import { Paperclip } from "@phosphor-icons/react";
import { useModal } from "@/hooks/use-modal";
import { ProjectDocumentModal } from "@/components/work-management/project/project-document";

interface ProjectsTableProps {
  projectPage: ProjectPage;
  rowsPerPage?: number;
  triggerRefresh?: () => void;
  onPageChange: (page: number) => void;
}

export function ProjectsTable({
  projectPage,
  rowsPerPage = 0,
  triggerRefresh,
  onPageChange
}: ProjectsTableProps): React.JSX.Element {
  const [detailViewOpen, setDetailViewOpen] = React.useState(false);
  const [editViewOpen, setEditViewOpen] = React.useState(false);
  const [deleteViewOpen, setDeleteViewOpen] = React.useState(false);
  const [currentProjectId, setCurrentProjectId] = React.useState<number | undefined>();
  const { isOpen: documentViewOpen, open: openDocumentView, close: closeDocumentView } = useModal(false);
  const { user } = useUser()

  const openDetailView = useCallback((projectId: number) => {
    setCurrentProjectId(projectId)
    setDetailViewOpen(true);
  }, [currentProjectId]);
  const closeDetailView = useCallback(() => {
    setDetailViewOpen(false);
  }, []);

  const openEditView = useCallback((projectId: number) => {
    setCurrentProjectId(projectId)
    setEditViewOpen(true);
  }, [currentProjectId]);
  const closeEditView = useCallback(() => {
    setEditViewOpen(false);
  }, []);

  const openDeleteView = useCallback((projectId: number) => {
    setCurrentProjectId(projectId)
    setDeleteViewOpen(true);
  }, [currentProjectId]);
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
                <TableCell>Project Name</TableCell>
                <TableCell>Management</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell align="center">Budget</TableCell>
                <TableCell align="center">Status</TableCell>
                <TableCell align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projectPage.content.map((row) => {
                const status = (row.status ?? "TO_DO") as keyof typeof statusMap;
                const statusChip = statusMap[status] ?? { label: 'to do', color: 'default' };

                return (
                  <TableRow hover key={row.id}>
                    <TableCell>
                      {row.projectName}
                    </TableCell>
                    <TableCell>{row.management?.fullName}</TableCell>
                    <TableCell>{row.startDate}</TableCell>
                    <TableCell>{row.endDate}</TableCell>


                    <TableCell align="center">{typeof row.budget === 'number' ? row.budget.toLocaleString('en-US') : '-'}</TableCell>
                    <TableCell align="center">
                      <Chip color={statusChip.color} label={statusChip.label} size="small" />
                    </TableCell>
                    <TableCell align="center">

                      <IconButton
                        onClick={() => {
                          setCurrentProjectId(row.id)
                          openDocumentView()
                        }}

                      >
                        {/* 1 */}
                        <Paperclip />
                      </IconButton>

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
          count={projectPage.pageable.TotalCount}
          onPageChange={(event, page) => {
            onPageChange(page)
          }}
          page={projectPage.pageable.CurrentPage - 1}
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
        <DialogTitle>Project Details</DialogTitle>
        <DialogContent dividers>
          <ProjectDetailModal projectId={currentProjectId}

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
        <DialogTitle>Project Edit</DialogTitle>
        <DialogContent dividers>
          <ProjectEditModal projectId={currentProjectId ?? 0}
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
        <DialogTitle>Project Delete</DialogTitle>
        <DialogContent dividers>
          <ProjectDeleteModal projectId={currentProjectId ?? 0}
            afterSubmit={() => {
              closeDeleteView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>
      {/* //const {isOpen: documentViewOpen, open: openDocumentView, close: closeDocumentView } = useModal(false); */}

      <Dialog
        open={documentViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeDocumentView()
          triggerRefresh?.()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Upload Document</DialogTitle>
        <DialogContent dividers>
          <ProjectDocumentModal projectId={currentProjectId}
            afterSubmit={() => {
              closeDocumentView()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>




    </>

  );
}
