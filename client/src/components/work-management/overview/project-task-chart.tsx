'use client';

import * as React from 'react';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';
import { alpha, useTheme } from '@mui/material/styles';
import type { SxProps } from '@mui/material/styles';
import type { ApexOptions } from 'apexcharts';
import { ArrowClockwise as ArrowClockwiseIcon } from '@phosphor-icons/react/dist/ssr/ArrowClockwise';
import { ArrowRight as ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ProjectTaskChartView } from '@/lib/axios/model/task';
import { Chart } from '@/components/core/chart';

export interface ProjectTasksChartProps {
  data: ProjectTaskChartView[];
  sx?: SxProps;
}

// Helper: split long project names into multiple lines
function splitLabelToLines(label: string, maxChars = 12): string[] {
  if (!label) return [label];
  if (label.length <= maxChars) return [label];

  const words = label.split(/\s+/);

  if (words.length === 1) {
    // Single word too long
    const result: string[] = [];
    let current = '';
    for (let i = 0; i < label.length; i++) {
      current += label[i];
      if (current.length >= maxChars && i < label.length - 1) {
        result.push(current);
        current = '';
      }
    }
    if (current) result.push(current);
    return result;
  }

  // Multiple words
  const result: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;

    if (testLine.length <= maxChars) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        result.push(currentLine);
        currentLine = word;
      } else {
        result.push(word);
      }
    }
  }

  if (currentLine) {
    result.push(currentLine);
  }

  return result;
}

export function ProjectTasksChart({ data, sx }: ProjectTasksChartProps): React.JSX.Element {
  // Categories as multi-line labels
  const categories = React.useMemo(
    () => data.map((d) => splitLabelToLines(d.name)),
    [data]
  );

  const chartOptions = useChartOptions(categories);

  const chartSeries = React.useMemo(() => {
    const keys: (keyof ProjectTaskChartView)[] = ['TO_DO', 'IN_PROGRESS', 'BLOCKED', 'DONE', 'ARCHIVED'];
    return keys.map((key) => ({
      name: key.replace(/_/g, ' '),
      data: data.map((d) => Number(d[key] ?? 0)),
    }));
  }, [data]);

  return (
    <Card sx={sx}>
      <CardHeader
        action={
          <Button
            color="inherit"
            size="small"
            startIcon={<ArrowClockwiseIcon fontSize="var(--icon-fontSize-md)" />}
          >
            Sync
          </Button>
        }
        title="Tasks by Project"
        subheader={`${data.length} projects`}
      />
      <CardContent>
        <Chart height={400} options={chartOptions} series={chartSeries} type="bar" width="100%" />
      </CardContent>
      <Divider />
      <CardActions sx={{ justifyContent: 'flex-end' }}>
        <Button
          color="inherit"
          endIcon={<ArrowRightIcon fontSize="var(--icon-fontSize-md)" />}
          size="small"
        >
          Overview
        </Button>
      </CardActions>

      {/* CSS để cho phép xuống dòng trong label */}
      <style jsx global>{`
        .apexcharts-xaxis text {
          white-space: pre-line !important;
        }
      `}</style>
    </Card>
  );
}

function useChartOptions(categories: string[][]): ApexOptions {
  const theme = useTheme();

  return {
    chart: {
      background: 'transparent',
      stacked: true,
      toolbar: { show: false },
    },
    colors: [
      alpha(theme.palette.grey[500], 0.85),  // TO_DO
      theme.palette.info.main,    // IN_PROGRESS
      theme.palette.error.main,   // BLOCKED
      theme.palette.success.main, // DONE
      theme.palette.secondary.main, // DONE
    ],

    // colors: ["default", "info", "error", "success", "secondary"],

    dataLabels: { enabled: false },
    fill: { opacity: 1, type: 'solid' },
    grid: {
      borderColor: theme.palette.divider,
      strokeDashArray: 2,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    legend: {
      position: 'top',
      horizontalAlign: 'left',
      labels: { colors: theme.palette.text.secondary },
      fontSize: '12px',
      itemMargin: {
        horizontal: 8,
        vertical: 4,
      },
    },
    plotOptions: {
      bar: {
        columnWidth: '60%',
        borderRadius: 4,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
      },
    },
    stroke: { colors: ['transparent'], show: true, width: 1 },
    theme: { mode: theme.palette.mode },
    xaxis: {
      categories,
      axisBorder: { color: theme.palette.divider, show: true },
      axisTicks: { color: theme.palette.divider, show: true },
      labels: {
        offsetY: 5,
        style: {
          colors: theme.palette.text.secondary,
          fontSize: '11px',
        },
        maxHeight: 60,
        formatter: function (value: any) {
          // Nếu là array thì ApexCharts sẽ render nhiều dòng
          return Array.isArray(value) ? value : [value];
        },
      },
    },
    yaxis: {
      title: {
        text: 'Number of Tasks',
        style: { color: theme.palette.text.secondary },
      },
      labels: {
        formatter: (value: number) => Math.round(value).toString(),
        offsetX: -10,
        style: { colors: theme.palette.text.secondary },
      },
    },
    tooltip: {
      shared: true,
      intersect: false,
      theme: theme.palette.mode,
      y: {
        formatter: function (value: number) {
          return `${value} tasks`;
        },
      },
      x: {
        formatter: function (value: any) {
          if (Array.isArray(value)) {
            return value.join(' ');
          }
          return value;
        },
      },
    },
  };
}
