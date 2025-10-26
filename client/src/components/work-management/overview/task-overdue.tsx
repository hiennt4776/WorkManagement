import * as React from 'react';
import Avatar from '@mui/material/Avatar';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import type { SxProps } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { ArrowDown as ArrowDownIcon } from '@phosphor-icons/react/dist/ssr/ArrowDown';
import { ArrowUp as ArrowUpIcon } from '@phosphor-icons/react/dist/ssr/ArrowUp';
import { Users as UsersIcon } from '@phosphor-icons/react/dist/ssr/Users';
import { Warning as WarningIcon } from '@phosphor-icons/react/dist/ssr/Warning';
import LinearProgress from '@mui/material/LinearProgress';

export interface TaskOverdueProps {
  diff?: number;

  sx?: SxProps;
  value?: number;
  percent?: number;
}

export function TaskOverdue({ diff, percent, sx, value }: TaskOverdueProps): React.JSX.Element {
  console.log(percent + 'Number:' + Number(percent))
  return (
    <Card sx={sx}>
      <CardContent>
        <Stack spacing={2}>
          <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }} spacing={3}>
            <Stack spacing={1}>
              <Typography color="text.secondary" variant="overline">
                Task Overdue
              </Typography>
              <Typography variant="h4">{value}</Typography>
            </Stack>
            <Avatar sx={{ backgroundColor: 'var(--mui-palette-error-main)', height: '56px', width: '56px' }}>
              <WarningIcon fontSize="var(--icon-fontSize-lg)" />
            </Avatar>
          </Stack>
          {percent ? (
            <Stack sx={{ alignItems: 'center' }} direction="row" spacing={2}>
              <Stack sx={{ alignItems: 'center' }} direction="row" spacing={0.5}>
                <Typography color='var(--mui-palette-error-main)' variant="body2">
                  {percent}%
                </Typography>
              </Stack>
            </Stack>
          ) : null}
          <div>
            <LinearProgress value={Number(percent)} variant="determinate" />
          </div>
        </Stack>
      </CardContent>
    </Card>
  );
}
