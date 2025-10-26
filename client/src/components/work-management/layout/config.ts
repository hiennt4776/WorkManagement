import type { NavItemConfig } from '@/types/nav';
import { paths } from '@/paths';

export const navItems = [
  { key: 'overview', title: 'Overview', href: paths.workmanagement.overview, icon: 'chart-pie' }
  , { key: 'department', title: 'Department', href: paths.workmanagement.department, icon: 'archive' }
  , { key: 'project', title: 'Project', href: paths.workmanagement.project, icon: 'presentationChart' }
  , { key: 'tasks', title: 'Tasks', href: paths.workmanagement.task, icon: 'table', }
  , { key: 'timeline', title: 'Timeline', href: paths.workmanagement.timeline, icon: 'timeline' }
  , { key: 'employees', title: 'Employees', href: paths.workmanagement.employee, icon: 'usersthree' }
  , { key: 'users', title: 'Users', href: paths.workmanagement.user, icon: 'userlist' }
  , { key: 'account', title: 'Account', href: paths.workmanagement.account, icon: 'account' }
  // , { key: 'department', title: 'Department', href: paths.workmanagement.overview, icon: 'archive' }
  //  , { key: 'tasks', title: 'Tasks', href: paths.workmanagement.overview, icon: 'check-square' }
  // , { key: 'settings', title: 'Settings', href: paths.workmanagement.settings, icon: 'cog' }
  // , { key: 'help', title: 'Help', href: paths.workmanagement.help, icon: 'question-circle' }
  // , { key: 'logout', title: 'Logout', href: paths.auth.logout, icon: 'sign-out-alt' } 


] satisfies NavItemConfig[];
