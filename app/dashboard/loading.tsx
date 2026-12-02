import { AppLoader } from "@/components/brand/AppLoader";

/** Shown under the top bar while a dashboard page is opening. */
export default function Loading() {
    return <AppLoader fullScreen={false} />;
}