import React, { useEffect, useState } from "react";
import { ProjectDetail, ProjectsStatusValue, statusMap } from "@/lib/axios/model/project";
import { getProject } from "@/lib/axios/service/project-service";
import { Paperclip } from "@phosphor-icons/react";
import dayjs, { Dayjs } from "dayjs";
import Link from "@mui/material/Link";
import { BACKEND_URL } from "@/config";
import Chip from '@mui/material/Chip';
import { handleApiError } from "@/lib/axios/error-handler";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import { DatePicker } from "@mui/x-date-pickers";
import Stack from "@mui/material/Stack";
import Table from "@mui/material/Table";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableHead from "@mui/material/TableHead";
import TableBody from "@mui/material/TableBody";


export function ProjectDetailModal({ projectId }: {
  projectId?: number

}) {
  const [project, setProject] = useState<ProjectDetail>()

  const [reset, setReset] = useState<boolean>(true);
  const [, setValue] = React.useState<Dayjs | null>(dayjs(new Date()));

  useEffect(() => {
    if (projectId && reset) getProject(projectId).then(data => {
      setProject(data)
      setReset(false)
    }).catch(handleApiError)
  }, [projectId, reset])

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
              value={project?.projectName}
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
              value={project?.description}
              readOnly
            />
          </FormControl>
        </Grid>

        <Grid item md={4} xs={12}>
          <FormControl fullWidth>
            <DatePicker
              format="YYYY-MM-DD"
              label="Start Date"
              value={dayjs(project?.startDate)} // Chuyển thành dayjs object
              onChange={(newValue) => {
                setValue(newValue)
              }}
              readOnly
            />
          </FormControl>
        </Grid>
        <Grid item md={4} xs={12}>
          <FormControl fullWidth>
            <DatePicker
              format="YYYY-MM-DD"
              label="End Date"
              value={dayjs(project?.endDate)}
              onChange={(newValue) => {
                setValue(newValue)
              }}
              readOnly
            />
          </FormControl>
        </Grid>



        <Grid item md={4} xs={12}>

          <Typography variant="h6">
            Status:
            {project?.status &&

              <Typography variant="body1" component="span">
                <Chip
                  color={statusMap[project.status as ProjectsStatusValue].color}
                  label={statusMap[project.status as ProjectsStatusValue].label}
                  size="medium"
                />
              </Typography>

            }
          </Typography>

        </Grid>

        <Grid item md={6} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Management</InputLabel>
            <OutlinedInput
              multiline notched
              label="Management"
              type="text"
              value={project?.management?.fullName}
              readOnly
            />
          </FormControl>
        </Grid>


        <Grid item md={6} xs={12}>
          <FormControl fullWidth>
            <InputLabel shrink>Budget</InputLabel>
            <OutlinedInput
              multiline notched
              label="Budget"
              type="number"
              inputProps={{ min: 1 }}
              value={project?.budget || ''}
              readOnly
            />
          </FormControl>
        </Grid>



        <Grid item md={12} xs={12}>
          <Divider textAlign="left">Staff</Divider>
        </Grid>

        {
          project?.projectStaffs?.map((ps, index) => (
            <Grid container spacing={2} marginBottom={1} marginTop={1}
              key={`projectStaff-${ps.id}`}>
              <Grid item md={2} xs={12}></Grid>
              <Grid item md={8} xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Staff {index + 1}</InputLabel>
                  <OutlinedInput
                    multiline
                    label={`Staff ${index + 1}`}
                    type="text"
                    value={ps.employee.fullName}
                    readOnly
                  />
                </FormControl>
              </Grid>
              <Grid item md={2} xs={12}></Grid>
            </Grid>
          ))
        }

        <Grid item md={12} xs={12}>
          <Divider textAlign="left">List of attached documents</Divider>
        </Grid>
        <Grid item md={12} xs={12}>
          <Table sx={{ minWidth: '800px' }}>
            <colgroup>
              <col style={{ width: '20%' }} />
              <col style={{ width: '70%' }} />
              <col style={{ width: '10%' }} />
            </colgroup>
            <TableHead>
              <TableRow>
                <TableCell align="center">Numerical order</TableCell>
                <TableCell align="center">Name</TableCell>
                <TableCell align="center">Attachments</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {project?.documents?.map((t, index) => {
                return (
                  <TableRow key={`document-${t.id}`}>
                    <TableCell align="center">{index + 1}</TableCell>
                    <TableCell align="left">{t.name}</TableCell>

                    <TableCell align="center">
                      <Button component={Link}
                        href={`${BACKEND_URL}/project/${projectId}/document/${t.id}`}
                        variant="text">
                        <Paperclip size={32} />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Grid>

        <Grid item md={12} xs={12}>
          <Divider />
        </Grid>

      </Grid>
    </Stack>
  )
}
