export const paths = {
  home: '/',
  auth: { signIn: '/auth/sign-in', signUp: '/auth/sign-up', resetPassword: '/auth/reset-password' },
  workmanagement: {
    overview: '/work-management',
    role: '/work-management/role',
    department: '/work-management/department',
    project: '/work-management/project',
    task: '/work-management/task',
    timeline: '/work-management/timeline',
    employee: '/work-management/employee',
    user: '/work-management/user',
    account: '/work-management/account',
  },
  errors: { notFound: '/errors/not-found' },
} as const;
