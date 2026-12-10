import { runCameraPage } from "@/lib/camera/camera-page";
import { startErrorReporting } from "@/lib/sentry/sentry";

startErrorReporting();
runCameraPage();
