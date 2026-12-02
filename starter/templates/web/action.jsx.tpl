export function Action({ children, onPress }) {
  return (
    <button type="button" onClick={onPress}>
      {children}
    </button>
  );
}
