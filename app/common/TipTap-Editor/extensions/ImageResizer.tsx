import React, { useEffect, useRef, useState } from "react";
import { NodeViewWrapper, NodeViewProps } from "@tiptap/react";
import Image from "@tiptap/extension-image";
import { ReactNodeViewRenderer } from "@tiptap/react";

function ResizableImageComponent({ node, updateAttributes }: any) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<string | null>(node.attrs.width ?? null);

  const draggingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  // Keep local width in sync with node attributes
  useEffect(() => {
    setWidth(node.attrs.width ?? null);
  }, [node.attrs.width]);

  const onMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    draggingRef.current = true;
    startXRef.current = e.clientX;

    const rect = imgRef.current?.getBoundingClientRect();
    startWidthRef.current = rect?.width ?? 0;

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
  };

  const onMouseMove = (e: MouseEvent) => {
    if (!draggingRef.current) return;

    const dx = e.clientX - startXRef.current;
    let newWidth = Math.max(40, startWidthRef.current + dx); // minimum 40px

    const parentWidth =
      wrapperRef.current?.parentElement?.getBoundingClientRect().width;
    if (parentWidth) {
      newWidth = Math.min(newWidth, parentWidth);
    }

    const newWidthStr = `${Math.round(newWidth)}px`;
    if (imgRef.current) {
      imgRef.current.style.width = newWidthStr; // live preview
    }
    setWidth(newWidthStr);
  };

  const onMouseUp = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;

    window.removeEventListener("mousemove", onMouseMove);
    window.removeEventListener("mouseup", onMouseUp);

    updateAttributes({ width });
  };

  const onDoubleClick = () => {
    setWidth(null);
    updateAttributes({ width: null });
  };

  return (
    <NodeViewWrapper
      ref={wrapperRef}
      className="tiptap-resizable-image"
      contentEditable={false}
      style={{
        display: "inline-block",
        position: "relative",
        maxWidth: "100%",
      }}
    >
      <img
        ref={imgRef}
        src={node.attrs.src}
        alt={node.attrs.alt}
        title={node.attrs.title}
        draggable={false}
        onDoubleClick={onDoubleClick}
        style={{
          width: width || "auto",
          maxWidth: "100%",
          display: "block",
          userSelect: "none",
          pointerEvents: "auto",
        }}
      />
      <div
        className="tiptap-resize-handle"
        onMouseDown={onMouseDown}
        style={{
          position: "absolute",
          right: 0,
          top: "50%",
          transform: "translate(50%, -50%)",
          width: 10,
          height: 20,
          cursor: "ew-resize",
          zIndex: 10,
          borderRadius: 2,
          boxShadow: "0 0 0 1px rgba(0,0,0,0.15) inset",
          background: "white",
        }}
      />
    </NodeViewWrapper>
  );
}

/**
 * Custom Image extension with resizable width attribute
 */
const ResizableImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: (element: HTMLElement) =>
          element.getAttribute("data-width") || element.style.width || null,
        renderHTML: (attrs: Record<string, any>) => {
          if (!attrs.width) return {};
          return {
            "data-width": attrs.width,
            style: `width: ${attrs.width}`,
          };
        },
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageComponent);
  },
});

export default ResizableImage;
