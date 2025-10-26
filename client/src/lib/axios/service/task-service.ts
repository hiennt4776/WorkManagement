import axiosInstance from "@/lib/axios/axios";

import {
  ProjectTaskSearchParameter,
  ProjectTaskPage,
  TasksStatusValue,
  TaskDetail,
  Task,
  TaskEdit,
  TaskReport,
  TaskCheck,
  TaskTotalView,
  TaskDoneView,
  TaskOverDueView,
  TaskOnTimeView,
  ProjectTaskChartView,
  TaskChartView,
  TaskTimeLineView
} from "@/lib/axios/model/task";
import {

  ProjectDetail

} from "@/lib/axios/model/project";
import { handleApiError } from "@/lib/axios/error-handler";
import { Employee, EmployeePage, EmployeeSearchParameter } from "@/lib/axios/model/employee";
import { toast } from "sonner";


export async function getSearchProjectTask(param: ProjectTaskSearchParameter) {
  try {
    const res = await axiosInstance.post(`/task/getSearch`, param);
    const pagination = JSON.parse(res.headers['x-pagination'] as string)
    return {
      content: res.data,
      pageable: pagination
    } satisfies ProjectTaskPage
  } catch (error) {
    handleApiError(error)
  }
}
export async function getAllStaffByProjectId(projectId: number) {
  const response = await axiosInstance.get(`/task/getAllStaffByProjectId/${projectId}`)
  return response.data as Employee[]
}
export async function addTask(task: Task) {
  try {
    const res = await axiosInstance.post('/task', task)
    toast.success('add task success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}
export async function getTask(taskId: number) {
  try {
    const res = await axiosInstance.get(`/task/getTaskByTaskId/${taskId}`)
    return res.data as TaskDetail
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getAllProjectByUser() {
  const response = await axiosInstance.get(`/task/getAllProjectByUser`)
  return response.data as ProjectDetail[]
}

export async function editTask(task: TaskEdit) {
  try {
    const res = await axiosInstance.put(`/task/${task.id}`, task)
    toast.success('add task success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}


export async function reportTask(task: TaskReport) {
  try {
    const res = await axiosInstance.put(`/task/reportTask/${task.id}`, task)
    toast.success('report task success.')
    return res
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}



export async function checkTask(task: TaskCheck) {
  try {
    const res = await axiosInstance.put(`/task/checkTask/${task.id}`, task)
    toast.success('report task success.')
    return res
  } catch (err: unknown) {
    handleApiError(err)
  }
}



export async function deleteTaskById(id: number) {
  try {
    const res = await axiosInstance.delete(`/task/${id}`)
    toast.success('add task success.')
    return res
  } catch (err: unknown) {
    handleApiError(err)
  }
}



export async function getTaskTotal() {
  try {
    const res = await axiosInstance.get(`/task/getTaskTotalAsync`)
    return res.data as TaskTotalView
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}


export async function getTaskDone() {
  try {
    const res = await axiosInstance.get(`/task/getTaskDoneAsync`)
    return res.data as TaskDoneView
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getTaskOverDue() {
  try {
    const res = await axiosInstance.get(`/task/getTaskOverDueAsync`)
    return res.data as TaskOverDueView
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getTaskOnTime() {
  try {
    const res = await axiosInstance.get(`/task/getTaskOnTimeAsync`)
    return res.data as TaskOnTimeView
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}


export async function getProjectTaskChart() {
  try {
    const res = await axiosInstance.get(`/task/getProjectTaskChart`)
    return res.data as ProjectTaskChartView[]
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
    return []; // đảm bảo không return undefined
  }
}


export async function getTaskChart() {
  try {
    const res = await axiosInstance.get(`/task/getTaskChart`)
    return res.data as TaskChartView
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
  }
}

export async function getTaskUpcomingDeadline() {
  try {
    const res = await axiosInstance.get(`/task/getTaskUpcomingDeadline`)
    return res.data as TaskDetail[]
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
    return []; // đảm bảo không return undefined
  }
}

export async function getTaskOverdue() {
  try {
    const res = await axiosInstance.get(`/task/getTaskOverdue`)
    return res.data as TaskDetail[]
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
    return []; // đảm bảo không return undefined
  }
}

export async function getTaskTimeLineView() {
  try {
    const res = await axiosInstance.get(`/task/getTaskTimeLine`)
    return res.data as TaskTimeLineView[]
  } catch (err: unknown) {
    toast.error('error.')
    handleApiError(err)
    return []; // đảm bảo không return undefined
  }
}