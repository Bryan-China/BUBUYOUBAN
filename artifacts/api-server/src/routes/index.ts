import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import activitiesRouter from "./activities";
import ratingsRouter from "./ratings";
import runsRouter from "./runs";
import usersRouter from "./users";
import notificationsRouter from "./notifications";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(activitiesRouter);
router.use(ratingsRouter);
router.use(runsRouter);
router.use(usersRouter);
router.use(notificationsRouter);

export default router;
