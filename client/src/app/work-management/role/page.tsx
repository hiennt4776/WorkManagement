"use client";
import * as React from 'react';
import { useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';
import { handleApiError } from "@/lib/axios/error-handler";
import { getListRole } from "@/lib/axios/service/role-service";
import { Role } from "@/lib/axios/model/role";
import { RoleTable } from "@/components/work-management/role/role-table";

export default function Page(): React.JSX.Element {
  const [roles, setRoles] = useState<Role[]>();
  useEffect(() => {
    getListRole()
      .then(value => {
        setRoles(value)
      })
      .catch(handleApiError)
  }, []);
  console.log(roles);
  return (
    <>
      <title>Chuyên Ngành</title>
      <Stack spacing={3}>
        {roles && (
          <RoleTable
            // onPageChange={changePage}
            rolePage={roles}
          ///rowsPerPage={20}

          />
        )}
      </Stack>

    </>
  );
}

