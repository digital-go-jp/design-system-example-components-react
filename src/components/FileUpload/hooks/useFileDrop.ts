import { type DragEvent, type RefObject, useEffect, useRef, useState } from 'react';
import { fileUploadDefaultMessages } from '../messages';
import type { FileUploadMessages } from '../types';

export type UseFileDropOptions = {
  /** ドラッグ＆ドロップを有効化 */
  droppable?: boolean;
  /** ドロップエリアのサイズ */
  dropAreaSize?: 'viewport' | 'normal';
  /** ファイル追加時のコールバック */
  onFilesAdded: (files: File[]) => void;
  /** フォーカスを戻すためのref */
  focusTargetRef?: RefObject<HTMLElement | null>;
  /** カスタムメッセージ */
  messages?: FileUploadMessages;
};

export const useFileDrop = (options: UseFileDropOptions) => {
  const {
    droppable = false,
    dropAreaSize = 'viewport',
    onFilesAdded,
    focusTargetRef,
    messages: customMessages,
  } = options;

  const messages = customMessages ?? fileUploadDefaultMessages;

  const [isDragOver, setIsDragOver] = useState(false);
  const [showViewportOverlay, setShowViewportOverlay] = useState(false);
  const [announcerText, setAnnouncerText] = useState('');
  const [announcerAssertiveText, setAnnouncerAssertiveText] = useState('');

  const dropAreaRef: RefObject<HTMLDivElement | null> = useRef<HTMLDivElement>(null);
  const dragCounterRef = useRef(0);
  const overlayVisibleRef = useRef(false);
  const announcerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropAreaDragOverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const windowDragOverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dropAnnounceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const hasFiles = (event: DragEvent | globalThis.DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes('Files');

  const announceText = (text: string, assertive = false) => {
    if (announcerTimerRef.current) {
      clearTimeout(announcerTimerRef.current);
    }

    const setText = assertive ? setAnnouncerAssertiveText : setAnnouncerText;

    setText('');
    announcerTimerRef.current = setTimeout(() => {
      setText(text);
      announcerTimerRef.current = setTimeout(() => {
        setText('');
      }, 1000);
    }, 100);
  };

  const stopDropAnnounce = () => {
    if (dropAnnounceIntervalRef.current) {
      clearInterval(dropAnnounceIntervalRef.current);
      dropAnnounceIntervalRef.current = null;
    }
  };

  const startDropAnnounce = () => {
    stopDropAnnounce();
    const message = messages.announce.dropAvailable;
    announceText(message, true);

    dropAnnounceIntervalRef.current = setInterval(() => {
      announceText(message);
    }, 3000);
  };

  const resetWindowDropArea = (announceUnavailable = false) => {
    const wasVisible = overlayVisibleRef.current;
    overlayVisibleRef.current = false;
    setShowViewportOverlay(false);
    stopDropAnnounce();
    if (wasVisible && announceUnavailable) {
      announceText(messages.announce.dropUnavailable, true);
    }
  };

  const resetWindowDragOverTimeout = () => {
    if (windowDragOverTimerRef.current) clearTimeout(windowDragOverTimerRef.current);
    windowDragOverTimerRef.current = setTimeout(() => resetWindowDropArea(true), 400);
  };

  const isDropAreaInViewport = () => {
    const dropArea = dropAreaRef.current;
    if (!dropArea?.checkVisibility()) return false;

    const rect = dropArea.getBoundingClientRect();
    return (
      rect.bottom > 0 &&
      rect.right > 0 &&
      rect.top < window.innerHeight &&
      rect.left < window.innerWidth
    );
  };

  const handleDragEnter = (e: DragEvent) => {
    if (!hasFiles(e)) return;

    dragCounterRef.current++;
    if (dragCounterRef.current === 1) {
      setIsDragOver(true);
      startDropAnnounce();
    }
  };

  const handleDragOver = (e: DragEvent) => {
    if (!hasFiles(e)) return;

    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    if (dropAreaDragOverTimerRef.current) clearTimeout(dropAreaDragOverTimerRef.current);
    dropAreaDragOverTimerRef.current = setTimeout(() => {
      dragCounterRef.current = 0;
      setIsDragOver(false);
      if (!overlayVisibleRef.current) stopDropAnnounce();
    }, 400);
  };

  const handleDragLeave = () => {
    if (dragCounterRef.current === 0) return;

    dragCounterRef.current--;
    if (dragCounterRef.current === 0) {
      setIsDragOver(false);
      if (!overlayVisibleRef.current) {
        stopDropAnnounce();
        announceText(messages.announce.dropUnavailable, true);
      }
    }
  };

  const handleDrop = (e: DragEvent) => {
    if (!hasFiles(e)) return;

    e.preventDefault();
    if (dropAreaDragOverTimerRef.current) clearTimeout(dropAreaDragOverTimerRef.current);
    dragCounterRef.current = 0;
    setIsDragOver(false);
    stopDropAnnounce();

    const fileList = Array.from(e.dataTransfer.files);
    onFilesAdded(fileList);
    focusTargetRef?.current?.focus();
  };

  const handleViewportDragOver = (e: DragEvent) => {
    if (!hasFiles(e)) return;

    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    resetWindowDragOverTimeout();
  };

  const handleViewportDrop = (e: DragEvent) => {
    if (!hasFiles(e)) return;

    e.preventDefault();
    if (windowDragOverTimerRef.current) clearTimeout(windowDragOverTimerRef.current);
    resetWindowDropArea();

    const fileList = Array.from(e.dataTransfer.files);
    onFilesAdded(fileList);
    focusTargetRef?.current?.focus();
  };

  useEffect(() => {
    const handleDocumentDragOver = (e: globalThis.DragEvent) => {
      if (!hasFiles(e)) return;

      if (droppable && dropAreaSize === 'viewport' && isDropAreaInViewport()) {
        e.preventDefault();
        if (!overlayVisibleRef.current) {
          overlayVisibleRef.current = true;
          setShowViewportOverlay(true);
          startDropAnnounce();
        }
      } else if (overlayVisibleRef.current) {
        resetWindowDropArea();
      }

      resetWindowDragOverTimeout();
    };

    const handleDocumentDrop = () => {
      if (windowDragOverTimerRef.current) clearTimeout(windowDragOverTimerRef.current);
      resetWindowDropArea();
    };

    document.addEventListener('dragover', handleDocumentDragOver);
    document.addEventListener('drop', handleDocumentDrop);
    return () => {
      document.removeEventListener('dragover', handleDocumentDragOver);
      document.removeEventListener('drop', handleDocumentDrop);
    };
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: クリーンアップは初回マウント時のみ実行
  useEffect(() => {
    return () => {
      if (announcerTimerRef.current) clearTimeout(announcerTimerRef.current);
      if (dropAreaDragOverTimerRef.current) clearTimeout(dropAreaDragOverTimerRef.current);
      if (windowDragOverTimerRef.current) clearTimeout(windowDragOverTimerRef.current);
      stopDropAnnounce();
    };
  }, []);

  return {
    isDragOver,
    showViewportOverlay,
    announcerText,
    announcerAssertiveText,
    dropAreaRef,
    handleDragEnter,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleViewportDragOver,
    handleViewportDrop,
  };
};
