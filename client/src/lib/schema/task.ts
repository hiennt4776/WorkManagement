import { z as zod } from "zod";
import dayjs from "dayjs";
import { Task } from "@/lib/axios/model/task";
export const projectTaskFilterSchema = zod.object({
  title: zod.string().optional(),
  status: zod.string().optional(),
  priority: zod.string().optional(),
  from: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable()),
  to: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable())
})

export type ProjectTaskFilterSchema = zod.infer<typeof projectTaskFilterSchema>;

const assignedToSelectionSchema = zod.object({
  id: zod.number().optional(),
  fullName: zod.string()
}, {
  required_error: 'Staff is required'
})
////

const projectSelectionSchema = zod.object({
  id: zod.number().optional(),
  projectName: zod.string()
}, {
  required_error: 'Project is required'
})

export const taskSchemaEdit = zod.object({
  id: zod.number(),
  project: projectSelectionSchema,
  title: zod.string({ required_error: 'Title is required.' }),
  description: zod.string().optional().default(""),
  assignedTo: assignedToSelectionSchema,
  priority: zod.string(),
  status: zod.string(),
  startDate: zod.preprocess((val) => {
    return dayjs(val as string).format("YYYY-MM-DD");
  }, zod.string({ required_error: "Start date is required." }).date()),
  dueDate: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable())
});
export type TaskValuesEdit = zod.infer<typeof taskSchemaEdit>;

////
export const taskSchemaCreate = zod.object({
  projectId: zod.number(),
  title: zod.string({ required_error: 'Title is required.' }),
  description: zod.string().optional().default(""),
  assignedTo: assignedToSelectionSchema,
  priority: zod.string(),
  status: zod.string(),
  startDate: zod.preprocess((val) => {
    return dayjs(val as string).format("YYYY-MM-DD");
  }, zod.string({ required_error: "Start date is required." }).date()),
  dueDate: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable())
});
export function transform(taskValues: TaskValues): Task {
  return {
    ...taskValues,
    projectId: taskValues.projectId,
    assignedToId: taskValues.assignedTo.id,
    dueDate: taskValues.dueDate,
    startDate: taskValues.startDate,


  }

}
export type TaskValues = zod.infer<typeof taskSchemaCreate>;

////

export const taskSchemaReport = zod.object({
  id: zod.number(),
  result: zod.string({ required_error: 'Result is required.' }),
  reason: zod.string().optional().default(""),
});
export type TaskValuesReport = zod.infer<typeof taskSchemaReport>;

/////////

export const taskSchemaCheck = zod.object({
  id: zod.number(),
  status: zod.string(),
  evaluate: zod.string().optional().default(""),
});
export type TaskValuesCheck = zod.infer<typeof taskSchemaCheck>;
