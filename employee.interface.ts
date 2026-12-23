export type Department = "Engineering" | "HR" | "Sales" | "Finance";
export interface IEmployee {
  readonly id: string;
  name: string;
  role: string;
  department: Department;
  salary: number;
}
export type Result<T> = { success: true; data: T; message: string } | { success: false; message: string };

export interface IQuery {
  readonly id: number;
  employeeId: string;
  text: string;
  status: "open" | "resolved";
  resolution?: string;
}
