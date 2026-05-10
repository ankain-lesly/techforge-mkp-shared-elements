import { LeeModalProps } from '@/@package/shared/components/modal/core/lee-modal-hook';
import { CustomModalWrapper } from '@/@package/shared/components/ui/custom-modal';
import { useThemeColor } from '@/@package/shared/hooks/useThemeColor';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  Platform,
  Text,
  TouchableOpacity,
  View
} from 'react-native';


interface Props {
  startDate?: string;
  endDate?: string;
}
export const DateRangePickerModal = ({ onComplete: onFilterApply, data }: LeeModalProps<Props>) => {
  const { colors } = useThemeColor();

  const initialStartDate = data?.startDate ? new Date(data.startDate) : new Date();
  const initialEndDate = data?.endDate ? new Date(data.endDate) : new Date();
  const [startDate, setStartDate] = useState(initialStartDate);
  const [endDate, setEndDate] = useState(initialEndDate);
  const [showPicker, setShowPicker] = useState(false);
  const [activeMode, setActiveMode] = useState('start'); // 'start' | 'end'

  const onChange = (event: any, selectedDate?: Date) => {
    // If user cancels on Android
    if (event.type === 'dismissed') {
      setShowPicker(false);
      return;
    }

    const currentDate = selectedDate || (activeMode === 'start' ? startDate : endDate);

    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (activeMode === 'start') {
        setStartDate(currentDate);
        if (currentDate > endDate) setEndDate(currentDate);

        // SEQUENTIAL FLOW: Immediately trigger the End Date picker for Android
        setTimeout(() => {
          setActiveMode('end');
          setShowPicker(true);
        }, 100);
      } else {
        setEndDate(currentDate);
      }
    } else {
      // iOS Implementation
      if (activeMode === 'start') {
        setStartDate(currentDate);
        if (currentDate > endDate) setEndDate(currentDate);
      } else {
        setEndDate(currentDate);
      }
    }
  };

  const formatDate = (date: Date) => {
    return {
      day: date.toLocaleDateString('en-US', { day: '2-digit' }),
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      year: date.getFullYear()
    };
  };

  const handleApplyFilter = () => {
    if (activeMode === 'start') setActiveMode('end');
    else {
      onFilterApply?.({ startDate: startDate.toISOString().split("T")[0], endDate: endDate.toISOString().split("T")[0] });
      setShowPicker(false);
    }
  }

  const start = formatDate(startDate);
  const end = formatDate(endDate);

  return (
    <CustomModalWrapper contentClassName='gap-y-2'>
      <Text className="text-foreground-muted text-xl font-normal mb-3 ml-1">
        Select delivery date range
      </Text>

      {/* Enhanced Preview Card */}
      <View className="flex-row bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <DateDisplayBlock
          label="START DATE"
          dateObj={start}
          isActive={activeMode === 'start' && showPicker}
          onPress={() => { setActiveMode('start'); setShowPicker(true); }}
          colors={colors}
        />

        <View className="items-center justify-center bg-background-primary px-2">
          <MaterialIcons name="arrow-forward" size={16} color={colors.primary} />
        </View>

        <DateDisplayBlock
          label="END DATE"
          dateObj={end}
          isActive={activeMode === 'end' && showPicker}
          onPress={() => { setActiveMode('end'); setShowPicker(true); }}
          colors={colors}
        />
      </View>

      {/* Picker Logic */}
      {Platform.OS === 'ios' ? (
        <View className="bg-card rounded-t-[32px] p-6 pb-10">
          <View className="flex-row justify-between items-center mb-6">
            <Text className="text-foreground text-lg font-bold">Select {activeMode === 'start' ? 'Start' : 'End'} Date</Text>
            <TouchableOpacity onPress={() => setShowPicker(false)} className="bg-background-primary p-2 rounded-full">
              <Feather name="x" size={20} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          <DateTimePicker
            value={activeMode === 'start' ? startDate : endDate}
            mode="date"
            display="spinner"
            onChange={onChange}
            minimumDate={activeMode === 'end' ? startDate : undefined}
            style={{ height: 220 }}
          />
        </View>
      ) : (
        showPicker && (
          <DateTimePicker
            value={activeMode === 'start' ? startDate : endDate}
            mode="date"
            display="calendar"
            onChange={onChange}
            minimumDate={activeMode === 'end' ? startDate : undefined}
          />
        )
      )}

      <TouchableOpacity
        onPress={handleApplyFilter}
        className="bg-primary h-14 rounded-xl items-center justify-center mt-6"
      >
        <Text className="text-white font-bold text-base">
          {activeMode === 'start' ? 'Next: Select End Date' : 'Apply Filter'}
        </Text>
      </TouchableOpacity>
    </CustomModalWrapper>
  );
};

/* --- Sub-component for the Card Halves --- */
const DateDisplayBlock = ({ label, dateObj, isActive, onPress }: any) => (
  <TouchableOpacity
    onPress={onPress}
    className={`flex-1 p-4 ${isActive ? 'bg-primary/5' : 'bg-card'}`}
  >
    <Text className={`text-[10px] font-bold mb-1 ${isActive ? 'text-primary' : 'text-foreground-muted'}`}>
      {label}
    </Text>
    <View className="flex-row items-end">
      <Text className="text-foreground text-2xl font-extrabold leading-none mr-1">
        {dateObj.day}
      </Text>
      <View className="pb-0.5">
        <Text className="text-foreground font-bold text-xs uppercase">{dateObj.month}</Text>
        <Text className="text-foreground-muted text-[10px]">{dateObj.year}</Text>
      </View>
    </View>
  </TouchableOpacity>
);