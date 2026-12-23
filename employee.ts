import type { Department, IEmployee } from "../interfaces/employee.interface.js";

export class Employee implements IEmployee {
  constructor(
    public readonly id: string,
    public name: string,
    public role: string,
    public department: Department,
    public salary: number,
  ) {}
}
