import { ButtonBase, type ButtonProps } from "./Button";

export function OutlineButton(props: ButtonProps) {
  return <ButtonBase {...(props as Parameters<typeof ButtonBase>[0])} variant="outline" />;
}
