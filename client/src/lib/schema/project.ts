import { z as zod } from "zod";
import dayjs from "dayjs";
import { Project } from "@/lib/axios/model/project";

const employeeSelectionSchema = zod.object({
  id: zod.number().optional(),
  fullName: zod.string()
})
const managementSelectionSchema = zod.object({
  id: zod.number().optional(),
  fullName: zod.string()
}, {
  required_error: 'Management is required'
})
const staffSchema = zod.object({
  employee: employeeSelectionSchema.refine(nv => nv.id !== undefined, {
    message: 'Staff is required'
  }),

});
export const projectSchema = zod.object({
  id: zod.number().optional(),
  projectName: zod.string({ required_error: 'Project Name is required.' }),
  description: zod.string().optional().default(""),
  management: managementSelectionSchema,
  staffs: zod.array(staffSchema),
  status: zod.string(),
  budget: zod.optional(zod.number()),
  startDate: zod.preprocess((val) => {
    return dayjs(val as string).format("YYYY-MM-DD");
  }, zod.string({ required_error: "Start date is required." }).date()),
  endDate: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable())
});
export function transform(projectValues: ProjectValues): Project {
  return {
    ...projectValues,
    projectStaffs: projectValues.staffs.map(n => {
      return {
        employeeId: n.employee.id ?? 0,
      }
    }),
    managementId: projectValues.management.id,
    endDate: projectValues.endDate,
    startDate: projectValues.startDate,

  }

}
export type ProjectValues = zod.infer<typeof projectSchema>;



export const projectFilterSchema = zod.object({
  projectName: zod.string().optional(),
  status: zod.string().optional(),
  from: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable()),
  to: zod.preprocess((val) => {
    const parsedDate = dayjs(val as string, "YYYY-MM-DD", true);
    return parsedDate.isValid() ? parsedDate.format("YYYY-MM-DD") : null;
  }, zod.string().nullable())
})
export type ProjectFilterValues = zod.infer<typeof projectFilterSchema>;


