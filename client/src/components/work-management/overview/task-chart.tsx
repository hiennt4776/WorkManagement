'use client';

import * as React from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Stack from '@mui/material/Stack';
import { useTheme } from '@mui/material/styles';
import type { SxProps } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import type { ApexOptions } from 'apexcharts';
import { TaskChartView } from '@/lib/axios/model/task';
import { Chart } from '@/components/core/chart';

export interface TaskChartProps {
  data?: TaskChartView; // bắt buộc phải có data
  sx?: SxProps;
}

export function TaskChart({ data, sx }: TaskChartProps): React.JSX.Element {
  const labels = React.useMemo(() => Object.keys(data ?? {}), [data]);
  const chartSeries = React.useMemo(() => Object.values(data ?? {}), [data]);

  const chartOptions = useChartOptions(labels);

  return (
    <Card sx={sx}>
      <CardHeader title="Task Status Overview" />
      <CardContent>
        <Stack spacing={2}>
          <Chart
            height={300}
            options={chartOptions}
            series={chartSeries}   // ❗ apexcharts dùng "series", không phải "data"
            type="pie"
            width="100%"
          />

          <Stack
            direction="row"
            spacing={2}
            sx={{ alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap' }}
          >
            {Object.entries(data ?? {}).map(([label, value]) => (
              <Stack
                key={label}
                spacing={1}
                sx={{ alignItems: 'center', minWidth: 100 }}
              >
                <Typography variant="h6">{label}</Typography>
                <Typography color="text.secondary" variant="subtitle2">
                  {value}
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

function useChartOptions(labels: string[]): ApexOptions {
  const theme = useTheme();

  return {
    chart: { background: 'transparent' },
    colors: [
      theme.palette.grey[500],  // TO_DO
      theme.palette.info.main,    // IN_PROGRESS
      theme.palette.error.main,   // BLOCKED
      theme.palette.success.main, // DONE
      theme.palette.secondary.main, // DONE


      // theme.palette.primary.main,
      // theme.palette.success.main,
      // theme.palette.warning.main,
      // theme.palette.error.main,
      // theme.palette.info.main,
    ],
    dataLabels: { enabled: false },
    labels,
    legend: { show: true, position: 'bottom' },
    plotOptions: { pie: { expandOnClick: false } },
    states: {
      active: { filter: { type: 'none' } },
      hover: { filter: { type: 'none' } },
    },
    stroke: { width: 0 },
    theme: { mode: theme.palette.mode },
    tooltip: { fillSeriesColor: false },
  };
}
