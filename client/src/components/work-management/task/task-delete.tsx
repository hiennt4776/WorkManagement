import React, { useEffect, useState } from "react";
import { TaskDetail, taskPriorityMap, taskStatusMap } from "@/lib/axios/model/task";
import { deleteTaskById, getTask } from "@/lib/axios/service/task-service";
import dayjs, { Dayjs } from "dayjs";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Divider from "@mui/material/Divider";
import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";
import Button from '@mui/material/Button';
import { handleApiError } from "@/lib/axios/error-handler";
import Typography from "@mui/material/Typography";
import Chip from '@mui/material/Chip';
import { Employee } from "@/lib/axios/model/employee";
import { ProjectPage, ProjectDetail } from '@/lib/axios/model/project';
import { toast } from "sonner";
export function TaskDeleteModal(props: {
  taskId: number
  afterSubmit: () => void
}): React.JSX.Element {
  const { afterSubmit, taskId } = props

  const [isPending, setIsPending] = useState(false);
  const [assignedTos, setAssignedTos] = useState<Employee[]>([])
  const [staffs, setStaffs] = useState<Employee[]>([])
  const [projects, setProjects] = useState<ProjectDetail[]>([])
  const [task, setTask] = useState<TaskDetail>()
  const [, setValue] = React.useState<Dayjs | null>(dayjs(new Date()));
  const [reset, setReset] = useState<boolean>(true);

  useEffect(() => {
    if (taskId !== 0) getTask(taskId)
      .then(data => {
        if (!data) {
          toast.error("Not found task.")
          return;
        }
        // setValue('id', data.id)
        // setValue('status', data.status)
        // setValue('evaluate', data.evaluate)


      })
      .catch(handleApiError)
  }, [taskId])

  useEffect(() => {
    if (taskId && reset) getTask(taskId).then(data => {
      setTask(data)
      setReset(false)
    }).catch(handleApiError)
  }, [taskId, reset]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsPending(true);
      if (!taskId) return;
      await deleteTaskById(taskId);
      setReset(true);

      afterSubmit()
    } catch (err) {
      handleApiError(err);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Stack spacing={4}>
      <Grid container spacing={2}>
        <Grid item md={12} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Task Name</InputLabel>
            <OutlinedInput
              multiline notched
              label="Task Name"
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
        <Grid item md={12} xs={12}>
          <form onSubmit={onSubmit}>
            <Grid>
              < Grid item container md={12} xs={12} justifyContent="flex-end" >
                <Button disabled={isPending} type="submit" variant="contained" color="error">
                  Delete
                </Button>
              </Grid>
            </Grid>
          </form>
        </Grid>
      </Grid >
    </Stack >
  );
}
