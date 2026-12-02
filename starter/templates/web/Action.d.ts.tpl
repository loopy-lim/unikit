import type { ReactElement } from "react";

export function Action(props: { children: string; onPress(): void }): ReactElement;
