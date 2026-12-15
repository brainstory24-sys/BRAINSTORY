/** The page-flip package ships no typings. This covers only the parts the booklet viewer uses. */
declare module "page-flip" {
  export type PageFlipOrientation = "portrait" | "landscape";

  export interface PageFlipSettings {
    width: number;
    height: number;
    size?: "fixed" | "stretch";
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    showCover?: boolean;
    usePortrait?: boolean;
    drawShadow?: boolean;
    maxShadowOpacity?: number;
    flippingTime?: number;
    mobileScrollSupport?: boolean;
  }

  export class PageFlip {
    constructor(element: HTMLElement, settings: PageFlipSettings);
    loadFromHTML(items: HTMLElement[]): void;
    on(event: "flip" | "changeOrientation" | "update", callback: () => void): this;
    flip(page: number): void;
    flipNext(): void;
    flipPrev(): void;
    getCurrentPageIndex(): number;
    getOrientation(): PageFlipOrientation;
    update(): void;
    destroy(): void;
  }
}
