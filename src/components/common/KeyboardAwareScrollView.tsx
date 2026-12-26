import {
  type ComponentRef,
  forwardRef,
  type ReactNode,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  type LayoutChangeEvent,
  type ScrollViewProps,
  StyleSheet,
} from 'react-native';

export interface KeyboardAwareScrollViewRef {
  scrollToBottom: () => void;
  scrollTo: (y: number) => void;
}

type KeyboardAwareScrollViewProps = ScrollViewProps & {
  extraScrollSpace?: number;
  keyboardVerticalOffset?: number;
  /** Optional footer pinned below the scroll view that lifts above the keyboard. */
  footer?: ReactNode;
  /** Automatically scrolls to the bottom when the soft keyboard opens so lower inputs stay visible. */
  autoScrollOnKeyboardShow?: boolean;
};

/**
 * Cross-platform (Android + iOS, Expo Go + EAS builds) keyboard-aware scroll container.
 * Detects whether Android already resized the viewport so we never stack double keyboard
 * spacing while still ensuring bottom inputs and pinned footers stay reachable above the soft keyboard.
 */
export const KeyboardAwareScrollView = forwardRef<
  KeyboardAwareScrollViewRef,
  KeyboardAwareScrollViewProps
>(function KeyboardAwareScrollView(
  {
    children,
    contentContainerStyle,
    extraScrollSpace = 28,
    keyboardVerticalOffset = 0,
    footer,
    autoScrollOnKeyboardShow = false,
    style,
    ...rest
  },
  ref,
) {
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [baseHeight, setBaseHeight] = useState(0);
  const [currentHeight, setCurrentHeight] = useState(0);

  useImperativeHandle(ref, () => ({
    scrollToBottom: () => {
      setTimeout(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      }, 90);
    },
    scrollTo: (y: number) => {
      setTimeout(() => {
        scrollRef.current?.scrollTo({ y, animated: true });
      }, 90);
    },
  }));

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (e) => {
      setKeyboardHeight(e.endCoordinates?.height ?? 0);
      if (autoScrollOnKeyboardShow) {
        setTimeout(() => {
          scrollRef.current?.scrollToEnd({ animated: true });
        }, 110);
      }
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [autoScrollOnKeyboardShow]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height;
    if (nextHeight <= 0) return;
    setCurrentHeight(nextHeight);
    if (keyboardHeight === 0) {
      setBaseHeight((prev) => Math.max(prev, nextHeight));
    }
  };

  const androidAlreadyResized =
    Platform.OS === 'android' &&
    keyboardHeight > 0 &&
    baseHeight > 0 &&
    baseHeight - currentHeight > 80;

  const androidManualLift =
    Platform.OS === 'android' && keyboardHeight > 0 && !androidAlreadyResized
      ? keyboardHeight
      : 0;

  const extraBottomPadding =
    keyboardHeight > 0
      ? Platform.OS === 'ios' || androidAlreadyResized || androidManualLift > 0
        ? extraScrollSpace
        : keyboardHeight + extraScrollSpace
      : 0;

  return (
    <KeyboardAvoidingView
      style={[
        styles.flex,
        androidManualLift > 0 ? { paddingBottom: androidManualLift } : null,
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={keyboardVerticalOffset}
      onLayout={handleLayout}
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        style={[styles.flex, style]}
        contentContainerStyle={[
          contentContainerStyle,
          extraBottomPadding > 0 ? { paddingBottom: extraBottomPadding } : null,
        ]}
        {...rest}
      >
        {children}
      </ScrollView>
      {footer}
    </KeyboardAvoidingView>
  );
});

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});
