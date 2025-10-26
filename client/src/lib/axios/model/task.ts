//import {TaiLieu, TaiLieuUpload} from "@/lib/axios/model/tai-lieu";
import { Employee } from "@/lib/axios/model/employee";
//import {CauHinh} from "@/lib/axios/model/cau-hinh";
import { Page, SearchParameter } from "@/lib/axios/model/pagination";
import { Project } from "./project";
export interface ProjectTaskPage extends Page<ProjectTaskDetail> {
}
export interface ProjectTaskDetail {
    id: number
    projectName: string
    startDate: string
    endDate: string
    status?: string
    projectTasks?: ProjectTaskView[]

}

export interface ProjectTaskPage extends Page<ProjectTaskDetail> {
}
export interface ProjectTaskView {
    id: number
    title: string
    description: string
    startDate: string
    dueDate: string
    completedDate: string
    status: string
    priority: string
    assignedBy: Employee
    assignedTo: Employee
    project: Project
}
export interface Task {
    id?: number
    title: string
    description: string
    projectId: number
    assignedById?: number
    assignedToId?: number
    startDate: string
    dueDate?: string | null;
}

export interface TaskEdit {
    id: number
    title: string
    description: string
    projectId?: number
    status: string
    priority: string
    assignedById?: number
    assignedToId?: number
    startDate: string
    dueDate?: string | null;
}


export interface TaskCheck {
    id: number
    status: string
    evaluate: string
}

export interface TaskReport {
    id: number
    reason: string
    result: string
}

export interface TaskDetail {
    id: number
    project: Project
    title: string
    description: string
    assignedTo: Employee
    assignedBy: Employee
    startDate: string
    dueDate: string
    reason: string
    result: string
    evaluate: string
    completedDate: string
    status: TasksStatusValue
    priority: TaskPriorityValue
}


export interface TaskDetailPage extends Page<TaskDetail> {
}

export type TasksStatusValue = "TO_DO"
    | "IN_PROGRESS"
    | "BLOCKED"
    | "DONE"
    | "ARCHIVED";
export const TasksStatusValueOptions = [
    { value: "TO_DO", label: "to do" },
    { value: "IN_PROGRESS", label: "in progress" },
    { value: "BLOCKED", label: "blocked" },
    { value: "DONE", label: "done" },
    { value: "ARCHIVED", label: "archived" }
];
export const taskStatusMap: Record<TasksStatusValue, { label: string, color: "default" | "info" | "error" | "success" | "secondary" }> = {
    "TO_DO": { label: 'to do', color: 'default' },
    "IN_PROGRESS": { label: 'in progress', color: 'info' },
    "BLOCKED": { label: 'blocked', color: 'error' },
    "DONE": { label: 'done', color: 'success' },
    "ARCHIVED": { label: 'archived', color: 'secondary' },
} as const;

export type TaskPriorityValue = "LOW"
    | "MEDIUM"
    | "HIGH"
    | "CRITICAL";
export const TaskPriorityValueOptions = [
    { value: "LOW", label: "low" },
    { value: "MEDIUM", label: "medium" },
    { value: "HIGH", label: "high" },
    { value: "CRITICAL", label: "critical" }
];

export const taskPriorityMap: Record<TaskPriorityValue, { label: string, color: "success" | "info" | "warning" | "error" }> = {
    "LOW": { label: 'low', color: 'success' },
    "MEDIUM": { label: 'medium', color: 'info' },
    "HIGH": { label: 'high', color: 'warning' },
    "CRITICAL": { label: 'critical', color: 'error' },
} as const;



export interface ProjectTaskSearchParameter extends SearchParameter {
    title?: string
    from?: string
    to?: string
    status?: TasksStatusValue
    priority?: TaskPriorityValue

}


export const ProjectTaskQueries = {
    title: 'q1',
    status: 'q2',
    priority: 'q3',
    from: 'q4',
    to: 'q5',
    pageNumber: 'p1'
}


export interface TaskTotalView {
    total: number
}
export interface TaskDoneView {
    done: number
    donePercent: number
}

export interface TaskOverDueView {
    overdue: number
    overduePercent: number

}

export interface TaskOnTimeView {
    onTime: number
    onTimePercent: number
}

export interface ProjectTaskChartView {
    name: string
    TO_DO: number
    IN_PROGRESS: number
    BLOCKED: number
    DONE: number
    ARCHIVED: number

}

export interface TaskChartView {
    TO_DO: number
    IN_PROGRESS: number
    BLOCKED: number
    DONE: number
    ARCHIVED: number

}

export interface TaskTimeLineView {
    title: string;
    fullName: string;
    startDate: string;
    dueDate: string;
    status: string;
    priority: TaskPriorityValue;
}