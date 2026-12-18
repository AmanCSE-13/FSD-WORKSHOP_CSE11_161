import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
    {
        employeeId: {
            type: String,
            required: [true, "Employee ID is required"],
            unique: true,
            trim: true,
            uppercase: true,
            match: [/^[A-Z0-9-]+$/, "Employee ID must contain only letters, numbers, or hyphens"],
        },
        name: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
            maxlength: [100, "Name cannot exceed 100 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address"],
        },
        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true,
            match: [/^[0-9]{10}$/, "Phone number must be exactly 10 digits"],
        },
        department: {
            type: String,
            required: [true, "Department is required"],
            trim: true,
            enum: {
                values: ["IT", "HR", "Finance", "Marketing", "Sales", "Operations", "Engineering", "Design"],
                message: "{VALUE} is not a valid department",
            },
        },
        designation: {
            type: String,
            required: [true, "Designation is required"],
            trim: true,
            minlength: [2, "Designation must be at least 2 characters"],
            maxlength: [80, "Designation cannot exceed 80 characters"],
        },
        joiningDate: {
            type: Date,
            required: [true, "Joining date is required"],
        },
        salary: {
            type: Number,
            required: [true, "Salary is required"],
            min: [0, "Salary cannot be negative"],
        },
        status: {
            type: String,
            enum: {
                values: ["Active", "Inactive"],
                message: "Status must be either Active or Inactive",
            },
            default: "Active",
        },
        address: {
            type: String,
            trim: true,
            maxlength: [250, "Address cannot exceed 250 characters"],
            default: "",
        },
        employmentType: {
            type: String,
            enum: ["Full-Time", "Part-Time", "Contract", "Intern"],
            default: "Full-Time",
        },
    },
    {
        timestamps: true,
    }
);

employeeSchema.index({ name: "text", email: "text", employeeId: "text", designation: "text" });

const Employee = mongoose.model("Employee", employeeSchema);

export default Employee;
