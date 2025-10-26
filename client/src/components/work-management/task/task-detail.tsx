import React, { useEffect, useState } from "react";
import { TaskDetail, taskPriorityMap, taskStatusMap } from "@/lib/axios/model/task";
import { getTask } from "@/lib/axios/service/task-service";
import dayjs, { Dayjs } from "dayjs";
import Chip from '@mui/material/Chip';

import { handleApiError } from "@/lib/axios/error-handler";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Divider from "@mui/material/Divider";

import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";



export function TaskDetailModal({ taskId }: {
  taskId?: number

}) {
  const [task, setTask] = useState<TaskDetail>()

  const [reset, setReset] = useState<boolean>(true);
  const [, setValue] = React.useState<Dayjs | null>(dayjs(new Date()));

  useEffect(() => {
    if (taskId && reset) getTask(taskId).then(data => {
      setTask(data)
      setReset(false)
    }).catch(handleApiError)
  }, [taskId, reset])

  return (
    <Stack spacing={4}>
      <Grid container spacing={2}>
        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Project Name</InputLabel>
            <OutlinedInput
              multiline notched
              label="Project Name"
              type="text"
              value={task?.project.projectName}
              readOnly
            />
          </FormControl>
        </Grid>
        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Title</InputLabel>
            <OutlinedInput
              multiline notched
              label="Title"
              type="text"
              value={task?.title}
              readOnly

            />
          </FormControl>
        </Grid>

        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Description</InputLabel>
            <OutlinedInput
              multiline notched
              label="Description"
              type="text"
              value={task?.description}
              readOnly


            />
          </FormControl>
        </Grid>

        <Grid item md={2} xs={12}>
          <FormControl fullWidth>
            <DatePicker
              format="YYYY-MM-DD"
              label="Start Date"
              value={dayjs(task?.startDate)} // Chuyển thành dayjs object
              onChange={(newValue) => {
                setValue(newValue)
              }}
              readOnly
            />
          </FormControl>
        </Grid>
        <Grid item md={2} xs={12}>
          <FormControl fullWidth>
            <DatePicker
              format="YYYY-MM-DD"
              label="Due Date"
              value={dayjs(task?.dueDate)}
              onChange={(newValue) => {
                setValue(newValue)
              }}
              readOnly
            />
          </FormControl>
        </Grid>

        <Grid item md={2} xs={12}>
          <FormControl fullWidth>
            <DatePicker
              format="YYYY-MM-DD"
              label="Complete Date"
              value={dayjs(task?.completedDate)}
              onChange={(newValue) => {
                setValue(newValue)
              }}
              readOnly
            />
          </FormControl>
        </Grid>
        <Grid item md={3} xl={6} xs={12}>
          <Typography variant="h6">
            Status:
            {task?.status &&
              <Typography variant="body1" component="span"> {<Chip
                color={taskStatusMap[task.status].color}
                label={taskStatusMap[task.status].label}
                size="medium" />}</Typography>}
          </Typography>
        </Grid>

        <Grid item md={3} xl={6} xs={12}>
          <Typography variant="h6">
            Status:
            {task?.priority &&
              <Typography variant="body1" component="span"> {<Chip
                color={taskPriorityMap[task.priority].color}
                label={taskPriorityMap[task.priority].label}
                size="medium" />}</Typography>}
          </Typography>
        </Grid>

        <Grid item md={6} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Assigned By</InputLabel>
            <OutlinedInput
              multiline notched
              label="Management"
              type="text"
              value={task?.assignedBy.fullName}
              readOnly
            />
          </FormControl>
        </Grid>



        <Grid item md={6} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Assigned To</InputLabel>
            <OutlinedInput
              multiline notched
              label="Management"
              type="text"
              value={task?.assignedTo.fullName}
              readOnly
            />
          </FormControl>
        </Grid>






        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Reason</InputLabel>
            <OutlinedInput
              multiline notched
              label="Reason"
              type="text"
              value={task?.reason}
              readOnly
            />
          </FormControl>
        </Grid>

        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Result</InputLabel>
            <OutlinedInput
              multiline notched
              label="Result"
              type="text"
              value={task?.result}
              readOnly
            />
          </FormControl>
        </Grid>


        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Evaluate</InputLabel>
            <OutlinedInput
              multiline notched
              label="Evaluate"
              type="text"
              value={task?.evaluate}
              readOnly
            />
          </FormControl>
        </Grid>



        <Grid item md={12} xs={12}>
          <Divider />
        </Grid>

      </Grid>
    </Stack>
  )
}
