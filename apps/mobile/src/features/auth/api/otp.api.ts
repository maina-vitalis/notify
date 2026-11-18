import { mobileApiClient } from "@/lib/api-client";
import type { OtpSchema } from "../schemas";
import { isAxiosError } from "axios";

//generate otp
export async function resendOTP(email: string) {
  try {
    const res = await mobileApiClient.post<{
      success: boolean;
      message: string;
    }>("/auth/send-otp", {
      email,
    });

    console.log(res);
    return res.data;
  } catch (error: any) {
    if (isAxiosError(error) && error.response?.data) {
      throw new Error(error.response.data.message);
    }
    const message =
      error.message || error.response?.data?.message || "Failed to send OTP";

    throw new Error(message);
  }
}

//verify otp
export async function verifyOtp({ code, email }: OtpSchema) {
  try {
    const res = await mobileApiClient.post<{
      success: boolean;
      message: string;
    }>("/auth/verify-otp", {
      email,
      code,
    });

    return res.data;
  } catch (error: any) {
    if (isAxiosError(error) && error.response?.data) {
      throw new Error(error.response.data.message);
    }

    const message =
      error.message || error.response?.data?.message || "Something went wrong";

    throw new Error(message);
  }
}
