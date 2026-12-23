import { Employee } from "../models/employee.js";
export class EmployeeService {
    constructor() {
        this.employees = [];
    }
    getAll() { return this.employees; }
    find(id) { return this.employees.find(e => e.id === id); }
    save(input, editingId) {
        const error = this.validate(input);
        if (error)
            return { success: false, message: error };
        const id = editingId ?? input.id.trim().toUpperCase();
        if (!editingId && this.find(id))
            return { success: false, message: `Employee ID ${id} already exists.` };
        const employee = new Employee(id, input.name.trim(), input.role.trim(), input.department, input.salary);
        if (editingId) {
            const index = this.employees.findIndex(e => e.id === editingId);
            if (index < 0)
                return { success: false, message: "Employee not found." };
            this.employees[index] = employee;
        }
        else {
            this.employees.push(employee);
        }
        return { success: true, data: employee, message: `${employee.name} ${editingId ? "updated" : "added"}.` };
    }
    delete(id) {
        if (!this.find(id))
            return { success: false, message: "Employee not found." };
        this.employees = this.employees.filter(e => e.id !== id);
        return { success: true, data: id, message: `Employee ${id} deleted.` };
    }
    validate(e) {
        if (!/^[A-Za-z0-9-]{2,10}$/.test(e.id.trim()))
            return "ID must be 2 to 10 letters, numbers or hyphens.";
        if (!/^[A-Za-z][A-Za-z .'-]{1,49}$/.test(e.name.trim()))
            return "Enter a valid name (2 to 50 letters).";
        if (e.role.trim().length < 2)
            return "Enter a role.";
        if (!e.department)
            return "Choose a department.";
        if (!Number.isFinite(e.salary) || e.salary <= 0)
            return "Salary must be a number above 0.";
        return null;
    }
}
export class QueryService {
    constructor() {
        this.queries = [];
    }
    getAll() {
        return this.queries;
    }
    add(employeeId, text) {
        if (!employeeId || text.trim().length < 5)
            return false;
        this.queries.push({ id: this.queries.length + 1, employeeId, text: text.trim(), status: "open" });
        return true;
    }
    resolve(id, resolution) {
        const query = this.queries.find(q => q.id === id);
        if (!query || !resolution.trim())
            return false;
        query.status = "resolved";
        query.resolution = resolution.trim();
        return true;
    }
}
