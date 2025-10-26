import * as React from "react";
import { useEffect, useState } from "react";
import { ProjectDetail } from "@/lib/axios/model/project";
import { getProject } from "@/lib/axios/service/project-service";
import { handleApiError } from "@/lib/axios/error-handler";
import uniqBy from "lodash/uniqBy";
import without from "lodash/without";
import { uploadDocument } from "@/lib/axios/service/document-service";
import Grid from "@mui/material/Grid";
import { Button, TextField } from "@mui/material";
import { FileCloud } from "@phosphor-icons/react";
import IconButton from "@mui/material/IconButton";
import { icons } from "@/components/work-management/layout/icons";
import Stack from "@mui/material/Stack";
import { toast } from "sonner";

const DeleteIcon = icons.delete;

interface DocumentItem {
    file: File;
    name: string;
}

export function ProjectDocumentModal({ projectId, afterSubmit }: { projectId?: number; afterSubmit: () => void }) {
    const [project, setProject] = useState<ProjectDetail>();
    const [documents, setDocuments] = useState<DocumentItem[]>([]);
    const [isPending, setIsPending] = React.useState<boolean>(false);

    useEffect(() => {
        if (projectId)
            getProject(projectId)
                .then((data) => {
                    setProject(data);
                })
                .catch(handleApiError);
    }, [projectId]);

    const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!event.target.files) return;

        const selectedFiles = Array.from(event.target.files).map((file) => ({ file, name: file.name }));

        setDocuments((prev) =>
            uniqBy([...prev, ...selectedFiles], (doc) => doc.file.name)
        );

        // Reset input để chọn cùng 1 file nhiều lần vẫn trigger được onChange
        event.target.value = "";
    };

    const onFileRemove = (doc: DocumentItem) => {
        setDocuments(without(documents, doc));
    };

    const onNameChange = (index: number, name: string) => {
        setDocuments((prev) => {
            const updated = [...prev];
            updated[index].name = name;
            return updated;
        });
    };

    const onSaveButtonClick = React.useCallback(async () => {
        if (documents.length === 0) {
            toast.error("Please choose file");
            return;
        }

        setIsPending(true);
        if (project) await uploadDocument(project.id, documents);
        setIsPending(false);
        afterSubmit();
    }, [project, documents]);

    return (
        <Stack spacing={4}>
            <Grid item md={12} xs={12}>
                <Button
                    component="label"
                    variant="outlined"
                    size="large"
                    fullWidth
                    tabIndex={-1}
                    color="secondary"
                    sx={{ borderStyle: "dashed" }}
                    startIcon={<FileCloud size="75" />}
                >
                    Choose file document
                    <input
                        type="file"
                        onChange={onFileChange}
                        accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf"
                        hidden
                        multiple
                    />
                </Button>
                <h2>List of attached files</h2>
                {documents.map((doc, index) => (
                    <Grid
                        key={`upload-${doc.file.name}`}
                        container
                        spacing={2}
                        alignItems="center"
                        sx={{ mb: 2 }} // <-- Thêm khoảng cách giữa các dòng
                    >
                        <Grid item xs={5}>
                            <span>{doc.file.name}</span>
                        </Grid>
                        <Grid item xs={5}>
                            <TextField
                                size="small"
                                fullWidth
                                label="Document Name"
                                value={doc.name}
                                onChange={(e) => onNameChange(index, e.target.value)}
                            />
                        </Grid>
                        <Grid item xs={2}>
                            <IconButton onClick={() => onFileRemove(doc)}>
                                <DeleteIcon color="red" />
                            </IconButton>
                        </Grid>
                    </Grid>
                ))}

            </Grid>

            <Grid item container md={12} xs={12} justifyContent="flex-end">
                <Button disabled={isPending} type="button" onClick={onSaveButtonClick} variant="contained">
                    Save
                </Button>
            </Grid>
        </Stack>
    );
}
