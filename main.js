import { EmployeeService, QueryService } from "./services/employee.service.js";
// generic helper to get a typed element
function el(id) {
    const node = document.getElementById(id);
    if (!node)
        throw new Error(`Missing element #${id}`);
    return node;
}
const service = new EmployeeService();
const queries = new QueryService();
const form = el("form");
const field = (id) => el(id);
const money = (value) => `₹${value.toLocaleString("en-IN")}`;
let editingId = null;
function toast(result) {
    const box = document.createElement("div");
    box.className = `toast ${result.success ? "success" : "error"}`;
    box.textContent = result.message;
    el("toasts").append(box);
    setTimeout(() => box.remove(), 3000);
}
// shake the field that failed validation
function markInvalid(message) {
    const id = message.startsWith("ID") || message.startsWith("Employee ID") ? "id"
        : message.includes("name") ? "name"
            : message.includes("role") ? "role"
                : message.includes("department") ? "department"
                    : "salary";
    field(id).classList.add("invalid");
}
function clearInvalid() {
    form.querySelectorAll(".invalid").forEach(node => node.classList.remove("invalid"));
}
function setMode(id) {
    editingId = id;
    field("id").disabled = id !== null;
    el("submit").textContent = id ? "Save changes" : "Add employee";
    el("form-title").textContent = id ? "Edit employee" : "Add employee";
}
function resetForm() {
    form.reset();
    clearInvalid();
    setMode(null);
}
function edit(e) {
    clearInvalid();
    setMode(e.id);
    field("id").value = e.id;
    field("name").value = e.name;
    field("role").value = e.role;
    field("department").value = e.department;
    field("salary").value = String(e.salary);
    form.scrollIntoView({ behavior: "smooth", block: "center" });
}
function view(e) {
    el("details").textContent =
        `ID: ${e.id}\nName: ${e.name}\nRole: ${e.role}\nDepartment: ${e.department}\nSalary: ${money(e.salary)}`;
    el("dialog").showModal();
}
function remove(e, row) {
    if (!confirm(`Delete ${e.name}?`))
        return;
    const result = service.delete(e.id);
    if (editingId === e.id)
        resetForm();
    toast(result);
    row.className = "";
    void row.offsetWidth; // restart the animation
    row.className = "row-out";
    setTimeout(() => render(), 350);
}
function button(text, style, action) {
    const node = document.createElement("button");
    node.textContent = text;
    node.className = `btn ${style}`;
    node.addEventListener("click", action);
    return node;
}
function updateStats() {
    const all = service.getAll();
    el("stat-count").textContent = String(all.length);
    el("stat-departments").textContent = String(new Set(all.map(e => e.department)).size);
    el("stat-salary").textContent = money(all.reduce((sum, e) => sum + e.salary, 0));
    updateDashboard(all);
    drawDepartments(all);
}
// one card per department, listing its employees
function drawDepartments(all) {
    const names = [...new Set(all.map(e => e.department))];
    el("departments").replaceChildren(...names.map(name => {
        const card = document.createElement("article");
        card.className = "dept";
        const members = all.filter(e => e.department === name);
        const title = document.createElement("h3");
        title.textContent = `${name} (${members.length})`;
        card.append(title, ...members.map(e => {
            const line = document.createElement("p");
            line.textContent = `${e.id} · ${e.name} · ${e.role}`;
            return line;
        }));
        return card;
    }));
}
// newId marks the row that should slide in
function render(newId) {
    const rows = el("rows");
    rows.replaceChildren();
    const query = field("search").value.trim().toLowerCase();
    const sortBy = field("sort").value;
    const list = service.getAll()
        .filter(e => `${e.id} ${e.name} ${e.department}`.toLowerCase().includes(query))
        .sort((a, b) => {
        if (sortBy === "name")
            return a.name.localeCompare(b.name);
        if (sortBy === "salary-low")
            return a.salary - b.salary;
        if (sortBy === "salary-high")
            return b.salary - a.salary;
        return a.id.localeCompare(b.id);
    });
    for (const e of list) {
        const row = rows.insertRow();
        if (e.id === newId)
            row.className = "row-in";
        for (const value of [e.id, e.name, e.role, e.department, money(e.salary)]) {
            row.insertCell().textContent = value;
        }
        row.insertCell().append(button("View", "", () => view(e)), button("Edit", "edit", () => edit(e)), button("Delete", "danger", () => remove(e, row)));
    }
    el("empty").textContent = "No employees found.";
    el("empty").hidden = list.length > 0;
    updateStats();
}
form.addEventListener("submit", event => {
    event.preventDefault();
    clearInvalid();
    const result = service.save({
        id: field("id").value,
        name: field("name").value,
        role: field("role").value,
        department: field("department").value,
        salary: Number(field("salary").value),
    }, editingId);
    toast(result);
    if (result.success) {
        resetForm();
        render(result.data.id);
    }
    else {
        markInvalid(result.message);
    }
});
el("cancel").addEventListener("click", resetForm);
el("search").addEventListener("input", () => render());
el("sort").addEventListener("change", () => render());
// charts and queries
function chart(id, data, prefix = "") {
    const max = Math.max(1, ...data.map(([, value]) => value));
    el(id).replaceChildren(...data.map(([label, value]) => {
        const row = document.createElement("div");
        row.className = "bar";
        const name = document.createElement("span");
        name.textContent = label;
        const fill = document.createElement("i");
        fill.style.width = `${(value / max) * 100}%`;
        const track = document.createElement("div");
        track.append(fill);
        const total = document.createElement("b");
        total.textContent = prefix + value.toLocaleString("en-IN");
        row.append(name, track, total);
        return row;
    }));
}
function drawQueries() {
    const all = queries.getAll();
    el("query-list").replaceChildren(...all.map(q => {
        const item = document.createElement("li");
        item.className = q.status;
        const text = document.createElement("p");
        const name = service.getAll().find(e => e.id === q.employeeId)?.name ?? "Former employee";
        text.textContent = `#${q.id} ${name} (${q.employeeId}): ${q.text}`;
        item.append(text);
        if (q.status === "resolved") {
            const done = document.createElement("small");
            done.textContent = `Resolved: ${q.resolution}`;
            item.append(done);
        }
        else {
            const note = document.createElement("input");
            note.setAttribute("aria-label", "Resolution note");
            const action = document.createElement("button");
            action.className = "btn primary";
            action.textContent = "Resolve";
            action.onclick = () => {
                if (queries.resolve(q.id, note.value))
                    drawQueries();
                else
                    note.classList.add("invalid");
            };
            item.append(note, action);
        }
        return item;
    }));
    const open = all.filter(q => q.status === "open").length;
    chart("chart-queries", [["Open", open], ["Resolved", all.length - open]]);
}
function updateDashboard(list) {
    const departments = [...new Set(list.map(e => e.department))];
    const inDept = (d) => list.filter(e => e.department === d);
    chart("chart-count", departments.map(d => [d, inDept(d).length]));
    chart("chart-salary", departments.map(d => [d, inDept(d).reduce((s, e) => s + e.salary, 0)]), "₹");
    el("query-employee").replaceChildren(...list.map(e => new Option(`${e.id} - ${e.name}`, e.id)));
    drawQueries();
}
el("query-form").addEventListener("submit", event => {
    event.preventDefault();
    const text = el("query-text");
    if (queries.add(el("query-employee").value, text.value)) {
        text.value = "";
        text.classList.remove("invalid");
        drawQueries();
    }
    else {
        text.classList.add("invalid");
    }
});
// three demo employees
const demo = [
    { id: "001", name: "Asha", role: "Developer", department: "Engineering", salary: 45000 },
    { id: "002", name: "Ravi", role: "Recruiter", department: "HR", salary: 40000 },
    { id: "003", name: "Meena", role: "Sales Lead", department: "Sales", salary: 60000 },
];
demo.forEach(e => service.save(e, null));
// demo queries
queries.add("001", "Laptop is running very slowly");
queries.add("002", "Payslip for November is missing");
queries.add("003", "Need access to the sales portal");
queries.resolve(3, "Access granted by IT");
render();
