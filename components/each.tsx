import { Children, ReactNode } from "react";

export const Each = ({
  render,
  of,
}: {
  render: (item: any, index: number) => ReactNode;
  of: any[];
}) => {
  return <>{Children.toArray(of.map((item, index) => render(item, index)))}</>;
};
