import { Children, ReactNode } from "react";

export const Each = <T extends unknown>({
  render,
  of,
}: {
  render: (item: T, index: number) => ReactNode;
  of: T[];
}) => {
  if (!Array.isArray(of)) {
    console.warn("Each component: 'of' prop is not an array");
    return null;
  }
  return <>{Children.toArray(of.map((item, index) => render(item, index)))}</>;
};