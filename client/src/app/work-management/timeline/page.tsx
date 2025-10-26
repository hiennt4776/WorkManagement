"use client";

import React, { useEffect, useState } from "react";
import Chart from "react-apexcharts";
import { ApexOptions } from "apexcharts";
import { Card, CardHeader, CardContent } from "@mui/material";
import { useTheme } from "@mui/material/styles";


import { TaskTimeLineView, TaskPriorityValue } from "@/lib/axios/model/task";
import { getTaskTimeLineView } from "@/lib/axios/service/task-service";
import { taskPriorityMap } from "@/lib/axios/model/task";

export default function AdvancedTimeline(): React.JSX.Element {
  const theme = useTheme();
  const [tasks, setTasks] = useState<TaskTimeLineView[]>([]);
  const [loading, setLoading] = useState(true);

  // 🔹 Lấy dữ liệu từ API backend
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await getTaskTimeLineView();
        setTasks(data);
      } catch (err) {
        console.error("Error fetching tasks:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  if (loading) return <div>Loading timeline...</div>;

  // 🔹 Nhóm theo nhân viên
  const groupedByEmployee = tasks.reduce<Record<string, typeof tasks>>(
    (acc, t) => {
      if (!acc[t.fullName]) acc[t.fullName] = [];
      acc[t.fullName].push(t);
      return acc;
    },
    {}
  );
  // 🔹 Chuyển dữ liệu sang định dạng của ApexCharts
  const series = Object.entries(groupedByEmployee).map(([employee, empTasks]) => ({
    name: employee,
    data: empTasks.map((task) => {
      const map = taskPriorityMap[task.priority as TaskPriorityValue];
      const fillColor =
        map.color === "success"
          ? theme.palette.success.main
          : map.color === "info"
            ? theme.palette.info.main
            : map.color === "warning"
              ? theme.palette.warning.main
              : map.color === "error"
                ? theme.palette.error.main
                : theme.palette.grey[400];

      return {
        x: task.title,
        y: [new Date(task.startDate).getTime(), new Date(task.dueDate).getTime()],
        fillColor,
        task, // Lưu thêm dữ liệu gốc để tooltip dễ truy cập
      };
    }),
  }));

  // 🔹 Cấu hình biểu đồ (ganttOptions)
  const ganttOptions: ApexOptions = {
    chart: {
      type: "rangeBar",
      height: 400,
      toolbar: { show: false },
    },
    plotOptions: {
      bar: {
        horizontal: true,
        barHeight: "70%",
      },
    },
    xaxis: {
      type: "datetime",
      labels: {
        style: { colors: theme.palette.text.secondary },
      },
    },
    yaxis: {
      labels: {
        style: { colors: theme.palette.text.primary },
      },
    },
    fill: {
      type: "solid",
      opacity: 0.9,
    },
    legend: {
      position: "top",
      labels: { colors: theme.palette.text.primary },
    },
    tooltip: {
      custom: function ({ series, seriesIndex, dataPointIndex, w }) {
        const data = w.config.series[seriesIndex].data[dataPointIndex];
        if (!data || !data.task) return "";

        const task = data.task;
        const priority = taskPriorityMap[task.priority as TaskPriorityValue];
        const color =
          priority.color === "success"
            ? theme.palette.success.main
            : priority.color === "info"
              ? theme.palette.info.main
              : priority.color === "warning"
                ? theme.palette.warning.main
                : theme.palette.error.main;

        return `
          <div style="padding:8px 12px;">
            <strong style="color:${color}">${task.title}</strong><br/>
              ${task.assignedTo}<br/>
              ${new Date(task.startDate).toLocaleDateString()} → ${new Date(
          task.dueDate
        ).toLocaleDateString()}<br/>
              Priority: <b style="color:${color}">${priority.label}</b><br/>
              Status: ${task.status}
          </div>
        `;
      },
    },
  };

  return (
    <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
      <CardHeader title="Task Gantt Chart" />
      <CardContent>
        <Chart options={ganttOptions} series={series} type="rangeBar" height={400} />
      </CardContent>
    </Card>
  );
}
