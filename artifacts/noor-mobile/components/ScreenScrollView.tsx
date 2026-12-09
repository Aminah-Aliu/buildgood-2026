import React, { useEffect, useRef } from 'react';
import { Platform, ScrollView, ScrollViewProps, StyleSheet } from 'react-native';

/**
 * Cross-platform scroll container that ensures bounded viewport scrolling
 * on both native devices and React Native Web (including mouse click-and-drag
 * scrolling inside desktop phone preview frames).
 */
export function ScreenScrollView({
  children,
  style,
  contentContainerStyle,
  ...rest
}: ScrollViewProps) {
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const scrollInstance = scrollRef.current as unknown as {
      getScrollableNode?: () => HTMLElement | null;
    } | null;
    const node = scrollInstance?.getScrollableNode?.();
    if (!node || typeof node.addEventListener !== 'function') return;

    // Ensure CSS scrollability and prevent accidental text selection while dragging on web
    node.style.overflowY = 'auto';
    node.style.touchAction = 'pan-y';
    node.style.userSelect = 'none';
    (node.style as unknown as Record<string, string>).webkitOverflowScrolling = 'touch';

    let isPointerDown = false;
    let isDragging = false;
    let startY = 0;
    let startScrollTop = 0;

    const onMouseDown = (e: MouseEvent) => {
      if (e.button !== 0) return;
      isPointerDown = true;
      isDragging = false;
      startY = e.clientY;
      startScrollTop = node.scrollTop;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isPointerDown) return;
      const deltaY = e.clientY - startY;
      if (!isDragging && Math.abs(deltaY) > 6) {
        isDragging = true;
      }
      if (isDragging) {
        node.scrollTop = startScrollTop - deltaY;
        e.preventDefault();
      }
    };

    const onMouseUp = () => {
      isPointerDown = false;
      if (isDragging) {
        // Suppress accidental click right after a drag gesture
        const blockClick = (ev: MouseEvent) => {
          ev.stopPropagation();
          ev.preventDefault();
        };
        window.addEventListener('click', blockClick, { capture: true, once: true });
        setTimeout(() => {
          window.removeEventListener('click', blockClick, { capture: true });
        }, 50);
      }
      isDragging = false;
    };

    node.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      node.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return (
    <ScrollView
      ref={scrollRef}
      style={[styles.scroll, style]}
      contentContainerStyle={contentContainerStyle}
      nestedScrollEnabled
      showsVerticalScrollIndicator={Platform.OS === 'web'}
      {...rest}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    ...(Platform.OS === 'web' ? { height: '100%' } : {}),
  },
});
