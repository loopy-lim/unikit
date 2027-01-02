# UniKit UI 컴포넌트 API

기준은 공유 템플릿(`--shared`)의 `@unikit-bridge/ui@0.7.2`입니다. 기본 Vite·모바일 템플릿은 `0.6.0`을 사용하며 전체 고정 버전은 [패키지 버전과 소스 조사](upstreams.md)에 정리합니다. 각 항목에 가져올 수 있는 값과 공개 타입, 이해에 필요한 내부 타입을 모았습니다. 속성명 뒤에 `?`가 있으면 생략할 수 있습니다. `Omit`은 나열한 속성을 제외하고, `&`는 양쪽 속성을 합칩니다. 선언은 참조용이며 내부 타입과 외부 라이브러리까지 포함한 독립 실행 파일은 아닙니다.

웹과 Expo의 공통 입력 이벤트는 `onChangeText`, 버튼 동작은 `onPress`입니다. `ViewProps`, `TextProps`, `PressableProps`, `TextInputProps`는 마지막 공통 속성 항목을 참고하세요. 실제 적용 예시는 [서비스 실습](service.md)에서 확인할 수 있습니다.

## Button

변형·크기·비활성 상태를 갖춘 버튼. [사용 예시 보기](https://ui.ll3.kr/components/button)

```ts
import { Button, buttonVariants, buttonTextVariants } from "@unikit-bridge/ui";
```

`buttonVariants` 선택지

- `variant`: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link` (기본값: `"default"`)
- `size`: `default`, `xs`, `sm`, `lg`, `icon`, `icon-xs`, `icon-sm`, `icon-lg` (기본값: `"default"`)

아이콘만 표시할 때는 `accessibilityLabel`을 지정하세요.

```ts
type ButtonProps = PressableProps & VariantProps<typeof buttonVariants> & {
    children?: ReactNode;
};
```

## Badge

상태·카테고리를 표시하는 배지. [사용 예시 보기](https://ui.ll3.kr/components/badge)

```ts
import { Badge, badgeVariants, badgeTextVariants } from "@unikit-bridge/ui";
```

`badgeVariants` 선택지

- `variant`: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link` (기본값: `"default"`)

```ts
type BadgeProps = ViewProps & VariantProps<typeof badgeVariants> & {
    onPress?: () => void;
};
```

## Card

제목·설명·내용·푸터를 담는 카드. [사용 예시 보기](https://ui.ll3.kr/components/card)

```ts
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardAction, cardVariants, cardHeaderVariants, cardActionVariants, cardTitleVariants, cardDescriptionVariants, cardContentVariants, cardFooterVariants } from "@unikit-bridge/ui";
```

```ts
type CardProps = ViewProps;

type CardHeaderProps = ViewProps;

type CardActionProps = ViewProps;

type CardTitleProps = TextProps;

type CardDescriptionProps = TextProps;

type CardContentProps = ViewProps;

type CardFooterProps = ViewProps;
```

## Avatar

프로필 이미지와 폴백 이니셜. [사용 예시 보기](https://ui.ll3.kr/components/avatar)

```ts
import { Avatar, AvatarImage, AvatarFallback, AvatarBadge, AvatarGroup, AvatarGroupCount } from "@unikit-bridge/ui";
```

```ts
type AvatarSize = "default" | "sm" | "lg";

type AvatarProps = ViewProps & VariantProps<typeof avatarVariants> & {
    children?: ReactNode;
};

type AvatarImageProps = Omit<ImageProps, "onError">;

type AvatarFallbackProps = ViewProps & {
    children?: ReactNode;
};

type AvatarBadgeProps = ViewProps;

type AvatarGroupProps = ViewProps;

type AvatarGroupCountProps = ViewProps & {
    children?: ReactNode;
};
```

## Kbd

키보드 단축키 표시. [사용 예시 보기](https://ui.ll3.kr/components/kbd)

```ts
import { Kbd, KbdGroup, kbdVariants, kbdTextVariants, kbdGroupVariants } from "@unikit-bridge/ui";
```

```ts
type KbdProps = ViewProps;

type KbdGroupProps = ViewProps;
```

## Separator

가로·세로 구분선. [사용 예시 보기](https://ui.ll3.kr/components/separator)

```ts
import { Separator, separatorVariants } from "@unikit-bridge/ui";
```

`separatorVariants` 선택지

- `orientation`: `horizontal`, `vertical` (기본값: `"horizontal"`)

```ts
type SeparatorProps = ViewProps & VariantProps<typeof separatorVariants> & {
    decorative?: boolean;
};
```

## Skeleton

로딩 자리 표시. [사용 예시 보기](https://ui.ll3.kr/components/skeleton)

```ts
import { Skeleton, skeletonVariants } from "@unikit-bridge/ui";
```

```ts
type SkeletonProps = ViewProps;
```

## Spinner

진행 중 표시용 스피너. [사용 예시 보기](https://ui.ll3.kr/components/spinner)

```ts
import { Spinner, spinnerVariants } from "@unikit-bridge/ui";
```

```ts
type SpinnerProps = ViewProps;
```

## Input

한 줄 텍스트 입력. [사용 예시 보기](https://ui.ll3.kr/components/input)

```ts
import { Input, inputVariants } from "@unikit-bridge/ui";
```

```ts
type InputProps = TextInputProps & {
    type?: string;
};
```

## Label

입력과 연결되는 라벨. [사용 예시 보기](https://ui.ll3.kr/components/label)

```ts
import { Label, labelVariants } from "@unikit-bridge/ui";
```

```ts
type LabelProps = TextProps;
```

## Textarea

여러 줄 텍스트 입력. [사용 예시 보기](https://ui.ll3.kr/components/textarea)

```ts
import { Textarea, textareaVariants } from "@unikit-bridge/ui";
```

```ts
type TextareaProps = TextInputProps & {
    invalid?: boolean;
};
```

## Checkbox

체크·중간 상태 지원. [사용 예시 보기](https://ui.ll3.kr/components/checkbox)

```ts
import { Checkbox } from "@unikit-bridge/ui";
```

```ts
type CheckboxProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    indeterminate?: boolean;
};
```

## Radio Group

단일 선택 라디오 그룹. [사용 예시 보기](https://ui.ll3.kr/components/radio-group)

```ts
import { RadioGroup, RadioGroupItem } from "@unikit-bridge/ui";
```

```ts
type RadioGroupProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
};

type RadioGroupItemProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    value: string;
};
```

## Switch

켜고 끄는 스위치. [사용 예시 보기](https://ui.ll3.kr/components/switch)

```ts
import { Switch, switchTrackVariants, switchThumbVariants } from "@unikit-bridge/ui";
```

`switchTrackVariants` 선택지

- `size`: `default`, `sm` (기본값: `"default"`)

```ts
type SwitchProps = Omit<PressableProps, "onPress" | "aria-checked"> & VariantProps<typeof switchTrackVariants> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
};
```

## Toggle

눌림 상태를 유지하는 토글. [사용 예시 보기](https://ui.ll3.kr/components/toggle)

```ts
import { Toggle, toggleVariants, toggleTextVariants } from "@unikit-bridge/ui";
```

`toggleVariants` 선택지

- `variant`: `default`, `outline` (기본값: `"default"`)
- `size`: `default`, `sm`, `lg` (기본값: `"default"`)

```ts
type ToggleProps = Omit<PressableProps, "onPress" | "aria-pressed"> & VariantProps<typeof toggleVariants> & {
    pressed?: boolean;
    defaultPressed?: boolean;
    onPressedChange?: (pressed: boolean) => void;
    children?: ReactNode;
};
```

## Toggle Group

토글 묶음(단일·다중). [사용 예시 보기](https://ui.ll3.kr/components/toggle-group)

```ts
import { ToggleGroup, ToggleGroupItem } from "@unikit-bridge/ui";
```

```ts
type ToggleGroupBaseProps = ViewProps & VariantProps<typeof toggleVariants> & {
    type?: "single" | "multiple";
    defaultValue?: string | string[];
    disabled?: boolean;
};

type ToggleGroupProps = ToggleGroupBaseProps & ({
    type?: "single";
    value?: string;
    onValueChange?: (value: string) => void;
} | {
    type: "multiple";
    value?: string[];
    onValueChange?: (value: string[]) => void;
});

type ToggleGroupItemProps = Omit<ToggleProps, "pressed" | "defaultPressed" | "onPressedChange"> & {
    value: string;
};
```

## Slider

범위 값 슬라이더. [사용 예시 보기](https://ui.ll3.kr/components/slider)

```ts
import { Slider } from "@unikit-bridge/ui";
```

```ts
type SliderProps = Omit<ViewProps, "children" | "onKeyDown"> & {
    value?: number[];
    defaultValue?: number[];
    onValueChange?: (value: number[]) => void;
    onValueCommit?: (value: number[]) => void;
    min?: number;
    max?: number;
    step?: number;
    orientation?: "horizontal" | "vertical";
    disabled?: boolean;
    children?: ReactNode;
    onKeyDown?: (event: BridgeKeyEvent) => void;
};
```

## Input OTP

인증 코드 입력 칸. [사용 예시 보기](https://ui.ll3.kr/components/input-otp)

```ts
import { InputOTP, InputOTPGroup, InputOTPSlot, InputOTPSeparator } from "@unikit-bridge/ui";
```

```ts
type InputOTPProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
    maxLength: number;
    onComplete?: (value: string) => void;
    disabled?: boolean;
    autoFocus?: boolean;
    inputMode?: TextInputProps["inputMode"];
    autoComplete?: string;
    accessibilityLabelledBy?: string;
    invalid?: boolean;
    containerClassName?: string;
};

type InputOTPGroupProps = ViewProps;

type InputOTPSlotProps = ViewProps & {
    index: number;
};

type InputOTPSeparatorProps = ViewProps;
```

## Input Group

입력과 부가 요소 묶음. [사용 예시 보기](https://ui.ll3.kr/components/input-group)

```ts
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupInput, InputGroupTextarea } from "@unikit-bridge/ui";
```

```ts
type InputGroupProps = ViewProps;

type InputGroupAddonProps = ViewProps & VariantProps<typeof inputGroupAddonVariants>;

type InputGroupButtonProps = Omit<ButtonProps, "size"> & VariantProps<typeof inputGroupButtonVariants>;

type InputGroupTextProps = ViewProps;

type InputGroupInputProps = InputProps;

type InputGroupTextareaProps = TextareaProps;
```

## Field

라벨·설명·오류를 묶은 필드. [사용 예시 보기](https://ui.ll3.kr/components/field)

```ts
import { Field, FieldLabel, FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSeparator, FieldSet, FieldContent, FieldTitle } from "@unikit-bridge/ui";
```

```ts
type FieldSetProps = ViewProps;

type FieldLegendProps = TextProps & VariantProps<typeof fieldLegendVariants>;

type FieldGroupProps = ViewProps;

type FieldProps = ViewProps & VariantProps<typeof fieldVariants> & {
    invalid?: boolean;
    disabled?: boolean;
};

type FieldContentProps = ViewProps;

type FieldLabelProps = LabelProps;

type FieldTitleProps = TextProps;

type FieldDescriptionProps = TextProps;

type FieldSeparatorProps = ViewProps & {
    children?: ReactNode;
};

type FieldErrorProps = ViewProps & {
    errors?: Array<{
        message?: string;
    } | undefined>;
};
```

## Form

react-hook-form 연동 폼. [사용 예시 보기](https://ui.ll3.kr/components/form)

```ts
import { useFormField, Form, FormItem, FormLabel, FormControl, FormDescription, FormMessage, FormField } from "@unikit-bridge/ui";
```

```ts
type FormItemProps = ViewProps;

type FormLabelProps = LabelProps;

type FormControlProps = {
    children?: ReactNode;
    className?: string;
};

type FormDescriptionProps = TextProps;

type FormMessageProps = TextProps;
```

## Calendar

날짜 선택 달력. [사용 예시 보기](https://ui.ll3.kr/components/calendar)

```ts
import { Calendar, CalendarDayButton, matchesCalendarDate } from "@unikit-bridge/ui";
```

```ts
type CalendarDayButtonProps = Omit<PressableProps, "asChild"> & {
    day: {
        date: Date;
        outside?: boolean;
    };
    modifiers?: {
        selected?: boolean;
        range_start?: boolean;
        range_end?: boolean;
        range_middle?: boolean;
        focused?: boolean;
        today?: boolean;
        outside?: boolean;
        disabled?: boolean;
    };
    reducedMotion?: boolean;
};

type CalendarDateMatcher = Date | Date[] | {
    before: Date;
} | {
    after: Date;
} | {
    from: Date;
    to?: Date;
} | ((date: Date) => boolean);

type CalendarBaseProps = Omit<ViewProps, "children"> & {
    month?: Date;
    defaultMonth?: Date;
    onMonthChange?: (month: Date) => void;
    showOutsideDays?: boolean;
    disabled?: CalendarDateMatcher | CalendarDateMatcher[];
};

type DateRange = {
    from?: Date;
    to?: Date;
};

type CalendarProps = CalendarBaseProps & ({
    mode?: "single";
    selected?: Date;
    onSelect?: (date: Date) => void;
} | {
    mode: "multiple";
    selected?: Date[];
    onSelect?: (dates: Date[]) => void;
} | {
    mode: "range";
    selected?: DateRange;
    onSelect?: (range: DateRange | undefined) => void;
});
```

## Native Select

네이티브 select 래퍼. [사용 예시 보기](https://ui.ll3.kr/components/native-select)

```ts
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@unikit-bridge/ui";
```

```ts
type NativeSelectProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    disabled?: boolean;
    size?: "sm" | "default";
    invalid?: boolean;
};

type NativeSelectOptionProps = {
    value: string;
    disabled?: boolean;
    children?: ReactNode;
};

type NativeSelectOptGroupProps = {
    label?: string;
    disabled?: boolean;
    children?: ReactNode;
};
```

## Select

커스텀 셀렉트 메뉴. [사용 예시 보기](https://ui.ll3.kr/components/select)

```ts
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue } from "@unikit-bridge/ui";
```

```ts
type SelectProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
    name?: string;
    required?: boolean;
};

type SelectTriggerProps = PressableProps & {
    size?: "sm" | "default";
};

type SelectValueProps = TextProps & {
    placeholder?: ReactNode;
};

type SelectContentProps = ViewProps & {
    position?: "item-aligned" | "popper";
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};

type SelectGroupProps = ViewProps;

type SelectLabelProps = ViewProps;

type SelectItemProps = Omit<PressableProps, "onPress" | "aria-selected"> & {
    value: string;
    onSelect?: () => void;
};

type SelectSeparatorProps = ViewProps;

type SelectScrollButtonProps = ViewProps;
```

## Combobox

검색 가능한 선택 상자. [사용 예시 보기](https://ui.ll3.kr/components/combobox)

```ts
import { Combobox, ComboboxInput, ComboboxContent, ComboboxList, ComboboxItem, ComboboxGroup, ComboboxLabel, ComboboxCollection, ComboboxEmpty, ComboboxSeparator, ComboboxChips, ComboboxChip, ComboboxChipsInput, ComboboxTrigger, ComboboxValue, useComboboxAnchor } from "@unikit-bridge/ui";
```

```ts
type ComboboxProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    values?: string[];
    defaultValues?: string[];
    onValuesChange?: (values: string[]) => void;
    multiple?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type ComboboxTriggerProps = PressableProps;

type ComboboxValueProps = Omit<ViewProps, "children"> & {
    placeholder?: ReactNode;
    children?: ReactNode | ((label: string | null) => ReactNode);
};

type ComboboxClearProps = Omit<PressableProps, "onPress">;

type ComboboxInputProps = Omit<TextInputProps, "value" | "defaultValue" | "onChangeText"> & {
    showTrigger?: boolean;
    showClear?: boolean;
    className?: string;
    children?: ReactNode;
};

type ComboboxContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};

type ComboboxListProps = CommandListProps;

type ComboboxEmptyProps = ViewProps;

type ComboboxGroupProps = CommandGroupProps;

type ComboboxLabelProps = TextProps;

type ComboboxCollectionProps = ViewProps;

type ComboboxItemProps = PressableProps & {
    value?: string;
    keywords?: string[];
    onSelect?: (value: string) => void;
    children?: ReactNode;
};

type ComboboxSeparatorProps = ViewProps;

type ComboboxChipsProps = ViewProps;

type ComboboxChipProps = ViewProps & {
    value: string;
    showRemove?: boolean;
};

type ComboboxChipsInputProps = Omit<TextInputProps, "value" | "defaultValue" | "onChangeText">;
```

## Editor Toolbar

tiptap 위지윅 에디터 툴바. [사용 예시 보기](https://ui.ll3.kr/components/editor-toolbar)

```ts
import { EditorToolbar, EDITOR_FORMATS, activeFormats } from "@unikit-bridge/ui";
```

```ts
type EditorFormat = (typeof EDITOR_FORMATS)[number];

type EditorCommand = "undo" | "redo";

type EditorToolbarProps = ViewProps & {
    formats?: string[];
    onFormat?: (format: EditorFormat) => void;
    onCommand?: (command: EditorCommand) => void;
    canUndo?: boolean;
    canRedo?: boolean;
    disabled?: boolean;
};

type EditorFormatState = {
    isActive: (name: string, attributes?: Record<string, unknown>) => boolean;
};

type RnToWebViewMessage = {
    type: "init";
    markdown: string;
    dark: boolean;
    preset?: string;
    placeholder?: string;
    autoHeight?: boolean;
} | {
    type: "set";
    markdown: string;
} | {
    type: "theme";
    dark: boolean;
    preset?: string;
} | {
    type: "placeholder";
    placeholder: string;
} | {
    type: "autoHeight";
    autoHeight: boolean;
} | {
    type: "format";
    format: EditorFormat;
} | {
    type: "command";
    command: EditorCommand;
};

type WebViewToRnMessage = {
    type: "ready";
} | {
    type: "change";
    markdown: string;
    chars: number;
} | {
    type: "state";
    formats: string[];
    canUndo?: boolean;
    canRedo?: boolean;
    chars?: number;
} | {
    type: "height";
    height: number;
};
```

## Editor

마크다운 위지윅 에디터 엔진(npm 전용). [사용 예시 보기](https://ui.ll3.kr/components/editor)

```ts
import { MarkdownEditor } from "@unikit-bridge/ui/editor";
```

```ts
type MarkdownEditorState = {
    ready: boolean;
    formats: EditorFormat[];
    canUndo: boolean;
    canRedo: boolean;
    chars: number;
};

type MarkdownEditorHandle = {
    setMarkdown: (markdown: string) => void;
    runFormat: (format: EditorFormat) => void;
    runCommand: (command: EditorCommand) => void;
    synchronize?: () => Promise<boolean>;
};

type MarkdownEditorProps = {
    initialMarkdown?: string;
    onChange?: (markdown: string) => void;
    onStateChange?: (state: MarkdownEditorState) => void;
    placeholder?: string;
    toolbar?: boolean;
    autoHeight?: boolean;
    minHeight?: number;
    className?: string;
};
```

## Alert

상황 알림 박스. [사용 예시 보기](https://ui.ll3.kr/components/alert)

```ts
import { Alert, AlertTitle, AlertDescription, alertVariants, alertGlyphVariants, alertTitleVariants, alertDescriptionVariants } from "@unikit-bridge/ui";
```

`alertVariants` 선택지

- `variant`: `default`, `destructive` (기본값: `"default"`)

```ts
type AlertProps = ViewProps & VariantProps<typeof alertVariants>;

type AlertTitleProps = TextProps;

type AlertDescriptionProps = TextProps;
```

## Progress

진행률 표시 바. [사용 예시 보기](https://ui.ll3.kr/components/progress)

```ts
import { Progress } from "@unikit-bridge/ui";
```

```ts
type ProgressProps = ViewProps & {
    value?: number;
    max?: number;
};
```

## Empty

빈 상태 안내. [사용 예시 보기](https://ui.ll3.kr/components/empty)

```ts
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia } from "@unikit-bridge/ui";
```

```ts
type EmptyProps = ViewProps;

type EmptyHeaderProps = ViewProps;

type EmptyTitleProps = TextProps & {
    children?: ReactNode;
};

type EmptyDescriptionProps = TextProps & {
    children?: ReactNode;
};

type EmptyContentProps = ViewProps;

type EmptyMediaProps = ViewProps & VariantProps<typeof emptyMediaVariants> & {
    children?: ReactNode;
};
```

## Sonner

토스트 알림. [사용 예시 보기](https://ui.ll3.kr/components/sonner)

```ts
import { toast, Toaster } from "@unikit-bridge/ui";
```

```ts
type ToastVariant = "default" | "success" | "error" | "warning" | "info" | "loading";

type ToastOptions = {
    description?: string;
    duration?: number;
};

type ToasterProps = ViewProps & {
    insets?: Partial<Record<"top" | "right" | "bottom" | "left", number>>;
    position?: "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
    richColors?: boolean;
    closeButton?: boolean;
    duration?: number;
};
```

## Tooltip

짧은 힌트 팝업. [사용 예시 보기](https://ui.ll3.kr/components/tooltip)

```ts
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, tooltipContentVariants, tooltipContentTextVariants } from "@unikit-bridge/ui";
```

```ts
type TooltipProviderProps = {
    children?: ReactNode;
    delayDuration?: number;
    skipDelayDuration?: number;
    displayDuration?: number;
};

type TooltipProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    delayDuration?: number;
};

type TooltipTriggerProps = PressableProps & {
    asChild?: boolean;
};

type TooltipContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};
```

## Dialog

모달 대화 상자. [사용 예시 보기](https://ui.ll3.kr/components/dialog)

```ts
import { Dialog, DialogPortal, DialogOverlay, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@unikit-bridge/ui";
```

```ts
type DialogPortalProps = ModalPartsPortalProps;

type DialogOverlayProps = ModalPartsBackdropProps;

type DialogProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type DialogTriggerProps = PressableProps & {
    children?: ReactNode;
};

type DialogCloseProps = PressableProps & {
    children?: ReactNode;
};

type DialogContentProps = ViewProps & {
    showCloseButton?: boolean;
};

type DialogHeaderProps = ViewProps;

type DialogFooterProps = ViewProps & {
    showCloseButton?: boolean;
};

type DialogTitleProps = TextProps;

type DialogDescriptionProps = TextProps;
```

## Alert Dialog

확인·취소 경고 대화. [사용 예시 보기](https://ui.ll3.kr/components/alert-dialog)

```ts
import { AlertDialog, AlertDialogPortal, AlertDialogOverlay, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogMedia, AlertDialogTitle, AlertDialogTrigger, alertDialogContentVariants, alertDialogHeaderVariants, alertDialogFooterVariants } from "@unikit-bridge/ui";
```

```ts
type AlertDialogPortalProps = ModalPartsPortalProps;

type AlertDialogOverlayProps = ModalPartsBackdropProps;

type AlertDialogProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type AlertDialogTriggerProps = PressableProps & {
    children?: ReactNode;
};

type AlertDialogContentProps = ViewProps & {
    size?: "default" | "sm";
};

type AlertDialogHeaderProps = ViewProps;

type AlertDialogFooterProps = ViewProps;

type AlertDialogTitleProps = TextProps;

type AlertDialogDescriptionProps = TextProps;

type AlertDialogMediaProps = ViewProps;

type AlertDialogActionProps = ButtonProps;

type AlertDialogCancelProps = ButtonProps;
```

## Sheet

가장자리에서 열리는 패널. [사용 예시 보기](https://ui.ll3.kr/components/sheet)

```ts
import { Sheet, SheetTrigger, SheetClose, SheetContent, SheetHeader, SheetFooter, SheetTitle, SheetDescription, sheetContentVariants } from "@unikit-bridge/ui";
```

```ts
type SheetProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type SheetTriggerProps = PressableProps & {
    children?: ReactNode;
};

type SheetCloseProps = PressableProps & {
    children?: ReactNode;
};

type SheetContentProps = ViewProps & {
    side?: "top" | "right" | "bottom" | "left";
    showCloseButton?: boolean;
};

type SheetHeaderProps = ViewProps;

type SheetFooterProps = ViewProps;

type SheetTitleProps = TextProps;

type SheetDescriptionProps = TextProps;
```

## Drawer

하단·측면 드로어. [사용 예시 보기](https://ui.ll3.kr/components/drawer)

```ts
import { Drawer, DrawerPortal, DrawerOverlay, DrawerTrigger, DrawerClose, DrawerContent, DrawerHeader, DrawerFooter, DrawerTitle, DrawerDescription, drawerContentVariants } from "@unikit-bridge/ui";
```

```ts
type DrawerPortalProps = ModalPartsPortalProps;

type DrawerOverlayProps = ModalPartsBackdropProps;

type DrawerProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type DrawerTriggerProps = PressableProps & {
    children?: ReactNode;
};

type DrawerCloseProps = PressableProps & {
    children?: ReactNode;
};

type DrawerDirection = "top" | "right" | "bottom" | "left";

type DrawerContentProps = ViewProps & {
    direction?: DrawerDirection;
};

type DrawerHeaderProps = ViewProps;

type DrawerFooterProps = ViewProps;

type DrawerTitleProps = TextProps;

type DrawerDescriptionProps = TextProps;
```

## Popover

앵커 기준 팝오버. [사용 예시 보기](https://ui.ll3.kr/components/popover)

```ts
import { Popover, PopoverTrigger, PopoverContent, PopoverAnchor, PopoverHeader, PopoverTitle, PopoverDescription, popoverContentVariants, popoverHeaderVariants, popoverTitleVariants, popoverDescriptionVariants } from "@unikit-bridge/ui";
```

```ts
type PopoverProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type PopoverTriggerProps = PressableProps & {
    asChild?: boolean;
};

type PopoverContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};

type PopoverAnchorProps = ViewProps;

type PopoverHeaderProps = ViewProps;

type PopoverTitleProps = ViewProps;

type PopoverDescriptionProps = ViewProps;
```

## Hover Card

호버 미리보기(웹). [사용 예시 보기](https://ui.ll3.kr/components/hover-card)

```ts
import { HoverCard, HoverCardTrigger, HoverCardContent, hoverCardContentVariants } from "@unikit-bridge/ui";
```

```ts
type HoverCardProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    openDelay?: number;
    closeDelay?: number;
};

type HoverCardTriggerProps = PressableProps & {
    asChild?: boolean;
};

type HoverCardContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};
```

## Dropdown Menu

드롭다운 메뉴. [사용 예시 보기](https://ui.ll3.kr/components/dropdown-menu)

```ts
import { DropdownMenu, DropdownMenuPortal, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuItem, DropdownMenuCheckboxItem, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "@unikit-bridge/ui";
```

```ts
type DropdownMenuProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type DropdownMenuPortalProps = {
    children?: ReactNode;
};

type DropdownMenuTriggerProps = PressableProps;

type DropdownMenuContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};

type DropdownMenuGroupProps = ViewProps;

type DropdownMenuItemProps = Omit<PressableProps, "onPress"> & {
    inset?: boolean;
    variant?: "default" | "destructive";
    onSelect?: () => void;
    children?: ReactNode;
};

type DropdownMenuCheckboxItemProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    onSelect?: () => void;
    children?: ReactNode;
};

type DropdownMenuRadioGroupProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
};

type DropdownMenuRadioItemProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    value: string;
    onSelect?: () => void;
    children?: ReactNode;
};

type DropdownMenuLabelProps = ViewProps & {
    inset?: boolean;
};

type DropdownMenuSeparatorProps = ViewProps;

type DropdownMenuShortcutProps = TextProps;

type DropdownMenuSubProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: ReactNode;
};

type DropdownMenuSubTriggerProps = Omit<PressableProps, "onPress"> & {
    inset?: boolean;
    children?: ReactNode;
};

type DropdownMenuSubContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};
```

## Context Menu

우클릭·길게 누르기 메뉴. [사용 예시 보기](https://ui.ll3.kr/components/context-menu)

```ts
import { ContextMenu, ContextMenuTrigger, ContextMenuContent, ContextMenuItem, ContextMenuCheckboxItem, ContextMenuRadioItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuGroup, ContextMenuPortal, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger, ContextMenuRadioGroup } from "@unikit-bridge/ui";
```

```ts
type ContextMenuProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type ContextMenuPortalProps = {
    children?: ReactNode;
};

type ContextMenuTriggerProps = PressableProps;

type ContextMenuContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};

type ContextMenuGroupProps = ViewProps;

type ContextMenuItemProps = Omit<PressableProps, "onPress"> & {
    inset?: boolean;
    variant?: "default" | "destructive";
    onSelect?: () => void;
    children?: ReactNode;
};

type ContextMenuCheckboxItemProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    checked?: boolean;
    defaultChecked?: boolean;
    onCheckedChange?: (checked: boolean) => void;
    onSelect?: () => void;
    children?: ReactNode;
};

type ContextMenuRadioGroupProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
};

type ContextMenuRadioItemProps = Omit<PressableProps, "onPress" | "aria-checked"> & {
    value: string;
    onSelect?: () => void;
    children?: ReactNode;
};

type ContextMenuLabelProps = ViewProps & {
    inset?: boolean;
};

type ContextMenuSeparatorProps = ViewProps;

type ContextMenuShortcutProps = TextProps;

type ContextMenuSubProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children?: ReactNode;
};

type ContextMenuSubTriggerProps = Omit<PressableProps, "onPress"> & {
    inset?: boolean;
    children?: ReactNode;
};

type ContextMenuSubContentProps = ViewProps & {
    side?: OverlayPlacement;
    align?: OverlayAlign;
    sideOffset?: number;
};
```

## Breadcrumb

경로 탐색. [사용 예시 보기](https://ui.ll3.kr/components/breadcrumb)

```ts
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis, breadcrumbListVariants, breadcrumbItemVariants, breadcrumbLinkVariants, breadcrumbLinkTextVariants, breadcrumbPageVariants, breadcrumbSeparatorVariants, breadcrumbSeparatorTextVariants, breadcrumbEllipsisVariants, breadcrumbEllipsisTextVariants } from "@unikit-bridge/ui";
```

```ts
type BreadcrumbProps = ViewProps;

type BreadcrumbListProps = ViewProps;

type BreadcrumbItemProps = ViewProps;

type BreadcrumbLinkProps = PressableProps;

type BreadcrumbPageProps = TextProps;

type BreadcrumbSeparatorProps = ViewProps;

type BreadcrumbEllipsisProps = ViewProps;
```

## Pagination

페이지 매김. [사용 예시 보기](https://ui.ll3.kr/components/pagination)

```ts
import { Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis, paginationVariants, paginationContentVariants, paginationGlyphVariants, paginationLabelVariants, paginationEllipsisVariants, paginationEllipsisTextVariants } from "@unikit-bridge/ui";
```

```ts
type PaginationProps = ViewProps;

type PaginationContentProps = ViewProps;

type PaginationLinkProps = PressableProps & Pick<VariantProps<typeof buttonVariants>, "size"> & {
    isActive?: boolean;
    children?: ReactNode;
};

type PaginationItemProps = ViewProps;

type PaginationPreviousProps = PaginationLinkProps & {
    label?: string;
};

type PaginationNextProps = PaginationLinkProps & {
    label?: string;
};

type PaginationEllipsisProps = ViewProps;
```

## Tabs

탭 전환. [사용 예시 보기](https://ui.ll3.kr/components/tabs)

```ts
import { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants } from "@unikit-bridge/ui";
```

`tabsListVariants` 선택지

- `variant`: `default`, `line` (기본값: `"default"`)

```ts
type TabsProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
};

type TabsListProps = ViewProps & VariantProps<typeof tabsListVariants>;

type TabsTriggerProps = PressableProps & {
    value: string;
    children?: ReactNode;
};

type TabsContentProps = ViewProps & {
    value: string;
};
```

## Menubar

메뉴 막대. [사용 예시 보기](https://ui.ll3.kr/components/menubar)

```ts
import { Menubar, MenubarPortal, MenubarMenu, MenubarTrigger, MenubarContent, MenubarGroup, MenubarSeparator, MenubarLabel, MenubarItem, MenubarShortcut, MenubarCheckboxItem, MenubarRadioGroup, MenubarRadioItem, MenubarSub, MenubarSubTrigger, MenubarSubContent } from "@unikit-bridge/ui";
```

```ts
type MenubarProps = ViewProps & {
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
};

type MenubarMenuProps = {
    value?: string;
    children?: ReactNode;
};

type MenubarPortalProps = {
    children?: ReactNode;
};

type MenubarTriggerProps = PressableProps;

type MenubarContentProps = DropdownMenuContentProps;

type MenubarGroupProps = DropdownMenuGroupProps;

type MenubarItemProps = DropdownMenuItemProps;

type MenubarCheckboxItemProps = DropdownMenuCheckboxItemProps;

type MenubarRadioGroupProps = DropdownMenuRadioGroupProps;

type MenubarRadioItemProps = DropdownMenuRadioItemProps;

type MenubarLabelProps = DropdownMenuLabelProps;

type MenubarSeparatorProps = DropdownMenuSeparatorProps;

type MenubarShortcutProps = DropdownMenuShortcutProps;

type MenubarSubProps = DropdownMenuSubProps;

type MenubarSubTriggerProps = DropdownMenuSubTriggerProps;

type MenubarSubContentProps = DropdownMenuSubContentProps;
```

## Navigation Menu

사이트 내비게이션. [사용 예시 보기](https://ui.ll3.kr/components/navigation-menu)

```ts
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuContent, NavigationMenuTrigger, NavigationMenuLink, NavigationMenuIndicator, NavigationMenuViewport, navigationMenuTriggerStyle } from "@unikit-bridge/ui";
```

```ts
type NavigationMenuProps = ViewProps & {
    value?: string | null;
    defaultValue?: string | null;
    onValueChange?: (value: string | null) => void;
    viewport?: boolean;
};

type NavigationMenuListProps = ViewProps;

type NavigationMenuItemProps = ViewProps & {
    value?: string;
};

type NavigationMenuTriggerProps = PressableProps;

type NavigationMenuContentProps = ViewProps;

type NavigationMenuLinkProps = PressableProps & {
    active?: boolean;
};

type NavigationMenuIndicatorProps = ViewProps;

type NavigationMenuViewportProps = ViewProps;
```

## Command

명령 팔레트·검색. [사용 예시 보기](https://ui.ll3.kr/components/command)

```ts
import { Command, CommandDialog, CommandInput, CommandList, CommandEmpty, CommandGroup, CommandItem, CommandShortcut, CommandSeparator } from "@unikit-bridge/ui";
```

```ts
type CommandProps = ViewProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    shouldFilter?: boolean;
    loop?: boolean;
};

type CommandDialogProps = DialogProps & {
    title?: string;
    description?: string;
    className?: string;
    showCloseButton?: boolean;
};

type CommandInputProps = Omit<TextInputProps, "value" | "defaultValue" | "onChangeText"> & {
    className?: string;
    onValueChange?: (search: string) => void;
};

type CommandListProps = ScrollViewProps;

type CommandEmptyProps = ViewProps;

type CommandGroupProps = ViewProps & {
    heading?: ReactNode;
};

type CommandItemProps = PressableProps & {
    value?: string;
    keywords?: string[];
    onSelect?: (value: string) => void;
    children?: ReactNode;
};

type CommandShortcutProps = TextProps;

type CommandSeparatorProps = ViewProps;
```

## Sidebar

앱 사이드바 레이아웃. [사용 예시 보기](https://ui.ll3.kr/components/sidebar)

```ts
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupAction, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInput, SidebarInset, SidebarMenu, SidebarMenuAction, SidebarMenuBadge, SidebarMenuButton, sidebarMenuButtonVariants, SidebarMenuItem, SidebarMenuSkeleton, SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarSeparator, SidebarTrigger, useSidebar } from "@unikit-bridge/ui";
```

`sidebarMenuButtonVariants` 선택지

- `variant`: `default`, `outline` (기본값: `"default"`)
- `size`: `default`, `sm`, `lg` (기본값: `"default"`)

```ts
type SidebarProviderProps = ViewProps & {
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    isMobile?: boolean;
};

type SidebarProps = ViewProps & {
    side?: "left" | "right";
    variant?: "sidebar" | "floating" | "inset";
    collapsible?: "offcanvas" | "icon" | "none";
};

type SidebarTriggerProps = PressableProps;

type SidebarRailProps = PressableProps;

type SidebarInsetProps = ViewProps;

type SidebarInputProps = TextInputProps;

type SidebarHeaderProps = ViewProps;

type SidebarFooterProps = ViewProps;

type SidebarSeparatorProps = ViewProps;

type SidebarContentProps = ScrollViewProps;

type SidebarGroupProps = ViewProps;

type SidebarGroupLabelProps = TextProps & {
    asChild?: boolean;
};

type SidebarGroupActionProps = PressableProps & {
    asChild?: boolean;
};

type SidebarGroupContentProps = ViewProps;

type SidebarMenuProps = ViewProps;

type SidebarMenuItemProps = ViewProps;

type SidebarMenuButtonProps = PressableProps & {
    isActive?: boolean;
    tooltip?: string | React.ComponentProps<typeof TooltipContent>;
    asChild?: boolean;
} & VariantProps<typeof sidebarMenuButtonVariants>;

type SidebarMenuActionProps = PressableProps & {
    showOnHover?: boolean;
    asChild?: boolean;
};

type SidebarMenuBadgeProps = ViewProps;

type SidebarMenuSkeletonProps = ViewProps & {
    showIcon?: boolean;
};

type SidebarMenuSubProps = ViewProps;

type SidebarMenuSubItemProps = ViewProps;

type SidebarMenuSubButtonProps = PressableProps & {
    size?: "sm" | "md";
    isActive?: boolean;
    asChild?: boolean;
};
```

## Accordion

접고 펴는 패널. [사용 예시 보기](https://ui.ll3.kr/components/accordion)

```ts
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@unikit-bridge/ui";
```

```ts
type AccordionProps = ViewProps & {
    type?: "single" | "multiple";
    collapsible?: boolean;
    value?: string | string[];
    defaultValue?: string | string[];
    onValueChange?: (value: string | string[]) => void;
};

type AccordionItemProps = ViewProps & {
    value: string;
};

type AccordionTriggerProps = PressableProps & {
    children?: ReactNode;
};

type AccordionContentProps = ViewProps;
```

## Collapsible

단일 접기/펼치기. [사용 예시 보기](https://ui.ll3.kr/components/collapsible)

```ts
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@unikit-bridge/ui";
```

```ts
type CollapsibleProps = ViewProps & {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
};

type CollapsibleTriggerProps = PressableProps & {
    children?: ReactNode;
};

type CollapsibleContentProps = ViewProps;
```

## Aspect Ratio

고정 비율 컨테이너. [사용 예시 보기](https://ui.ll3.kr/components/aspect-ratio)

```ts
import { AspectRatio } from "@unikit-bridge/ui";
```

```ts
type AspectRatioProps = ViewProps & {
    ratio?: number;
};
```

## Scroll Area

스크롤 영역. [사용 예시 보기](https://ui.ll3.kr/components/scroll-area)

```ts
import { ScrollArea, ScrollBar } from "@unikit-bridge/ui";
```

```ts
type ScrollAreaProps = ScrollViewProps;

type ScrollBarProps = ViewProps & {
    orientation?: "vertical" | "horizontal";
};
```

## Resizable

크기 조절 패널. [사용 예시 보기](https://ui.ll3.kr/components/resizable)

```ts
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@unikit-bridge/ui";
```

```ts
type ResizablePanelGroupProps = ViewProps & {
    direction?: "horizontal" | "vertical";
    children?: ReactNode;
};

type ResizablePanelProps = ViewProps & {
    defaultSize?: number;
    minSize?: number;
    maxSize?: number;
    index?: number;
};

type ResizableHandleProps = ViewProps & {
    withHandle?: boolean;
    index?: number;
};
```

## Direction

LTR/RTL 방향 컨텍스트. [사용 예시 보기](https://ui.ll3.kr/components/direction)

```ts
import { DirectionProvider, useDirection } from "@unikit-bridge/ui";
```

```ts
type Direction = "ltr" | "rtl";

type DirectionProviderProps = {
    dir?: Direction;
    direction?: Direction;
    children?: ReactNode;
};
```

## Item

리스트 아이템 행. [사용 예시 보기](https://ui.ll3.kr/components/item)

```ts
import { Item, ItemMedia, ItemContent, ItemActions, ItemGroup, ItemSeparator, ItemTitle, ItemDescription, ItemHeader, ItemFooter } from "@unikit-bridge/ui";
```

```ts
type ItemGroupProps = ViewProps;

type ItemSeparatorProps = ViewProps;

type ItemProps = ViewProps & VariantProps<typeof itemVariants>;

type ItemMediaProps = ViewProps & VariantProps<typeof itemMediaVariants>;

type ItemContentProps = ViewProps;

type ItemTitleProps = TextProps;

type ItemDescriptionProps = TextProps;

type ItemActionsProps = ViewProps;

type ItemHeaderProps = ViewProps;

type ItemFooterProps = ViewProps;
```

## Button Group

연접 버튼 무리. [사용 예시 보기](https://ui.ll3.kr/components/button-group)

```ts
import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, buttonGroupVariants } from "@unikit-bridge/ui";
```

`buttonGroupVariants` 선택지

- `orientation`: `horizontal`, `vertical` (기본값: `"horizontal"`)

```ts
type ButtonGroupProps = ViewProps & VariantProps<typeof buttonGroupVariants> & {
    children?: ReactNode;
};

type ButtonGroupTextProps = ViewProps & {
    children?: ReactNode;
};

type ButtonGroupSeparatorProps = ViewProps & {
    orientation?: "horizontal" | "vertical";
};
```

## Table

표 레이아웃. [사용 예시 보기](https://ui.ll3.kr/components/table)

```ts
import { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption, tableContainerVariants, tableVariants, tableHeaderVariants, tableBodyVariants, tableFooterVariants, tableRowVariants, tableHeadVariants, tableHeadTextVariants, tableCellVariants, tableCellTextVariants, tableCaptionVariants, tableCaptionTextVariants } from "@unikit-bridge/ui";
```

```ts
type TableProps = ViewProps;

type TableHeaderProps = ViewProps;

type TableBodyProps = ViewProps;

type TableFooterProps = ViewProps;

type TableRowProps = ViewProps;

type TableHeadProps = ViewProps;

type TableCellProps = ViewProps;

type TableCaptionProps = ViewProps;
```

## Carousel

슬라이드 캐러셀. [사용 예시 보기](https://ui.ll3.kr/components/carousel)

```ts
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@unikit-bridge/ui";
```

```ts
type CarouselApi = {
    scrollPrev: () => void;
    scrollNext: () => void;
    canScrollPrev: boolean;
    canScrollNext: boolean;
};

type CarouselProps = ViewProps & {
    orientation?: "horizontal" | "vertical";
    setApi?: (api: CarouselApi) => void;
};

type CarouselContentProps = ScrollViewProps;

type CarouselItemProps = ViewProps;

type CarouselPreviousProps = ButtonProps;

type CarouselNextProps = ButtonProps;
```

## Chart

막대·선·영역 차트. [사용 예시 보기](https://ui.ll3.kr/components/chart)

```ts
import { buildChartScale, groupStacks, computeBarStackOffsets, stackedTotalsRange, seriesEffectiveRange, buildReferenceLine, pixelToBandIndex, yPixelsToDomain, buildSelectionRect, polarToAngle, buildPieArcs, pieIndexAtAngle, buildRadarGeometry, nearestRadarIndex, getChartColor, ChartBarSeries, ChartLineSeries, ChartAreaSeries, ChartPieSeries, ChartRadialSeries, ChartGrid, ChartXAxis, ChartYAxis, ChartReferenceLine, ChartBrush, ChartZoom, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, ChartContainer, ChartStyle } from "@unikit-bridge/ui/chart";
```

```ts
type ChartDatum = Record<string, string | number | null | undefined>;

type ChartScale = {
    plotLeft: number;
    plotTop: number;
    plotWidth: number;
    plotHeight: number;
    bandWidth: number;
    yMin: number;
    yMax: number;
    xAt: (index: number) => number;
    yAt: (value: number) => number;
    yValueAt: (y: number) => number;
    ticksY: number[];
};

type ChartPadding = {
    top: number;
    right: number;
    bottom: number;
    left: number;
};

type ChartScaleOptions = {
    yDomain?: {
        min: number;
        max: number;
    };
    range?: {
        min: number;
        max: number;
    };
    padding?: Partial<ChartPadding>;
};

type ChartStackMember = {
    dataKey: string;
    stackId: string;
};

type ReferenceLineGeometry = {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    labelX: number;
    labelY: number;
    labelAnchor: "start" | "middle" | "end";
};

type ChartPieArc = {
    index: number;
    label: string;
    value: number;
    fraction: number;
    startAngle: number;
    endAngle: number;
    d: string;
    centroid: {
        x: number;
        y: number;
    };
};

type RadarAxisPoint = {
    index: number;
    x: number;
    y: number;
    labelX: number;
    labelY: number;
    labelAnchor: "start" | "middle" | "end";
    label: string;
};

type RadarGeometry = {
    cx: number;
    cy: number;
    radius: number;
    valueMax: number;
    axes: RadarAxisPoint[];
    gridD: string[];
    seriesD: Record<string, string>;
    seriesPoints: Record<string, Array<{
        x: number;
        y: number;
    }>>;
};

type ChartConfig = Record<string, {
    label?: ReactNode;
    icon?: ComponentType;
} & ({
    color?: string;
    theme?: never;
} | {
    color?: never;
    theme: Record<"light" | "dark", string>;
})>;

type ChartPoint = {
    x: number;
    y: number;
};

type ChartGestureDriver = {
    Surface: ComponentType<{
        children: ReactNode;
        plot: Pick<ChartScale, "plotLeft" | "plotWidth" | "plotTop" | "plotHeight">;
        zoom: boolean;
        finish: (start: ChartPoint, end: ChartPoint, time: number) => void;
    }>;
    Selection: ComponentType<{
        className: string;
        fill?: string;
        rx?: number;
    }>;
};

type ChartBarSeriesProps = {
    dataKey: string;
    className?: string;
    radius?: number;
    stackId?: string;
    yAxisId?: string;
};

type ChartLineSeriesProps = {
    dataKey: string;
    className?: string;
    strokeWidth?: number;
    yAxisId?: string;
};

type ChartAreaSeriesProps = {
    dataKey: string;
    className?: string;
    strokeWidth?: number;
    yAxisId?: string;
};

type ChartPieSeriesProps = {
    dataKey: string;
    className?: string;
    innerRadius?: number;
    outerRadius?: number;
    label?: boolean;
};

type ChartRadialSeriesProps = {
    dataKey: string;
    className?: string;
    strokeWidth?: number;
    levels?: number;
};

type ChartGridProps = {
    className?: string;
};

type ChartXAxisProps = {
    className?: string;
    tickFormat?: (value: string, index: number) => string;
};

type ChartYAxisProps = {
    className?: string;
    tickFormat?: (value: number) => string;
    yAxisId?: string;
    orientation?: "left" | "right";
};

type ChartReferenceLineProps = {
    x?: string;
    y?: number;
    className?: string;
    stroke?: string;
    strokeDasharray?: string;
    label?: string;
    labelPosition?: "start" | "middle" | "end";
    labelClassName?: string;
    yAxisId?: string;
};

type ChartBrushProps = {
    className?: string;
    fill?: string;
};

type ChartZoomProps = {
    className?: string;
    fill?: string;
};

type ChartTooltipProps = {
    content?: ReactNode;
};

type ChartTooltipFormatter = (value: string | number, name: string) => ReactNode;

type ChartTooltipLabelFormatter = (label: string, datum: ChartDatum) => ReactNode;

type ChartTooltipContentProps = {
    className?: string;
    hideLabel?: boolean;
    hideIndicator?: boolean;
    indicator?: "dot" | "line" | "dashed";
    labelFormatter?: ChartTooltipLabelFormatter;
    labelClassName?: string;
    formatter?: ChartTooltipFormatter;
    color?: string;
    nameKey?: string;
    labelKey?: string;
};

type ChartLegendItem = {
    dataKey: string;
    color?: string;
    colorClassName?: string;
};

type ChartLegendProps = {
    content?: ReactNode;
    verticalAlign?: "top" | "bottom";
    className?: string;
};

type ChartLegendContentProps = {
    className?: string;
    hideIcon?: boolean;
    payload?: ChartLegendItem[];
    verticalAlign?: "top" | "bottom";
    nameKey?: string;
};

type ChartContainerProps = Omit<ViewProps, "children"> & {
    config: ChartConfig;
    gestureDriver?: ChartGestureDriver;
    data?: ChartDatum[];
    xKey?: string;
    width?: number | "fluid";
    height?: number | "fluid";
    accessibilityLabel?: string;
    children?: ReactNode;
};
```

## Marker

하이라이트 마커. [사용 예시 보기](https://ui.ll3.kr/components/marker)

```ts
import { Marker, MarkerIcon, MarkerContent, markerVariants } from "@unikit-bridge/ui";
```

`markerVariants` 선택지

- `variant`: `default`, `separator`, `border` (기본값: `"default"`)

```ts
type MarkerProps = ViewProps & VariantProps<typeof markerVariants> & {
    children?: ReactNode;
};

type MarkerIconProps = ViewProps;

type MarkerContentProps = TextProps & {
    children?: ReactNode;
};
```

## Bubble

말풍선 UI. [사용 예시 보기](https://ui.ll3.kr/components/bubble)

```ts
import { BubbleGroup, Bubble, BubbleContent, BubbleReactions } from "@unikit-bridge/ui";
```

```ts
type BubbleVariant = "default" | "secondary" | "muted" | "tinted" | "outline" | "ghost" | "destructive";

type BubbleGroupProps = ViewProps;

type BubbleProps = ViewProps & VariantProps<typeof bubbleVariants> & {
    children?: ReactNode;
};

type BubbleContentProps = ViewProps & {
    children?: ReactNode;
};

type BubbleReactionsProps = ViewProps & {
    align?: "start" | "end";
    side?: "top" | "bottom";
    children?: ReactNode;
};
```

## Message

채팅 메시지 블록. [사용 예시 보기](https://ui.ll3.kr/components/message)

```ts
import { MessageGroup, Message, MessageAvatar, MessageContent, MessageFooter, MessageHeader } from "@unikit-bridge/ui";
```

```ts
type MessageAlign = "start" | "end";

type MessageGroupProps = ViewProps;

type MessageProps = ViewProps & {
    align?: MessageAlign;
    children?: ReactNode;
};

type MessageAvatarProps = ViewProps;

type MessageContentProps = ViewProps;

type MessageHeaderProps = ViewProps & {
    children?: ReactNode;
};

type MessageFooterProps = ViewProps & {
    children?: ReactNode;
};
```

## Message Scroller

메시지 스크롤 컨테이너. [사용 예시 보기](https://ui.ll3.kr/components/message-scroller)

```ts
import { MessageScrollerProvider, MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerItem, MessageScrollerButton, useMessageScroller, useMessageScrollerScrollable, useMessageScrollerVisibility } from "@unikit-bridge/ui";
```

```ts
type MessageScrollerScrollOptions = {
    x?: number;
    y?: number;
    animated?: boolean;
};

type MessageScrollerVisibilityValue = {
    atStart: boolean;
    atEnd: boolean;
};

type MessageScrollerProviderProps = {
    children?: ReactNode;
};

type MessageScrollerProps = ViewProps;

type MessageScrollerViewportProps = ScrollViewProps;

type MessageScrollerContentProps = ViewProps;

type MessageScrollerItemProps = ViewProps;

type MessageScrollerButtonProps = ButtonProps & {
    direction?: "start" | "end";
    active?: boolean;
};
```

## Attachment

첨부 파일 칩. [사용 예시 보기](https://ui.ll3.kr/components/attachment)

```ts
import { Attachment, AttachmentGroup, AttachmentMedia, AttachmentContent, AttachmentTitle, AttachmentDescription, AttachmentActions, AttachmentAction, AttachmentTrigger } from "@unikit-bridge/ui";
```

```ts
type AttachmentState = "idle" | "uploading" | "processing" | "error" | "done";

type AttachmentSize = "default" | "sm" | "xs";

type AttachmentOrientation = "horizontal" | "vertical";

type AttachmentProps = ViewProps & VariantProps<typeof attachmentVariants> & {
    state?: AttachmentState;
    children?: ReactNode;
};

type AttachmentMediaProps = ViewProps & VariantProps<typeof attachmentMediaVariants> & {
    children?: ReactNode;
};

type AttachmentContentProps = ViewProps;

type AttachmentTitleProps = TextProps & {
    children?: ReactNode;
};

type AttachmentDescriptionProps = TextProps & {
    children?: ReactNode;
};

type AttachmentActionsProps = ViewProps;

type AttachmentActionProps = ButtonProps;

type AttachmentTriggerProps = PressableProps;

type AttachmentGroupProps = ScrollViewProps;
```

## 공통 속성

기본 렌더러에서 제공하는 속성입니다. 타입을 가져올 때는 `@unikit-bridge/ui/primitives`를 사용하세요.

```ts
type BridgeStyle = Record<string, string | number | BridgeMotionValue | undefined>;

type BridgeLayout = {
    width: number;
    height: number;
};

type BridgeKeyEvent = {
    key: string;
    preventDefault: () => void;
    stopPropagation?: () => void;
    ctrlKey?: boolean;
    altKey?: boolean;
    metaKey?: boolean;
    shiftKey?: boolean;
};

type BridgeRole = "button" | "link" | "search" | "image" | "text" | "tab" | "tablist" | "tabpanel" | "switch" | "checkbox" | "radio" | "radiogroup" | "option" | "menuitem" | "separator" | "heading" | "list" | "listitem" | "progressbar" | "alert" | "status" | "combobox" | "dialog" | "alertdialog" | "menu" | "menubar" | "tooltip" | "table" | "rowgroup" | "row" | "cell" | "columnheader" | "grid" | "gridcell" | "listbox" | "slider" | "toolbar" | "tree" | "group" | "region";

type ViewProps = {
    className?: string;
    style?: BridgeStyle;
    children?: ReactNode;
    onLayout?: (layout: BridgeLayout) => void;
    onKeyDown?: (event: BridgeKeyEvent) => void;
    focusable?: boolean;
    onHoverIn?: () => void;
    onHoverOut?: () => void;
    nativeID?: string;
    testID?: string;
    accessibilityRole?: BridgeRole;
    accessibilityLabel?: string;
    onAccessibilityAdjust?: (direction: "increment" | "decrement") => void;
    "aria-hidden"?: boolean;
    "aria-modal"?: boolean;
    "aria-describedby"?: string;
    "aria-valuenow"?: number;
    "aria-valuemin"?: number;
    "aria-valuemax"?: number;
    "aria-expanded"?: boolean;
    "aria-controls"?: string;
    "aria-labelledby"?: string;
    pointerEvents?: "auto" | "none" | "box-only" | "box-none";
};

type TextProps = {
    className?: string;
    style?: BridgeStyle;
    children?: ReactNode;
    nativeID?: string;
    testID?: string;
    onPress?: () => void;
    accessibilityRole?: BridgeRole;
    accessibilityLabel?: string;
    "aria-hidden"?: boolean;
    numberOfLines?: number;
};

type PressableProps = {
    className?: string;
    asChild?: boolean;
    type?: "button" | "submit" | "reset";
    onClick?: MouseEventHandler<HTMLElement>;
    style?: BridgeStyle;
    children?: ReactNode;
    onPress?: () => void;
    disabled?: boolean;
    pointerEvents?: "auto" | "none" | "box-only" | "box-none";
    accessibilityLabel?: string;
    accessibilityRole?: BridgeRole;
    "aria-disabled"?: boolean;
    "aria-pressed"?: boolean;
    "aria-checked"?: boolean | "mixed";
    "aria-selected"?: boolean;
    "aria-expanded"?: boolean;
    "aria-controls"?: string;
    "aria-labelledby"?: string;
    "aria-valuenow"?: number;
    "aria-valuemin"?: number;
    "aria-valuemax"?: number;
    "aria-current"?: "page" | "step" | "location" | "date" | "time" | (boolean & {});
    "aria-describedby"?: string;
    "aria-invalid"?: boolean;
    onContextMenu?: () => void;
    onLongPress?: () => void;
    onKeyDown?: (event: BridgeKeyEvent) => void;
    focusable?: boolean;
    onHoverIn?: () => void;
    onHoverOut?: () => void;
    onFocus?: () => void;
    onBlur?: () => void;
    onLayout?: (layout: BridgeLayout) => void;
    hitSlop?: number | {
        top: number;
        bottom: number;
        left: number;
        right: number;
    };
    nativeID?: string;
    testID?: string;
};

type SlotProps = {
    children?: ReactNode;
} & Record<string, unknown>;

type ImageProps = {
    className?: string;
    style?: BridgeStyle;
    source: {
        uri: string;
    };
    alt?: string;
    onError?: () => void;
    accessibilityLabel?: string;
    nativeID?: string;
    testID?: string;
};

type TextInputProps = {
    className?: string;
    style?: BridgeStyle;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    editable?: boolean;
    disabled?: boolean;
    onChangeText?: (text: string) => void;
    nativeID?: string;
    testID?: string;
    accessibilityLabelledBy?: string;
    "aria-disabled"?: boolean;
    autoFocus?: boolean;
    secureTextEntry?: boolean;
    inputMode?: "text" | "tel" | "url" | "email" | "numeric" | "decimal" | "search";
    autoComplete?: string;
    multiline?: boolean;
    maxLength?: number;
    caretHidden?: boolean;
    selectionColor?: string;
    underlineColorAndroid?: string;
    onKeyDown?: (event: BridgeKeyEvent) => void;
    "aria-invalid"?: boolean;
    "aria-describedby"?: string;
    accessibilityLabel?: string;
    onFocus?: () => void;
    onBlur?: () => void;
};

type PortalProps = {
    children?: ReactNode;
    visible: boolean;
    onBackdropPress?: () => void;
    onRequestClose?: () => void;
    backdropClassName?: string;
    dismissViaDocument?: boolean;
    dismissIgnoreRef?: unknown;
    modal?: boolean;
};

type PortalHostProps = {
    children?: ReactNode;
};

type BridgeScrollEvent = {
    contentOffset: {
        x: number;
        y: number;
    };
    contentSize: {
        width: number;
        height: number;
    };
    layoutMeasurement: {
        width: number;
        height: number;
    };
};

type ScrollViewProps = ViewProps & {
    contentContainerClassName?: string;
    horizontal?: boolean;
    pagingEnabled?: boolean;
    onScroll?: (event: BridgeScrollEvent) => void;
    onContentSizeChange?: (width: number, height: number) => void;
    showsVerticalScrollIndicator?: boolean;
    showsHorizontalScrollIndicator?: boolean;
    keyboardShouldPersistTaps?: "always" | "never" | "handled";
    keyboardDismissMode?: "none" | "on-drag" | "interactive";
};

type SelectProps = {
    className?: string;
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    children?: ReactNode;
    disabled?: boolean;
    accessibilityLabel?: string;
    nativeID?: string;
    testID?: string;
    name?: string;
    required?: boolean;
    tabIndex?: number;
    ariaHidden?: boolean;
};

type SelectOptionProps = {
    value: string;
    disabled?: boolean;
    children?: ReactNode;
};

type SelectOptGroupProps = {
    label: string;
    disabled?: boolean;
    children?: ReactNode;
};

type LoopRotateProps = {
    children?: ReactNode;
    durationMs?: number;
};

type LoopPulseProps = {
    children?: ReactNode;
    durationMs?: number;
};

type IconProps = {
    className?: string;
    size?: number | string;
    color?: string;
    strokeWidth?: number;
    style?: BridgeStyle;
    "aria-hidden"?: boolean | "true" | "false";
};

type SectionListSection<T = unknown> = {
    title?: string;
    data: readonly T[];
};

type SectionListRenderItemInfo<T> = {
    item: T;
    index: number;
    section: SectionListSection<T>;
};

type SectionListNode = ReactElement | ComponentType<Record<string, never>> | null;

type SectionListProps<T = unknown> = Omit<ScrollViewProps, "children" | "horizontal" | "pagingEnabled" | "onScroll"> & {
    sections: ReadonlyArray<SectionListSection<T>>;
    renderItem: (info: SectionListRenderItemInfo<T>) => ReactNode;
    keyExtractor?: (item: T, index: number) => string;
    renderSectionHeader?: (info: {
        section: SectionListSection<T>;
    }) => ReactNode;
    stickySectionHeadersEnabled?: boolean;
    windowSize?: number;
    ListHeaderComponent?: SectionListNode;
    ListEmptyComponent?: SectionListNode;
    ListFooterComponent?: SectionListNode;
};

type KeyboardAvoidingViewProps = ViewProps & {
    behavior?: "height" | "position" | "padding";
    keyboardVerticalOffset?: number;
};
```
