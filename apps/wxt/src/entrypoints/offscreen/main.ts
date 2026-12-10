import { runCameraPage } from "@/lib/camera/camera-page";
import { startErrorForwarding } from "@/lib/sentry/sentry";

startErrorForwarding();
runCameraPage();
