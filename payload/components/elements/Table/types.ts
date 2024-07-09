import { FieldBase } from "payload/types";
import type React from "react";

export type Column = {
  accessor: string;
  active: boolean;
  admin?: FieldBase["admin"];
  components: {
    Heading: React.ReactNode;
    renderCell: (row: any, data: any) => React.ReactNode;
  };
  label: FieldBase["label"];
  name: FieldBase["name"];
};

export type Props = {
  columns?: Column[];
  data: unknown[];
};
