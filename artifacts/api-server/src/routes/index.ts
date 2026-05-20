import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import coursesRouter from "./courses";
import enrollmentsRouter from "./enrollments";
import materialsRouter from "./materials";
import assignmentsRouter from "./assignments";
import submissionsRouter from "./submissions";
import resultsRouter from "./results";
import announcementsRouter from "./announcements";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(coursesRouter);
router.use(enrollmentsRouter);
router.use(materialsRouter);
router.use(assignmentsRouter);
router.use(submissionsRouter);
router.use(resultsRouter);
router.use(announcementsRouter);
router.use(statsRouter);

export default router;
