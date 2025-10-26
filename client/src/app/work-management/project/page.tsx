"use client";
import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Plus as PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { Transition } from "@/components/modal/form-modal";
import { ProjectsTable } from "@/components/work-management/project/projects-table";
import { ProjectSearch } from "@/components/work-management/project/project-search";
import { ProjectForm } from "@/components/work-management/project/project-form";
import { getSearchProject } from "@/lib/axios/service/project-service";
import { ProjectPage, ProjectsStatusValue } from "@/lib/axios/model/project";
import { useSearch } from "@/hooks/use-search";
import { useRefresh } from "@/hooks/use-refresh";
import { handleApiError } from "@/lib/axios/error-handler";
import { ProjectQueries } from "@/lib/axios/model/project";
import { useModal } from "@/hooks/use-modal";
import { useUser } from "@/hooks/use-user";

export default function Page(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const { refresh, toggleRefresh } = useRefresh()
  const { isOpen: projectViewOpen, open: openProjectView, close: closeProjectView } = useModal(false);

  const [projects, setProjects] = useState<ProjectPage>()
  const { user } = useUser()
  const projectNameParam = getQuery(ProjectQueries.projectName)
  const statusParam = getQuery(ProjectQueries.status)
  const fromParam = getQuery(ProjectQueries.from)
  const toParam = getQuery(ProjectQueries.to)
  const pageParam = getQuery(ProjectQueries.pageNumber) ?? '1'
  const changePage = useCallback((changedPage: number) => {
    addQuery([
      { name: ProjectQueries.pageNumber, value: (changedPage + 1).toString() }
    ])
  }, [addQuery])

  useEffect(() => {
    getSearchProject({
      pageNumber: Number(pageParam),
      pageSize: 20,
      projectName: projectNameParam ?? undefined,
      status: statusParam ? (statusParam as ProjectsStatusValue) : undefined,
      to: toParam,
      from: fromParam,

    })
      .then(value => {
        setProjects(value)
      })
      .catch(handleApiError)
  }, [
    refresh,
    projectNameParam,
    statusParam,
    fromParam,
    toParam,
    pageParam
  ])
  return (
    <>
      <title>Project</title>
      <Stack spacing={3}>
        <Stack direction="row" spacing={3}>


          <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
            <Typography variant="h4">Project List</Typography>

          </Stack>

          {user && (
            (user.roles.includes('ADMIN') || user.roles.includes('DIRECTOR')) && (
              <div>
                <Button
                  onClick={openProjectView}
                  startIcon={<PlusIcon fontSize="var(--icon-fontSize-md)" />}
                  variant="contained">
                  Add Project
                </Button>
              </div>
            )
          )}

        </Stack>
        <ProjectSearch />


        {projects &&
          <ProjectsTable
            onPageChange={changePage}
            projectPage={projects}
            rowsPerPage={20}
            triggerRefresh={toggleRefresh}
          />
        }
      </Stack>

      <Dialog
        open={projectViewOpen}
        TransitionComponent={Transition}
        onClose={closeProjectView}


        fullWidth
        maxWidth="lg"
      >
        <DialogTitle>Create Project</DialogTitle>
        <DialogContent dividers>
          <ProjectForm afterSubmit={() => {
            closeProjectView()

            toggleRefresh()
          }} />
        </DialogContent>
      </Dialog>


    </>
  );
}

