import {toast} from "sonner";
import {AxiosError} from "axios";

export function handleApiError(e: unknown) {
  if (typeof (e) === "string") {
    toast.error(e)
  } else if (e instanceof AxiosError) {
    const ex = e as AxiosError
    const errPayload = ex.response?.data as BadRequestPayload
    switch (ex.response?.status) {
      case 403:
        toast.error("You do not have sufficient access rights. Please contact Admin to work.")
        break;
      case 400:
        toast.error(`Error: ${errPayload.message}`);
        break;
      default:
        toast.error("System error. Please contact Admin.")
    }
  }
}

interface BadRequestPayload {
  message: string
}
