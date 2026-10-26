declare module 'react-grid-layout' {
  import { ComponentType } from 'react';
  
  export interface Layout {
    i: string;
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
    static?: boolean;
    isDraggable?: boolean;
    isResizable?: boolean;
  }

  export interface Layouts {
    lg: Layout[];
    md: Layout[];
    sm: Layout[];
    xs: Layout[];
    xxs: Layout[];
  }

  export interface ResponsiveProps {
    className?: string;
    width?: number;
    layouts: Layouts;
    breakpoints?: { [key: string]: number };
    cols?: { [key: string]: number };
    containerPadding?: [number, number] | null;
    margin?: [number, number];
    isDraggable?: boolean;
    isResizable?: boolean;
    rowHeight?: number;
    compactType?: 'vertical' | 'horizontal' | null;
    onLayoutChange?: (layout: Layout[], allLayouts: Layouts) => void;
    children?: React.ReactNode;
  }

  export const Responsive: ComponentType<ResponsiveProps>;
  export const WidthProvider: <P extends object>(
    component: ComponentType<P>
  ) => ComponentType<P>;
}