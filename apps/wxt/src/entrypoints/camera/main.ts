import { runCameraPage } from "@/lib/camera/camera-page";
import { startErrorReporting } from "@/lib/sentry/sentry";

/** Firefox has no offscreen documents: the same capture page runs in a background tab. */
startErrorReporting();
runCameraPage();
