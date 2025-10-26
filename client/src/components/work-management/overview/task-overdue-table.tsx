import * as React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import type { SxProps } from '@mui/material/styles';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import { statusMap } from '@/lib/axios/model/project';
import { TaskDetail } from '@/lib/axios/model/task';
import { ArrowRight as ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import dayjs from 'dayjs';
import { useRouter } from "next/navigation";
import { taskStatusMap, taskPriorityMap } from "@/lib/axios/model/task";


export interface TaskOverdueTableProps {
  taskDetails?: TaskDetail[];
  sx?: SxProps;
}

export function TaskOverdueTable({ taskDetails = [], sx }: TaskOverdueTableProps): React.JSX.Element {
  const router = useRouter()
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

  return (
    <Card sx={sx}>
      <CardHeader title="Latest orders" />
      <Divider />
      <Box sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 800 }}>
          <TableHead>
            <TableRow>
              <TableCell>Title</TableCell>
              <TableCell>Assigned By</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Priority</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {taskDetails.map((taskDetail) => {

              return (
                <TableRow>
                  <TableCell>{taskDetail.title}</TableCell>
                  <TableCell>{taskDetail.assignedTo.fullName}</TableCell>
                  <TableCell>{dayjs(taskDetail.dueDate).format('MMM D, YYYY')}</TableCell>
                  <TableCell align="center">{renderTaskStatusChip(taskDetail.status)}</TableCell>

                  <TableCell align="center">{renderPriorityChip(taskDetail.priority)}</TableCell>


                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Divider />
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          color="inherit"
          endIcon={<ArrowRightIcon fontSize="var(--icon-fontSize-md)" />}
          size="small"
          variant="text"
          onClick={() => {
            router.push('/work-management/task')
          }}
        >
          View all
        </Button>
      </CardActions>
    </Card>
  );
}
