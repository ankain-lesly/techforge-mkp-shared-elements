import { LeeModalProps } from "@/@package/shared/components/modal/core/lee-modal-hook";
import { CustomModalWrapper } from "@/@package/shared/components/ui/custom-modal-ui";
import { StatusTracker, StatusTrackerProps } from "@/@package/shared/components/ui/status-timeline";
import React from "react";
import { ScrollView } from "react-native";
import Button from "../ui/button";

export interface StatusTimelineTrackingData<T extends string = string> extends Omit<StatusTrackerProps<T>, "previousStepsCount"> { }

export default function StatusTimelineTrackingModal<T extends string = string>({
  data,
  onClose
}: LeeModalProps<StatusTimelineTrackingData<T>>) {
  return (
    <CustomModalWrapper nudge>
      <ScrollView
        className="max-h-[70vh]"
        contentContainerStyle={{ paddingBottom: 60 }}
        showsVerticalScrollIndicator={false}
      >
        <StatusTracker
          {...data}
          showHeader
        />
      </ScrollView>

      <CustomModalWrapper.Footer>
        <Button
          text="Close Tracking"
          onPress={onClose}
          variant="theme"
        />
      </CustomModalWrapper.Footer>
    </CustomModalWrapper>
  );
}
