// src/components/SnackbarAlert.jsx
import React, { useEffect } from "react";
import styled, { keyframes } from "styled-components";

const slideIn = keyframes`
  from { transform: translateY(20px); opacity: 0; }
  to   { transform: translateY(0); opacity: 1; }
`;

const Container = styled.div`
  position: fixed;
  right: 18px;
  bottom: 18px;
  min-width: 260px;
  max-width: calc(100% - 36px);
  z-index: 9999;
  animation: ${slideIn} 220ms ease;
`;

const Card = styled.div`
  background: ${(p) =>
    p.severity === "success"
      ? "#154c16"
      : p.severity === "error"
      ? "#5a1a1a"
      : p.severity === "warning"
      ? "#6a4b00"
      : "#1a3a5a"};
  color: white;
  padding: 12px 14px;
  border-radius: 8px;
  box-shadow: 0 6px 18px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
`;

/* simple close button */
const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.9);
  font-weight: 600;
  cursor: pointer;
  padding: 4px;
  font-size: 13px;
  line-height: 1;
`;

/**
 * SnackbarAlert props:
 *  - open: boolean
 *  - message: string
 *  - severity: 'success' | 'error' | 'warning' | 'info' (affects color)
 *  - onClose: function
 *  - autoHideDuration: ms (default 3000)
 */
export default function SnackbarAlert({
  open = false,
  message = "",
  severity = "info",
  onClose = () => {},
  autoHideDuration = 3000
}) {
  useEffect(() => {
    if (!open) return;

    const t = setTimeout(() => {
      try { onClose(); } catch (e) {}
    }, autoHideDuration);

    return () => clearTimeout(t);
  }, [open, autoHideDuration, onClose]);

  if (!open) return null;

  return (
    <Container role="status" aria-live="polite">
      <Card severity={severity}>
        <div style={{ flex: 1, paddingRight: 8 }}>{message}</div>
        <CloseBtn onClick={() => onClose()}>✕</CloseBtn>
      </Card>
    </Container>
  );
}
