import { mobileApiClient } from "@/lib/api-client";
import { DeactivatePushToken, RegisterPushToken } from "../types/notification";

//TODO implement try catch

export async function registerToken(payload: RegisterPushToken) {
  return await mobileApiClient.post("/notification/token", payload);
}

export async function deactivatePushToken(payload: DeactivatePushToken) {
  return await mobileApiClient.delete("/notification/token", { data: payload });
}
