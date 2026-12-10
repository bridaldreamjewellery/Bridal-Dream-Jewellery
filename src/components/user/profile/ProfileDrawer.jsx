export default function ProfileDrawer({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Profile">
      <button type="button" onClick={onClose} aria-label="Close profile">
        Close
      </button>
      {children}
    </div>
  );
}
