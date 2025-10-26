'use client'

import * as React from 'react';
import { useCallback, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { Plus as PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { Dialog, DialogContent, DialogTitle } from "@mui/material";
import { Transition } from "@/components/modal/form-modal";
import { ProjectTasksTable } from "@/components/work-management/task/tasks-table";
import { ProjectTaskSearch } from "@/components/work-management/task/task-search";
import { ProjectForm } from "@/components/work-management/project/project-form";
import { getSearchProjectTask } from "@/lib/axios/service/task-service";
import { ProjectTaskPage, TasksStatusValue, TaskPriorityValue } from "@/lib/axios/model/task";
import { useSearch } from "@/hooks/use-search";
import { useRefresh } from "@/hooks/use-refresh";
import { handleApiError } from "@/lib/axios/error-handler";
import { ProjectTaskQueries } from "@/lib/axios/model/task";
import { useModal } from "@/hooks/use-modal";
import { useUser } from "@/hooks/use-user";

import Grid from '@mui/material/Unstable_Grid2';





export default function Page(): React.JSX.Element {
  const { getQuery, addQuery } = useSearch()
  const { refresh, toggleRefresh } = useRefresh()
  const { isOpen: projectTaskViewOpen, open: openProjectTaskView, close: closeProjectTaskView } = useModal(false);

  const [projectTasks, setProjectTasks] = useState<ProjectTaskPage>()
  const { user } = useUser()
  const titleParam = getQuery(ProjectTaskQueries.title)
  const statusParam = getQuery(ProjectTaskQueries.status)
  const priorityParam = getQuery(ProjectTaskQueries.priority)
  const fromParam = getQuery(ProjectTaskQueries.from)
  const toParam = getQuery(ProjectTaskQueries.to)
  const pageParam = getQuery(ProjectTaskQueries.pageNumber) ?? '1'
  const changePage = useCallback((changedPage: number) => {
    addQuery([
      { name: ProjectTaskQueries.pageNumber, value: (changedPage + 1).toString() }
    ])
  }, [addQuery])


  useEffect(() => {
    getSearchProjectTask({
      pageNumber: Number(pageParam),
      pageSize: 20,
      title: titleParam ?? undefined,
      status: statusParam ? (statusParam as TasksStatusValue) : undefined,
      priority: priorityParam ? (priorityParam as TaskPriorityValue) : undefined,
      to: toParam,
      from: fromParam,

    })
      .then(value => {
        setProjectTasks(value)
      })
      .catch(handleApiError)
  }, [
    refresh,
    titleParam,
    statusParam,
    fromParam,
    toParam,
    pageParam
  ])
  return (
    <>
      <title>Task</title>
      <Stack spacing={3}>
        <Stack direction="row" spacing={3}>
          <Stack spacing={1} sx={{ flex: '1 1 auto' }}>
            <Typography variant="h4">Task List</Typography>
          </Stack>

        </Stack>
        <ProjectTaskSearch />
        {projectTasks &&
          <ProjectTasksTable
            onPageChange={changePage}
            projectTaskPage={projectTasks}
            rowsPerPage={20}
            triggerRefresh={toggleRefresh}
          />
        }
      </Stack>
    </>
  );
}
