import React, { useEffect, useState } from "react";
import { ProjectDetail } from "@/lib/axios/model/project";
import { deleteProjectById, getProject } from "@/lib/axios/service/project-service";
import dayjs from "dayjs";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Divider from "@mui/material/Divider";
import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";
import Button from '@mui/material/Button';
import { handleApiError } from "@/lib/axios/error-handler";

export function ProjectDeleteModal(props: {
  projectId: number
  afterSubmit: () => void
}): React.JSX.Element {
  const { afterSubmit, projectId } = props

  const [isPending, setIsPending] = useState(false);
  const [project, setProject] = useState<ProjectDetail>()

  const [reset, setReset] = useState<boolean>(true);

  useEffect(() => {
    if (projectId && reset) getProject(projectId).then(data => {
      setProject(data)
      setReset(false)
    }).catch(handleApiError)
  }, [projectId, reset])

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsPending(true);
      if (!projectId) return;
      await deleteProjectById(projectId);
      setReset(true);

      afterSubmit()
    } catch (err) {
      handleApiError(err);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <form onSubmit={onSubmit}>
      <Stack spacing={4}>
        <Grid container spacing={2}>
          <Grid item md={12} xs={12}>
            <FormControl disabled fullWidth>
              <InputLabel shrink>Project Name</InputLabel>
              <OutlinedInput
                multiline notched
                label="Project Name"
                type="text"
                value={project?.projectName}
              />
            </FormControl>
          </Grid>

          <Grid item md={12} xs={12}>
            <FormControl disabled fullWidth>
              <InputLabel shrink>Description</InputLabel>
              <OutlinedInput
                multiline notched
                name="Description"
                type="text"
                value={project?.description}
              />
            </FormControl>
          </Grid>

          <Grid item md={4} xs={12}>
            <FormControl disabled fullWidth>
              <DatePicker
                format="YYYY-MM-DD"
                label="Start Date"
                value={project?.startDate ? dayjs(project.startDate) : null}
                disabled
              />
            </FormControl>
          </Grid>

          <Grid item md={4} xs={12}>
            <FormControl disabled fullWidth>
              <DatePicker
                format="YYYY-MM-DD"
                label="End Date"
                value={project?.endDate ? dayjs(project?.endDate) : null}
                disabled
              />
            </FormControl>
          </Grid>

          <Grid item md={4} xs={12}>
            <FormControl disabled fullWidth>
              <InputLabel shrink>Status</InputLabel>
              <OutlinedInput
                multiline notched
                label="Status"
                type="text"
                value={project?.status}
              />
            </FormControl>
          </Grid>

          <Grid item md={6} xs={12}>
            <FormControl disabled fullWidth>
              <InputLabel shrink>Management</InputLabel>
              <OutlinedInput
                multiline notched
                label="Management"
                type="text"
                value={project?.management?.fullName}
              />
            </FormControl>
          </Grid>

          <Grid item md={6} xs={12}>
            <FormControl disabled fullWidth>
              <InputLabel shrink>Budget</InputLabel>
              <OutlinedInput
                multiline notched
                label="Budget"
                type="number"
                value={project?.budget ?? ""}
              />
            </FormControl>
          </Grid>

          <Grid item md={12} xs={12}>
            <Divider textAlign="left">Staff</Divider>
          </Grid>

          {project?.projectStaffs?.map((ps, index) => (
            <Grid container spacing={2} marginBottom={1} marginTop={1} key={`projectStaff-${ps.id}`}>
              <Grid item md={2} xs={12}></Grid>
              <Grid item md={8} xs={12}>
                <FormControl disabled fullWidth>
                  <InputLabel>Staff {index + 1}</InputLabel>
                  <OutlinedInput
                    multiline
                    label={`Staff ${index + 1}`}
                    type="text"
                    value={ps.employee.fullName || ""}
                  />
                </FormControl>
              </Grid>
              <Grid item md={2} xs={12}></Grid>
            </Grid>
          ))}

          <Grid container item md={12} xs={12} justifyContent="flex-end">
            <Button disabled={isPending} type="submit" variant="contained" color="error">
              Delete
            </Button>
          </Grid>
        </Grid>
      </Stack>
    </form>
  );
}
