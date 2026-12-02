import { Button } from "@unikit-bridge/ui";
import "./unikit.css";

export function Action({ children, onPress }) {
  return <Button onPress={onPress}>{children}</Button>;
}
