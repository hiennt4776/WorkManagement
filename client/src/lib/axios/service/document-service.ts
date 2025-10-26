import axiosInstance from "@/lib/axios/axios";
import { handleApiError } from "@/lib/axios/error-handler";
import { toast } from "sonner";

export async function uploadDocument(projectId: number, documents: { file: File, name: string }[]) {
  try {
    const formData = new FormData();

    documents.forEach((doc, index) => {
      formData.append(`documents[${index}].file`, doc.file);
      formData.append(`documents[${index}].name`, doc.name);
    });

    const res = await axiosInstance.post(`/project/document/${projectId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data"
      }
    });

    toast.success("Add document success.");
    return res;
  } catch (err) {
    toast.error("Upload failed");
    throw err;
  }
}
