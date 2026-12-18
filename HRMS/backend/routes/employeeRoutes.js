import express from "express";
import {
    createEmployee,
    deleteEmployee,
    getEmployeeById,
    getEmployees,
    updateEmployee,
    updateEmployeeStatus,
} from "../controllers/employeeController.js";

const router = express.Router();

router.route("/").get(getEmployees).post(createEmployee);
router.route("/:id").get(getEmployeeById).put(updateEmployee).delete(deleteEmployee);
router.patch("/:id/status", updateEmployeeStatus);

export default router;
