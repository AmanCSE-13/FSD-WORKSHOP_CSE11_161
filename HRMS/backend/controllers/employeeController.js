import mongoose from "mongoose";
import Employee from "../models/Employee.js";

const VALID_DEPARTMENTS = ["IT", "HR", "Finance", "Marketing", "Sales", "Operations", "Engineering", "Design"];

/**
 * Formats Mongoose validation and duplicate-key errors into clean HTTP responses.
 */
const handleControllerError = (res, error, fallbackMessage) => {
    if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map((err) => err.message);
        return res.status(400).json({
            success: false,
            message: errors[0] || "Validation failed",
            errors,
        });
    }

    if (error.code === 11000) {
        const field = Object.keys(error.keyValue || {})[0] || "field";
        const label = field === "employeeId" ? "Employee ID" : field.charAt(0).toUpperCase() + field.slice(1);
        return res.status(409).json({
            success: false,
            message: `${label} already exists`,
        });
    }

    return res.status(500).json({
        success: false,
        message: fallbackMessage,
        error: error.message,
    });
};

/**
 * Validates required employee payload fields on the server before DB writes.
 */
const validateEmployeePayload = (body, isUpdate = false) => {
    const errors = [];
    const requiredFields = ["employeeId", "name", "email", "phone", "department", "designation", "joiningDate", "salary"];

    if (!isUpdate) {
        for (const field of requiredFields) {
            if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
                errors.push(`${field} is required`);
            }
        }
    }

    if (body.salary !== undefined && (Number.isNaN(Number(body.salary)) || Number(body.salary) < 0)) {
        errors.push("Salary must be a valid non-negative number");
    }

    if (body.joiningDate !== undefined && Number.isNaN(Date.parse(body.joiningDate))) {
        errors.push("Joining date must be a valid date");
    }

    if (body.department !== undefined && !VALID_DEPARTMENTS.includes(body.department)) {
        errors.push(`Department must be one of: ${VALID_DEPARTMENTS.join(", ")}`);
    }

    if (body.status !== undefined && !["Active", "Inactive"].includes(body.status)) {
        errors.push("Status must be either Active or Inactive");
    }

    return errors;
};

/**
 * Builds a regex filter for employee search queries.
 */
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get all employees with optional search, department, and status filters
// @route   GET /api/employees
export const getEmployees = async (req, res) => {
    try {
        const { search = "", department = "", status = "", sort = "newest" } = req.query;
        const query = {};

        if (search.trim()) {
            const regex = new RegExp(escapeRegex(search.trim()), "i");
            query.$or = [
                { employeeId: regex },
                { name: regex },
                { email: regex },
                { designation: regex },
                { phone: regex },
            ];
        }

        if (department && department !== "All") {
            query.department = department;
        }

        if (status && status !== "All") {
            query.status = status;
        }

        let sortOption = { createdAt: -1 };
        if (sort === "name_asc") sortOption = { name: 1 };
        else if (sort === "name_desc") sortOption = { name: -1 };
        else if (sort === "salary_desc") sortOption = { salary: -1 };
        else if (sort === "salary_asc") sortOption = { salary: 1 };
        else if (sort === "oldest") sortOption = { joiningDate: 1 };

        const [employees, totalCount, activeCount, inactiveCount, departmentBreakdown] = await Promise.all([
            Employee.find(query).sort(sortOption),
            Employee.countDocuments(),
            Employee.countDocuments({ status: "Active" }),
            Employee.countDocuments({ status: "Inactive" }),
            Employee.aggregate([
                { $group: { _id: "$department", count: { $sum: 1 } } },
                { $sort: { count: -1, _id: 1 } },
            ]),
        ]);

        res.status(200).json({
            success: true,
            count: employees.length,
            stats: {
                total: totalCount,
                active: activeCount,
                inactive: inactiveCount,
                departments: departmentBreakdown.map((item) => ({
                    department: item._id,
                    count: item.count,
                })),
            },
            data: employees,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to fetch employees");
    }
};

// @desc    Get single employee profile by MongoDB ID
// @route   GET /api/employees/:id
export const getEmployeeById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid employee ID format" });
        }

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" });
        }

        res.status(200).json({ success: true, data: employee });
    } catch (error) {
        return handleControllerError(res, error, "Failed to fetch employee profile");
    }
};

// @desc    Add a new employee record
// @route   POST /api/employees
export const createEmployee = async (req, res) => {
    try {
        const validationErrors = validateEmployeePayload(req.body, false);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                message: validationErrors[0],
                errors: validationErrors,
            });
        }

        const employee = await Employee.create({
            employeeId: req.body.employeeId,
            name: req.body.name,
            email: req.body.email,
            phone: req.body.phone,
            department: req.body.department,
            designation: req.body.designation,
            joiningDate: req.body.joiningDate,
            salary: Number(req.body.salary),
            status: req.body.status || "Active",
            address: req.body.address || "",
            employmentType: req.body.employmentType || "Full-Time",
        });

        res.status(201).json({
            success: true,
            message: "Employee created successfully",
            data: employee,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to create employee");
    }
};

// @desc    Update an existing employee record
// @route   PUT /api/employees/:id
export const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid employee ID format" });
        }

        const validationErrors = validateEmployeePayload(req.body, true);
        if (validationErrors.length > 0) {
            return res.status(400).json({
                success: false,
                message: validationErrors[0],
                errors: validationErrors,
            });
        }

        const allowedFields = [
            "employeeId",
            "name",
            "email",
            "phone",
            "department",
            "designation",
            "joiningDate",
            "salary",
            "status",
            "address",
            "employmentType",
        ];

        const updates = {};
        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = field === "salary" ? Number(req.body[field]) : req.body[field];
            }
        }

        const employee = await Employee.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true,
        });

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" });
        }

        res.status(200).json({
            success: true,
            message: "Employee updated successfully",
            data: employee,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to update employee");
    }
};

// @desc    Toggle or update employee active/inactive status
// @route   PATCH /api/employees/:id/status
export const updateEmployeeStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid employee ID format" });
        }

        if (!["Active", "Inactive"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be either Active or Inactive",
            });
        }

        const employee = await Employee.findByIdAndUpdate(
            id,
            { status },
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" });
        }

        res.status(200).json({
            success: true,
            message: `Employee marked as ${status}`,
            data: employee,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to update employee status");
    }
};

// @desc    Delete an employee record
// @route   DELETE /api/employees/:id
export const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid employee ID format" });
        }

        const employee = await Employee.findByIdAndDelete(id);
        if (!employee) {
            return res.status(404).json({ success: false, message: "Employee not found" });
        }

        res.status(200).json({
            success: true,
            message: "Employee deleted successfully",
            data: { _id: employee._id, employeeId: employee.employeeId },
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to delete employee");
    }
};
