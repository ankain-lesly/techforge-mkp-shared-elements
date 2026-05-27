import { makeRequest } from "@/@package/shared/lib/api/utils/api-fetch";
import { LToast } from "@/@package/shared/lib/toast-config";
import { Feedback } from "@/@package/shared/types/schema";
import { useMutation } from "@tanstack/react-query";

export interface SubmitFeedbackPayload {
  category: string;
  target?: string;
  rating?: number;
  message: string;
}

export function useSubmitFeedback() {
  return useMutation({
    mutationFn: async (payload: SubmitFeedbackPayload) => {
      return await makeRequest<Feedback>("POST", "/feedbacks", payload);
    },
    onSuccess: () => {
      LToast.success("Feedback submitted successfully. Thank you!");
    },
  });
}
