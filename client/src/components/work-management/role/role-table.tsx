"use client";

import * as React from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';

import Divider from '@mui/material/Divider';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
// import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import {Role} from "@/lib/axios/model/role";


interface RoleTableProps {
  rolePage: Role[]; // Assuming rolePage is an array of Role objects
   triggerRefresh?: () => void;
}

export function RoleTable({
  rolePage}: RoleTableProps): React.JSX.Element {
  // const [currentLinhVuc, setCurrentLinhVuc] = useState<CauHinh>()
  return (
    <Card>
      <Box sx={{overflowX: 'auto'}}>
        <Table sx={{minWidth: '800px'}}>
          <TableHead>
            <TableRow>


              <TableCell>Tên</TableCell>
              <TableCell>Hành Động</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>


            {rolePage.map((row) => {
              

              return (
                <TableRow hover key={row.id}>
               
                  <TableCell>
                    {row.id}
                  </TableCell>
                    <TableCell>
                    {row.roleName}
                  </TableCell>
                
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>
      <Divider/>
     
    </Card>
  );
}
