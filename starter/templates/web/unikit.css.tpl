@import "tailwindcss";
@source "../../../node_modules/@unikit-bridge/ui/src";
@source "../node_modules/@unikit-bridge/ui/src";
@custom-variant dark (&:where(.dark, .dark *));
@custom-variant web (&:where(:root, :root *));

@theme {
  --color-background: #fafafa;
  --color-foreground: #18181b;
  --color-primary: #18181b;
  --color-primary-foreground: #fafafa;
  --color-ring: #52525b;
  --color-input: #71717a;
  --color-accent: #e4e4e7;
  --color-accent-foreground: #18181b;
}
