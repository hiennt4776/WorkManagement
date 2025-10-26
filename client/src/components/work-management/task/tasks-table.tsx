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
import Collapse from '@mui/material/Collapse';
import { ProjectTaskPage, taskStatusMap, taskPriorityMap } from "@/lib/axios/model/task";
import Chip from '@mui/material/Chip';
import { icons } from "@/components/work-management/layout/icons";
import IconButton from "@mui/material/IconButton";
import { Transition } from "@/components/modal/form-modal";
import { Dialog, DialogContent, DialogTitle } from "@mui/material";

import { TaskForm } from "@/components/work-management/task/task-form";

import { TaskDetailModal } from "@/components/work-management/task/task-detail";
import { TaskEditModal } from "@/components/work-management/task/task-edit";
import { TaskCheckModal } from "@/components/work-management/task/task-check";
import { TaskReportModal } from "@/components/work-management/task/task-report";
import { TaskDeleteModal } from "@/components/work-management/task/task-delete";
import { useUser } from "@/hooks/use-user";
import { CaretDown, CaretUp, Paperclip, PlusCircle, Check, Article } from '@phosphor-icons/react';
import Button from '@mui/material/Button';
import { statusMap } from '@/lib/axios/model/project';



interface ProjectTasksTableProps {
  projectTaskPage: ProjectTaskPage;
  rowsPerPage?: number;
  triggerRefresh?: () => void;
  onPageChange: (page: number) => void;
}

export function ProjectTasksTable({
  projectTaskPage,
  rowsPerPage = 0,
  triggerRefresh,
  onPageChange
}: ProjectTasksTableProps): React.JSX.Element {

  const [expanded, setExpanded] = React.useState<number | null>(null);
  const [formViewOpen, setFormViewOpen] = React.useState(false);
  const [currentProjectId, setCurrentProjectId] = React.useState<number | undefined>();
  const [detailViewOpen, setDetailViewOpen] = React.useState(false);
  const [currentTaskId, setCurrentTaskId] = React.useState<number | undefined>();
  const [editViewOpen, setEditViewOpen] = React.useState(false);

  const [reportViewOpen, setReportViewOpen] = React.useState(false);
  const [checkViewOpen, setCheckViewOpen] = React.useState(false);
  const [deleteViewOpen, setDeleteViewOpen] = React.useState(false);
  // const [currentProjectId, setCurrentProjectId] = React.useState<number | undefined>();
  const { user } = useUser()

  const openFormView = useCallback((projectId: number) => {
    setCurrentProjectId(projectId)
    setFormViewOpen(true);
  }, [currentProjectId]);
  const closeFormView = useCallback(() => {
    setFormViewOpen(false);
  }, []);

  const openDetailView = useCallback((taskId: number) => {
    setCurrentTaskId(taskId)
    setDetailViewOpen(true);
  }, [currentTaskId]);
  const closeDetailView = useCallback(() => {
    setDetailViewOpen(false);
  }, []);


  const openEditView = useCallback((taskId: number) => {
    setCurrentTaskId(taskId)
    setEditViewOpen(true);
  }, [currentProjectId]);
  const closeEditView = useCallback(() => {
    setEditViewOpen(false);
  }, []);

  const openReportView = useCallback((taskId: number) => {
    setCurrentTaskId(taskId)
    setReportViewOpen(true);
  }, [currentTaskId]);
  const closeReportView = useCallback(() => {
    setReportViewOpen(false);
  }, []);

  const openCheckView = useCallback((taskId: number) => {
    setCurrentTaskId(taskId)
    setCheckViewOpen(true);
  }, [currentTaskId]);
  const closeCheckView = useCallback(() => {
    setCheckViewOpen(false);
  }, []);
  const openDeleteView = useCallback((projectId: number) => {
    setCurrentProjectId(projectId)
    setDeleteViewOpen(true);
  }, [currentProjectId]);
  const closeDeleteView = useCallback(() => {
    setDeleteViewOpen(false);
  }, []);

  const renderProjectStatusChip = (status?: string) => {
    // Nếu status không tồn tại hoặc không nằm trong statusMap, mặc định là "TO_DO"
    const resolvedStatus = status && statusMap.hasOwnProperty(status)
      ? status
      : "TO_DO";
    const chip = statusMap[resolvedStatus as keyof typeof statusMap];
    return (
      <Chip
        label={chip.label}
        color={chip.color}
        size="small"
      />
    );
  };
  const renderTaskStatusChip = (status?: string) => {
    // Nếu status không tồn tại hoặc không nằm trong statusMap, mặc định là "TO_DO"
    const resolvedStatus = status && statusMap.hasOwnProperty(status)
      ? status
      : "TO_DO";
    const chip = taskStatusMap[resolvedStatus as keyof typeof taskStatusMap];
    return (
      <Chip
        label={chip.label}
        color={chip.color}
        size="small"
      />
    );
  };

  const renderPriorityChip = (status?: string) => {
    // Nếu status không tồn tại hoặc không nằm trong statusMap, mặc định là "TO_DO"
    const resolvedStatus = status && statusMap.hasOwnProperty(status)
      ? status
      : "CRITICAL";
    const chip = taskPriorityMap[resolvedStatus as keyof typeof taskPriorityMap];
    return (
      <Chip
        label={chip.label}
        color={chip.color}
        size="small"
      />
    );
  };

  const DetailIcon = icons.detail
  const EditIcon = icons.edit
  const DeleteIcon = icons.delete

  const ReportIcon = icons.report
  const CheckIcon = icons.check
  return (
    <>
      <Card>
        <Box sx={{ overflowX: 'auto' }}>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell width="5%"></TableCell>
                <TableCell width="50%">Project Name</TableCell>
                <TableCell width="5%">Status</TableCell>
                <TableCell width="15%">Start Date</TableCell>
                <TableCell width="15%">End Date</TableCell>
                <TableCell width="10%">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {projectTaskPage.content.map((projectTask) => (


                <React.Fragment key={projectTask.id}>
                  <TableRow>
                    <TableCell>
                      <Button
                        size="small"
                        onClick={() =>
                          setExpanded(expanded === projectTask.id ? null : projectTask.id)
                        }
                      >
                        {expanded === projectTask.id ? <CaretUp size={32} /> : <CaretDown size={32} />}


                      </Button>
                    </TableCell>
                    <TableCell>{projectTask.projectName}</TableCell>

                    <TableCell align="center">{renderProjectStatusChip(projectTask.status)}</TableCell>
                    <TableCell>{projectTask.startDate}</TableCell>
                    <TableCell>{projectTask.endDate}</TableCell>

                    <TableCell>
                      <Button
                        size="small"
                        sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR') || user?.roles.includes('MANAGER')) ? 'inline-flex' : 'none' }}
                        onClick={() => {
                          openFormView(projectTask.id ?? 0)
                        }}>

                        <PlusCircle size={32} />
                      </Button>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell colSpan={12} style={{ paddingBottom: 0, paddingTop: 0 }}>
                      <Collapse in={expanded === projectTask.id} timeout="auto" unmountOnExit>
                        <Box margin={1}>

                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell width="30%">Title</TableCell>
                                <TableCell width="20%">Assigned By</TableCell>
                                <TableCell width="14%">Start Date</TableCell>
                                <TableCell width="14%">Due Date</TableCell>
                                <TableCell width="4%" align="center">Status</TableCell>
                                <TableCell width="4%" align="center">Priority</TableCell>
                                <TableCell width="14%" align="center">Action</TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {projectTask.projectTasks?.map((pt) => (
                                <TableRow key={pt.id}>
                                  <TableCell>{pt.title}</TableCell>
                                  <TableCell>{pt.assignedBy.fullName}</TableCell>
                                  <TableCell>{pt.startDate}</TableCell>
                                  <TableCell>{pt.dueDate}</TableCell>
                                  <TableCell align="center">{renderTaskStatusChip(pt.status)}</TableCell>

                                  <TableCell align="center">{renderPriorityChip(pt.priority)}</TableCell>


                                  <TableCell align="center">
                                    <IconButton edge="start" color="info"
                                      size="medium"
                                      onClick={() => {
                                        openDetailView(pt.id ?? 0)
                                      }}
                                    >
                                      <DetailIcon />
                                    </IconButton>
                                    <IconButton
                                      size="medium"
                                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR') || user?.roles.includes('MANAGER')) ? 'inline-flex' : 'none' }}
                                      edge="start" color="success"
                                      onClick={() => {
                                        openEditView(pt.id ?? 0)
                                      }}
                                    >
                                      <EditIcon />
                                    </IconButton>

                                    <IconButton
                                      size="medium"
                                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('STAFF')) ? 'inline-flex' : 'none' }}
                                      edge="start" color="secondary"
                                      onClick={() => {
                                        openReportView(pt.id ?? 0)
                                      }}
                                    >
                                      <ReportIcon />
                                    </IconButton>

                                    <IconButton
                                      size="medium"
                                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR') || user?.roles.includes('MANAGER')) ? 'inline-flex' : 'none' }}
                                      edge="start" color="warning"
                                      onClick={() => {
                                        openCheckView(pt.id ?? 0)
                                      }}
                                    >
                                      <CheckIcon />
                                    </IconButton>


                                    <IconButton edge="start" color="error"
                                      size="medium"
                                      sx={{ display: (user?.roles.includes('ADMIN') || user?.roles.includes('DIRECTOR') || user?.roles.includes('MANAGER')) ? 'inline-flex' : 'none' }}
                                      onClick={() => {
                                        openDeleteView(pt.id ?? 0)
                                      }}

                                    >
                                      <DeleteIcon />
                                    </IconButton>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Box>
                      </Collapse>
                    </TableCell>
                  </TableRow>
                </React.Fragment>
              ))}
            </TableBody>
          </Table>

        </Box >
        <Divider />
        <TablePagination
          component="div"
          count={projectTaskPage.pageable.TotalCount}
          onPageChange={(event, page) => {
            onPageChange(page)
          }}
          page={projectTaskPage.pageable.CurrentPage - 1}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[20]}
        />
      </Card >

      <Dialog
        open={formViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeFormView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Add Task</DialogTitle>
        <DialogContent dividers>
          <TaskForm projectId={currentProjectId ?? 0}
            afterSubmit={() => {
              closeFormView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>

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
        <DialogTitle>Task Details</DialogTitle>
        <DialogContent dividers>
          <TaskDetailModal taskId={currentTaskId}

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
        <DialogTitle>Task Edit</DialogTitle>
        <DialogContent dividers>
          <TaskEditModal taskId={currentTaskId ?? 0}
            afterSubmit={() => {
              closeEditView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={checkViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeCheckView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Task Check</DialogTitle>
        <DialogContent dividers>
          <TaskCheckModal taskId={currentTaskId ?? 0}
            afterSubmit={() => {
              closeCheckView?.()
              triggerRefresh?.()
            }}
          />
        </DialogContent>
      </Dialog>

      <Dialog
        open={reportViewOpen}
        TransitionComponent={Transition}
        onClose={() => {
          closeReportView()
        }}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Task Report</DialogTitle>
        <DialogContent dividers>
          <TaskReportModal taskId={currentTaskId ?? 0}
            afterSubmit={() => {
              closeReportView?.()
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
        <DialogTitle>Task Delete</DialogTitle>
        <DialogContent dividers>
          <TaskDeleteModal taskId={currentTaskId ?? 0}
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
