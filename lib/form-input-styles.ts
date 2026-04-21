/**
 * Shared input styles for form components.
 * Modify these to update all form inputs consistently.
 */
export const formInputStyles = {
  /** Base container: border, radius, background */
  container: "border-2 rounded-2xl bg-background-primary",

  /** Border colors */
  borderError: "border-destructive",
  borderDefault: "border-border",

  /** Interaction states */
  focus: "focus:border-foreground/50",
  active: "active:border-foreground/50",
  disabled: "opacity-50",

  /** Layout helpers */
  padding: "py-3 px-4",
  flexRow: "flex-row items-center",
  overflow: "overflow-hidden",

  /** Typography */
  label: "text-md_ font-semibold text-foreground mb-2",
  errorText: "text-sm text-destructive mt-1 px-1 font-semibold",
} as const;

// -import { cn } from "./utils";
//     2 -
//     1  /**
//     4 - * Shared input styling for form components.
//     5 - * Update these styles to affect all form inputs consistently.
//     2 + * Shared input styles for form components.
//     3 + * Modify these to update all form inputs consistently.
//     4   */
//     7 -export const inputStyles = {
//     8 -  /**
//     9 -   * Base container styles applied to all input wrappers
//    10 -   */
//     5 +export const formInputStyles = {
//     6 +  /** Base container: border, radius, background */
//     7    container: "border-2 rounded-2xl bg-background-primary",
//     8
//    13 -  /**
//    14 -   * Border color when input has error
//    15 -   */
//    16 -  error: "border-destructive",
//     9 +  /** Border colors */
//    10 +  borderError: "border-destructive",
//    11 +  borderDefault: "border-border",
//    12
//    18 -  /**
//    19 -   * Border color in default state
//    20 -   */
//    21 -  default: "border-border",
//    22 -
//    23 -  /**
//    24 -   * Border/focus state when input is focused/active
//    25 -   */
//    13 +  /** Interaction states */
//    14    focus: "focus:border-foreground/50",
//    27 -
//    28 -  /**
//    29 -   * Border state for Pressable components (active state)
//    30 -   */
//    15    active: "active:border-foreground/50",
//    32 -
//    33 -  /**
//    34 -   * Disabled state opacity
//    35 -   */
//    16    disabled: "opacity-50",
//    17
//    38 -  /**
//    39 -   * Input height/padding for text-based inputs
//    40 -   */
//    41 -  inputPadding: "py-3 px-4",
//    42 -
//    43 -  /**
//    44 -   * Overflow handling for native picker containers
//    45 -   */
//    18 +  /** Layout helpers */
//    19 +  padding: "py-3 px-4",
//    20 +  flexRow: "flex-row items-center",
//    21    overflow: "overflow-hidden",
//    22
//    48 -  /**
//    49 -   * Flex layout for row-based inputs (with icons)
//    50 -   */
//    51 -  flexRow: "flex-row items-center",
//    23 +  /** Typography */
//    24 +  label: "text-md_ font-semibold text-foreground mb-2",
//    25 +  errorText: "text-sm text-destructive mt-1 px-1 font-semibold",
//    26  } as const;
//    53 -
//    54 -/**
//    55 - * Helper to build input container classNames
//    56 - */
//    57 -export function buildInputContainer(
//    58 -  options: {
//    59 -    errorText?: string;
//    60 -    disabled?: boolean;
//    61 -    focused?: boolean;
//    62 -    hasLeftIcon?: boolean;
//    63 -    mode?: "text" | "native-picker" | "action-sheet";
//    64 -    className?: string;
//    65 -  } = {}
//    66 -): string {
//    67 -  const { errorText, disabled, focused, hasLeftIcon, mode = "text", className
//       - } = options;
//    68 -
//    69 -  const isText = mode === "text";
//    70 -  const isNativePicker = mode === "native-picker";
//    71 -  const isActionSheet = mode === "action-sheet";
//    72 -
//    73 -  return cn(
//    74 -    // Base styles
//    75 -    inputStyles.container,
//    76 -
//    77 -    // Layout
//    78 -    (isText || isActionSheet) && inputStyles.inputPadding,
//    79 -    (isNativePicker || hasLeftIcon) && inputStyles.flexRow,
//    80 -    isNativePicker && inputStyles.overflow,
//    81 -
//    82 -    // Border states
//    83 -    errorText ? inputStyles.error : inputStyles.default,
//    84 -
//    85 -    // Focus/active states
//    82 -    // Border states
//    83 -    errorText ? inputStyles.error : inputStyles.default,
//    84 -
//    85 -    // Focus/active states
//    86 -    (isText || focused) && inputStyles.focus,
//    87 -    isActionSheet && inputStyles.active,
//    88 -
//    89 -    // Disabled state
//    90 -    disabled && inputStyles.disabled,
//    91 -
//    92 -    // Custom overrides
//    93 -    className
//    94 -  );
//    95 -}
//    96 -
//    97 -/**
//    98 - * Label text styles shared across form components
//    99 - */
//   100 -export const labelStyles = "text-md_ font-semibold text-foreground mb-2";
//   101 -
//   102 -/**
//   103 - * Helper text/note styles
//   104 - */
//   105 -export function buildNoteStyles(errorText?: string): string {
//   106 -  return cn(
//   107 -    "text-sm mt-1 px-1 font-semibold",
//   108 -    errorText ? "text-destructive" : "text-foreground-muted"
//   109 -  );
//   110 -}
//   111 -
//   112 -/**
//   113 - * Error text styles
//   114 - */
//   115 -export const errorStyles = "text-sm text-destructive mt-1 px-1 font-semibold"
//       -;
//   116 -
//   117 -/**
//   118 - * Left icon container positioning
//   119 - */
//   120 -export const leftIconContainerStyles = "absolute left-4 top-1/2 -translate-y-
//       -1/2";
//   121 -
//   122 -/**
//   123 - * Display text styles for placeholder vs selected value
//   124 - */
//   125 -export const displayTextStyles = {
//   126 -  value: "text-foreground",
//   127 -  placeholder: "text-foreground-muted",
//   128 -} as const;
//   129 -
//   130 -/**
//   131 - * Chevron icon styles
//   132 - */
//   133 -export const chevronIconStyles = {
//   134 -  container: "ml-2",
//   135 -} as const;