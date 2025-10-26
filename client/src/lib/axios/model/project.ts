import { DocumentView } from "@/lib/axios/model/document";
import { Employee } from "@/lib/axios/model/employee";

import { Page, SearchParameter } from "@/lib/axios/model/pagination";

export interface Project {
  projectName: string
  description: string
  startDate: string
  endDate?: string | null;
  status?: string
  budget?: number
  managementId?: number
  projectStaffs?: ProjectStaffCreate[]

}

export interface ProjectPage extends Page<ProjectDetail> {
}


export interface ProjectDetail {
  id: number
  projectName: string
  description: string
  startDate: string
  endDate: string
  status?: string
  budget?: number
  management: Employee
  managementEmployee?: Employee
  projectStaffs?: ProjectStaffView[]
  documents?: DocumentView[]

}
export interface ProjectEdit extends Project {
  id: number
}
export const statusMap: Record<ProjectsStatusValue, { label: string, color: "default" | "info" | "error" | "success" | "secondary" }> = {
  "TO_DO": { label: 'to do', color: 'default' },
  "IN_PROGRESS": { label: 'in progress', color: 'info' },
  "BLOCKED": { label: 'blocked', color: 'error' },
  "DONE": { label: 'done', color: 'success' },
  "ARCHIVED": { label: 'archived', color: 'secondary' },
} as const;



export type ProjectsStatusValue = "TO_DO"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "DONE"
  | "ARCHIVED";

export const ProjectsStatusValueOptions = [
  { value: "TO_DO", label: "to do" },
  { value: "IN_PROGRESS", label: "in progress" },
  { value: "BLOCKED", label: "blocked" },
  { value: "DONE", label: "done" },
  { value: "ARCHIVED", label: "archived" }
];


export interface ProjectStaffCreate {
  employeeId: number

}

export interface ProjectStaffView {
  id: number
  employee: Employee

}


export interface ProjectSearchParameter extends ProjectParameter {
  from?: string
  to?: string
  status?: ProjectsStatusValue

}


export interface ProjectParameter extends SearchParameter {
  projectName?: string
  status?: ProjectsStatusValue
  from?: string
  to?: string
}

export const ProjectQueries = {
  projectName: 'q1',
  status: 'q2',
  from: 'q3',
  to: 'q4',
  pageNumber: 'p1'
}


