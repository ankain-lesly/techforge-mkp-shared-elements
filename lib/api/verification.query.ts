import { useMutation } from "@tanstack/react-query";
import { VerificationType } from "../../types/schema";
import { makeRequest } from "./utils/api-fetch";

type VerifyTokenInput = {
  type: VerificationType;
  identifier: string;
  identifierType: "email" | "phone";
  token?: string;
};

export const useVerificationVerify = () => {
  return useMutation({
    mutationFn: async (payload: VerifyTokenInput) =>
      makeRequest("POST", "/verification/verify", payload),
  });
};

export const useVerificationResend = () => {
  return useMutation({
    mutationFn: async (payload: VerifyTokenInput) =>
      makeRequest("POST", "/verification/resend", payload),
  });
};
