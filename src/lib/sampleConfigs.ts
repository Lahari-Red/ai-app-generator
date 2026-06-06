/**
 * Sample configurations for the playground selector.
 *
 * Each is a complete, valid config exercising different parts of the engine.
 * "Sales Dashboard" intentionally nests a layout inside a layout to demonstrate
 * the recursive renderer; "Event Registration" exercises every form field type.
 */

export interface SampleConfig {
  id: string;
  name: string;
  config: unknown;
}

const studentManagement: unknown = {
  page: {
    title: "Student Management Dashboard",
    layout: "stack",
    components: [
      {
        type: "dashboard",
        title: "Overview",
        metrics: [
          { label: "Total Students", value: 1245, trend: 4.2 },
          { label: "Active", value: 1180, trend: 1.1 },
          { label: "On Leave", value: 42, trend: -2.3 },
          { label: "Graduating", value: 312, trend: 8.5 },
        ],
      },
      {
        type: "table",
        title: "Recent Students",
        pageSize: 5,
        columns: [
          { key: "name", label: "Name" },
          { key: "grade", label: "Grade" },
          { key: "status", label: "Status" },
          { key: "gpa", label: "GPA" },
        ],
        rows: [
          { name: "Aarav Sharma", grade: "Sophomore", status: "Active", gpa: 8.6 },
          { name: "Mei Tanaka", grade: "Senior", status: "Active", gpa: 9.1 },
          { name: "Liam O'Brien", grade: "Freshman", status: "On Leave", gpa: 7.2 },
          { name: "Sofia Rossi", grade: "Junior", status: "Active", gpa: 8.9 },
          { name: "Noah Kim", grade: "Senior", status: "Graduating", gpa: 9.4 },
          { name: "Priya Patel", grade: "Sophomore", status: "Active", gpa: 8.1 },
          { name: "Lucas Müller", grade: "Junior", status: "Active", gpa: 7.8 },
          { name: "Zara Ahmed", grade: "Freshman", status: "Active", gpa: 8.3 },
        ],
      },
    ],
  },
};

const employeeDirectory: unknown = {
  page: {
    title: "Employee Directory",
    layout: "stack",
    components: [
      {
        type: "layout",
        layout: "grid",
        children: [
          { type: "card", title: "Headcount", value: 328, description: "Across 6 teams" },
          { type: "card", title: "Open Roles", value: 14, description: "Hiring now" },
          { type: "card", title: "Avg Tenure", value: "3.4 yrs", description: "Company-wide" },
        ],
      },
      {
        type: "table",
        title: "Employees",
        pageSize: 6,
        columns: [
          { key: "name", label: "Name" },
          { key: "dept", label: "Department" },
          { key: "role", label: "Role" },
          { key: "email", label: "Email" },
        ],
        rows: [
          { name: "Elena Vasquez", dept: "Engineering", role: "Staff Engineer", email: "elena@acme.io" },
          { name: "Marcus Lee", dept: "Design", role: "Design Lead", email: "marcus@acme.io" },
          { name: "Fatima Noor", dept: "Product", role: "PM", email: "fatima@acme.io" },
          { name: "David Chen", dept: "Engineering", role: "Frontend Eng", email: "david@acme.io" },
          { name: "Grace Okoro", dept: "Marketing", role: "Growth Lead", email: "grace@acme.io" },
          { name: "Tom Becker", dept: "Sales", role: "AE", email: "tom@acme.io" },
          { name: "Yuki Sato", dept: "Engineering", role: "Backend Eng", email: "yuki@acme.io" },
          { name: "Aisha Khan", dept: "People", role: "Recruiter", email: "aisha@acme.io" },
        ],
      },
    ],
  },
};

const salesDashboard: unknown = {
  page: {
    title: "Sales Dashboard",
    layout: "stack",
    components: [
      {
        type: "dashboard",
        title: "This Quarter",
        metrics: [
          { label: "Revenue", value: "$1.24M", trend: 12.5 },
          { label: "Orders", value: 8421, trend: 6.4 },
          { label: "Avg Order Value", value: "$147", trend: -1.8 },
          { label: "Conversion", value: "3.2%", trend: 0.6 },
        ],
      },
      {
        // A layout nested inside the page layout — and a layout nested again
        // inside this one, to show the recursive renderer handling depth.
        type: "layout",
        layout: "grid",
        children: [
          {
            type: "table",
            title: "Top Products",
            pageSize: 5,
            columns: [
              { key: "product", label: "Product" },
              { key: "units", label: "Units" },
              { key: "revenue", label: "Revenue" },
            ],
            rows: [
              { product: "Pro Plan", units: 1820, revenue: "$268k" },
              { product: "Team Plan", units: 940, revenue: "$141k" },
              { product: "Starter", units: 3110, revenue: "$93k" },
              { product: "Add-on: Storage", units: 612, revenue: "$31k" },
              { product: "Add-on: Seats", units: 488, revenue: "$24k" },
            ],
          },
          {
            type: "layout",
            layout: "stack",
            children: [
              { type: "card", title: "Refund Rate", value: "1.1%", description: "Down from 1.6%" },
              { type: "card", title: "New Customers", value: 642, description: "+18% MoM" },
            ],
          },
        ],
      },
    ],
  },
};

const eventRegistration: unknown = {
  page: {
    title: "Event Registration",
    layout: "stack",
    components: [
      {
        type: "card",
        title: "TechFest 2026",
        value: "June 20",
        description: "Register below to reserve your seat.",
      },
      {
        type: "form",
        title: "Attendee Details",
        submitLabel: "Register",
        fields: [
          { type: "text", name: "fullName", label: "Full Name", required: true, placeholder: "Jane Doe" },
          { type: "email", name: "email", label: "Email", required: true, placeholder: "jane@example.com" },
          {
            type: "select",
            name: "ticket",
            label: "Ticket Type",
            required: true,
            options: [
              { label: "Standard", value: "standard" },
              { label: "VIP", value: "vip" },
              { label: "Student", value: "student" },
            ],
          },
          { type: "number", name: "guests", label: "Number of Guests", placeholder: "0" },
          { type: "textarea", name: "notes", label: "Dietary / Accessibility Notes", placeholder: "Optional" },
          { type: "checkbox", name: "agree", label: "I accept the code of conduct", required: true },
        ],
      },
    ],
  },
};

export const sampleConfigs: SampleConfig[] = [
  { id: "students", name: "Student Management Dashboard", config: studentManagement },
  { id: "employees", name: "Employee Directory", config: employeeDirectory },
  { id: "sales", name: "Sales Dashboard", config: salesDashboard },
  { id: "event", name: "Event Registration Form", config: eventRegistration },
];
