import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import type { SxProps } from '@mui/material/styles';
import { ArrowRight as ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { DotsThreeVertical as DotsThreeVerticalIcon } from '@phosphor-icons/react/dist/ssr/DotsThreeVertical';
import dayjs from 'dayjs';
import { TaskDetail } from '@/lib/axios/model/task';
import { useRouter } from "next/navigation";



export interface TaskUpcomingDeadlineProps {
  taskDetails?: TaskDetail[];
  sx?: SxProps;
}

export function TaskUpcomingDeadline({ taskDetails = [], sx }: TaskUpcomingDeadlineProps): React.JSX.Element {
  const router = useRouter()
  return (
    <Card sx={sx}>
      <CardHeader title="Task Upcoming Deadlines" />
      <Divider />
      <List>
        {taskDetails.map((taskDetail, index) => (
          <ListItem divider={index < taskDetails.length - 1} key={taskDetail.id}>

            <ListItemText
              primary={taskDetail.title}
              primaryTypographyProps={{ variant: 'subtitle1' }}
              secondary={`Due date ${dayjs(taskDetail.dueDate).format('MMM D, YYYY')}`}
              secondaryTypographyProps={{ variant: 'body2' }}
            />

          </ListItem>
        ))}
      </List>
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
