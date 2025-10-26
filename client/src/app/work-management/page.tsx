'use client'

import * as React from 'react';
import { useEffect } from 'react';
import type { Metadata } from 'next';
import Grid from '@mui/material/Unstable_Grid2';
import dayjs from 'dayjs';
import { TaskOverdue } from '@/components/work-management/overview/task-overdue';
import { TaskOverdueTable } from '@/components/work-management/overview/task-overdue-table';
import { TaskUpcomingDeadline } from '@/components/work-management/overview/task-upcoming-deadline';
import { ProjectTasksChart } from '@/components/work-management/overview/project-task-chart';
import { TaskOnTime } from '@/components/work-management/overview/task-ontime';
import { TaskDone } from '@/components/work-management/overview/task-done';
import { Total } from '@/components/work-management/overview/total';
import { TaskChart } from '@/components/work-management/overview/task-chart';
import { getTaskTotal, getTaskDone, getTaskOverDue, getTaskOnTime, getProjectTaskChart, getTaskChart, getTaskUpcomingDeadline, getTaskOverdue } from "@/lib/axios/service/task-service";
import { TaskTotalView, TaskDoneView, TaskOverDueView, TaskOnTimeView, ProjectTaskChartView, TaskChartView, TaskDetail, TaskDetailPage } from '@/lib/axios/model/task';


export default function Page(): React.JSX.Element {
  const [taskTotal, setTaskTotal] = React.useState<TaskTotalView>();
  const [taskDone, setTaskDone] = React.useState<TaskDoneView>();
  const [taskOverDue, setTaskOverDue] = React.useState<TaskOverDueView>();
  const [taskOnTime, setOnTime] = React.useState<TaskOnTimeView>();
  const [projectTaskChartView, setProjectTaskChartView] = React.useState<ProjectTaskChartView[]>([]);
  const [taskChartView, setTaskChartView] = React.useState<TaskChartView>();
  const [taskUpcomingDeadline, setTaskUpcomingDeadline] = React.useState<TaskDetail[]>([]);
  const [taskOverdue, setTaskOverdue] = React.useState<TaskDetail[]>([]);
  useEffect(() => {
    getTaskTotal()
      .then(res => {
        setTaskTotal(res)
      })

    getTaskDone()
      .then(res => {
        setTaskDone(res)
      })

    getTaskOverDue()
      .then(res => {
        setTaskOverDue(res)
      })
    getTaskOnTime()
      .then(res => {
        setOnTime(res)
      })

    getProjectTaskChart()
      .then(res => {
        setProjectTaskChartView(res)
      })

    getTaskChart()
      .then(res => {
        setTaskChartView(res)
      })

    getTaskUpcomingDeadline()
      .then(res => {
        setTaskUpcomingDeadline(res)
      })

    getTaskOverdue()
      .then(res => {
        setTaskOverdue(res)
      })
  }, []);

  console.log(taskChartView)
  return (
    <Grid container spacing={3}>

      <Grid lg={3} sm={6} xs={12}>
        <Total sx={{ height: '100%' }} value={taskTotal?.total} />
      </Grid>
      <Grid lg={3} sm={6} xs={12}>
        <TaskDone diff={16} sx={{ height: '100%' }} value={taskDone?.done} percent={taskDone?.donePercent} />
      </Grid>
      <Grid lg={3} sm={6} xs={12}>
        <TaskOverdue diff={16} sx={{ height: '100%' }} value={taskOverDue?.overdue} percent={taskOverDue?.overduePercent} />
      </Grid>


      <Grid lg={3} sm={6} xs={12}>
        <TaskOnTime sx={{ height: '100%' }} value={taskOnTime?.onTime} percent={taskOnTime?.onTimePercent} />
      </Grid>

      <Grid lg={8} xs={12}>
        <ProjectTasksChart data={projectTaskChartView} />

        {/* <StackedBarChart /> */}
      </Grid>
      <Grid lg={4} md={6} xs={12}>
        <TaskChart data={taskChartView} sx={{ height: '100%' }} />
      </Grid>
      <Grid lg={4} md={6} xs={12}>
        <TaskUpcomingDeadline
          taskDetails={taskUpcomingDeadline}
          sx={{ height: '100%' }}
        />
      </Grid>
      <Grid lg={8} md={12} xs={12}>
        <TaskOverdueTable
          taskDetails={taskOverdue}
          sx={{ height: '100%' }}
        />
      </Grid>
    </Grid>
  );
}
