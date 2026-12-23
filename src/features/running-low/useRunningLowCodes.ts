import { useQuery } from "@tanstack/react-query";
import { fetchRunningLowCodes } from "./runningLowApi";

export function useRunningLowCodes() {
    return useQuery({ queryKey: ["running-low", "codes"], queryFn: fetchRunningLowCodes });
}
