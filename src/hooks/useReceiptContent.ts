"use client";

import { useEffect, useMemo, useState } from "react";
import { renderReceiptImage } from "../lib/receiptCanvas";
import { generateReceipt, getMaxReceiptLength } from "../lib/receiptTemplates";

type UseReceiptContentResult = {
  currentNota: string;
  editorText: string;
  renderText: string;
  displayText: string;
  textLimit: number;
  hasChanges: boolean;
  isRendering: boolean;
  imageDataUrl: string | null;
  setEditorText: (value: string) => void;
  handleAnother: () => void;
  handleApplyEdits: () => void;
  activeBody: string;
};

export function useReceiptContent(
  displayName: string
): UseReceiptContentResult {
  const generatedNota = useMemo(
    () => generateReceipt(displayName),
    [displayName]
  );
  const [storedNota, setStoredNota] = useState<string>(generatedNota);
  const [nameUsed, setNameUsed] = useState<string>(displayName);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);

  const [storedEditorText, setStoredEditorText] =
    useState<string>(generatedNota);
  const [storedRenderText, setStoredRenderText] =
    useState<string>(generatedNota);
  const [isRendering, setIsRendering] = useState<boolean>(true);

  const isCurrentName = nameUsed === displayName;
  const currentNota = isCurrentName ? storedNota : generatedNota;
  const editorText = isCurrentName ? storedEditorText : generatedNota;
  const renderText = isCurrentName ? storedRenderText : generatedNota;

  const textLimit = useMemo(
    () => getMaxReceiptLength(displayName),
    [displayName]
  );

  const hasChanges = useMemo(
    () => editorText.trim() !== renderText.trim(),
    [editorText, renderText]
  );

  // Render PNG berbasis renderText + displayName
  useEffect(() => {
    let cancelled = false;

    const makeImage = async () => {
      if (!renderText) return;
      setIsRendering(true);

      const url = await renderReceiptImage(renderText, displayName);

      if (!cancelled) {
        setImageDataUrl(url || "");
        setIsRendering(false);
      }
    };

    makeImage();

    return () => {
      cancelled = true;
    };
  }, [renderText, displayName]);

  const handleAnother = () => {
    const next = generateReceipt(displayName);
    setStoredNota(next);
    setNameUsed(displayName);
    setStoredEditorText(next);
    setStoredRenderText(next);
    setImageDataUrl(null);
    // isRendering akan di-set di effect renderText
  };

  const handleApplyEdits = () => {
    const trimmed = editorText.trim();
    // kalau kosong atau tidak ada perubahan → NO-OP
    if (!trimmed || !hasChanges) return;

    setStoredRenderText(trimmed);
    setImageDataUrl(null);
    // isRendering akan di-set di effect renderText
  };

  const updateEditorText = (value: string) => {
    if (!isCurrentName) {
      setStoredNota(generatedNota);
      setNameUsed(displayName);
      setStoredRenderText(generatedNota);
      setImageDataUrl(null);
    }

    setStoredEditorText(value);
  };

  const displayText = renderText || currentNota;
  const activeBody = displayText;

  return {
    currentNota,
    editorText,
    renderText,
    displayText,
    textLimit,
    hasChanges,
    isRendering,
    imageDataUrl,
    setEditorText: updateEditorText,
    handleAnother,
    handleApplyEdits,
    activeBody,
  };
}
