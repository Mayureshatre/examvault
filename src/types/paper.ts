import { Models } from "appwrite";

export interface ExamPaper extends Models.Row {
  title: string;
  subject: string;
  semester: string;
  fileId: string;
}
