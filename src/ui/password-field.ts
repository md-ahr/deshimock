import { copy } from "@/src/config/copy";

export function passwordReveal(input: { revealed: boolean }): {
  type: "password" | "text";
  label: string;
  icon: "eye" | "eye-off";
} {
  if (input.revealed) {
    return {
      type: "text",
      label: copy.hidePassword,
      icon: "eye-off",
    };
  }

  return {
    type: "password",
    label: copy.showPassword,
    icon: "eye",
  };
}
