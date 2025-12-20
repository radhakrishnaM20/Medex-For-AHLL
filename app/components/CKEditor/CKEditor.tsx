"use client";

import { useState, useEffect, useRef, useMemo, Suspense } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import type { EditorConfig } from "@ckeditor/ckeditor5-core";
import {
  ClassicEditor,
  Autosave,
  Essentials,
  Paragraph,
  GeneralHtmlSupport,
  ImageEditing,
  ImageUtils,
  Table,
  TableCaption,
  TableToolbar,
  Highlight,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  Superscript,
  Subscript,
  Code,
  Strikethrough,
  Underline,
  Italic,
  Bold,
  Heading,
  Link,
  AutoLink,
  BlockQuote,
  HorizontalLine,
  CodeBlock,
  Indent,
  IndentBlock,
  Alignment,
  Style,
  ImageInline,
  ImageToolbar,
  ImageBlock,
  ImageUpload,
  CloudServices,
  ImageInsertViaUrl,
  AutoImage,
  ImageStyle,
  LinkImage,
  ImageCaption,
  ImageTextAlternative,
  ImageResize,
  ImageResizeEditing,
  ImageResizeHandles,
  List,
  TodoList,
  ShowBlocks,
  PlainTableOutput,
  SourceEditing,
  HtmlComment,
  Title,
  TextPartLanguage,
  BalloonToolbar,
  BlockToolbar,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";
import { uploadAdapterPlugin } from "./CustomUploadAdapterPlugin";
import { nanoid } from "nanoid";
import blobService from "../../services/blob.service";

const LICENSE_KEY = "GPL"; // Or your commercial key.

export interface CKEditorProps {
  data?: string;
  setData?: (data: string) => void;
}

export default function CKEditorComponent(props: CKEditorProps) {
  const { data, setData } = props;
  const editorContainerRef = useRef<HTMLDivElement | null>(null);
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const latestData = useRef<any>(data);

  useEffect(() => {
    setIsLayoutReady(true);
    return () => setIsLayoutReady(false);
  }, []);

  async function uploadImage(file: any): Promise<string> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const photoid = nanoid();

      const data = {
        photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };

      const uploadResult = await blobService.uploadBlob(data);
      const result = JSON.parse(JSON.stringify(uploadResult));
      return result.data.data.blobUrl;
    } catch (error: any) {
      console.error(error);
    }
  }

  const { editorConfig } = useMemo(() => {
    if (!isLayoutReady) {
      return {} as { editorConfig?: EditorConfig };
    }
    const editorConfig: EditorConfig = {
      toolbar: {
        items: [
          "undo",
          "redo",
          "|",
          "sourceEditing",
          "showBlocks",
          "|",
          "heading",
          "style",
          "|",
          "fontSize",
          "fontFamily",
          "fontColor",
          "fontBackgroundColor",
          "|",
          "bold",
          "italic",
          "underline",
          "|",
          "link",
          "insertTable",
          "highlight",
          "blockQuote",
          "codeBlock",
          "|",
          "alignment",
          "|",
          "bulletedList",
          "numberedList",
          "todoList",
          "outdent",
          "indent",
        ],
        shouldNotGroupWhenFull: false,
      },
      plugins: [
        Alignment,
        AutoImage,
        AutoLink,
        Autosave,
        BalloonToolbar,
        BlockQuote,
        BlockToolbar,
        Bold,
        CloudServices,
        Code,
        CodeBlock,
        Essentials,
        FontBackgroundColor,
        FontColor,
        FontFamily,
        FontSize,
        GeneralHtmlSupport,
        Heading,
        Highlight,
        HorizontalLine,
        HtmlComment,
        ImageBlock,
        ImageCaption,
        ImageEditing,
        ImageInline,
        ImageInsertViaUrl,
        ImageStyle,
        ImageTextAlternative,
        ImageToolbar,
        ImageUpload,
        ImageUtils,
        ImageResize,
        ImageResizeEditing,
        ImageResizeHandles,
        Indent,
        IndentBlock,
        Italic,
        Link,
        LinkImage,
        List,
        Paragraph,
        PlainTableOutput,
        ShowBlocks,
        SourceEditing,
        Strikethrough,
        Style,
        Subscript,
        Superscript,
        Table,
        TableCaption,
        TableToolbar,
        TextPartLanguage,
        Title,
        TodoList,
        Underline,
      ],
      extraPlugins: [(editor) => uploadAdapterPlugin(editor, uploadImage)],
      balloonToolbar: [
        "bold",
        "italic",
        "|",
        "link",
        "|",
        "bulletedList",
        "numberedList",
      ],
      blockToolbar: [
        "fontSize",
        "fontColor",
        "fontBackgroundColor",
        "|",
        "bold",
        "italic",
        "|",
        "link",
        "insertTable",
        "|",
        "bulletedList",
        "numberedList",
        "outdent",
        "indent",
      ],
      fontFamily: {
        supportAllValues: true,
      },
      fontSize: {
        options: [10, 12, 14, "default", 18, 20, 22],
        supportAllValues: true,
      },
      heading: {
        options: [
          {
            model: "paragraph",
            title: "Paragraph",
            class: "ck-heading_paragraph",
          },
          {
            model: "heading1",
            view: "h1",
            title: "Heading 1",
            class: "ck-heading_heading1",
          },
          {
            model: "heading2",
            view: "h2",
            title: "Heading 2",
            class: "ck-heading_heading2",
          },
          {
            model: "heading3",
            view: "h3",
            title: "Heading 3",
            class: "ck-heading_heading3",
          },
          {
            model: "heading4",
            view: "h4",
            title: "Heading 4",
            class: "ck-heading_heading4",
          },
          {
            model: "heading5",
            view: "h5",
            title: "Heading 5",
            class: "ck-heading_heading5",
          },
          {
            model: "heading6",
            view: "h6",
            title: "Heading 6",
            class: "ck-heading_heading6",
          },
        ],
      },
      htmlSupport: {
        allow: [
          {
            name: /^.*$/,
            styles: true,
            attributes: true,
            classes: true,
          },
        ],
      },
      image: {
        resizeUnit: "%",
        resizeOptions: [
          {
            name: "resizeImage:original",
            label: "Original",
            value: null,
          },
          {
            name: "resizeImage:50",
            label: "50%",
            value: "50",
          },
          {
            name: "resizeImage:75",
            label: "75%",
            value: "75",
          },
        ],
        toolbar: [
          "toggleImageCaption",
          "imageTextAlternative",
          "|",
          "resizeImage",
          "|",
          "imageStyle:inline",
          "imageStyle:wrapText",
          "imageStyle:breakText",
        ],
      },
      initialData: data,
      licenseKey: LICENSE_KEY,
      link: {
        addTargetToExternalLinks: true,
        defaultProtocol: "https://",
        decorators: {
          toggleDownloadable: {
            mode: "manual",
            label: "Downloadable",
            attributes: {
              download: "file",
            },
          },
        },
      },
      menuBar: {
        isVisible: true,
      },
      placeholder: "Type or paste your content here!",
      style: {
        definitions: [
          {
            name: "Article category",
            element: "h3",
            classes: ["category"],
          },
          {
            name: "Title",
            element: "h2",
            classes: ["document-title"],
          },
          {
            name: "Subtitle",
            element: "h3",
            classes: ["document-subtitle"],
          },
          {
            name: "Info box",
            element: "p",
            classes: ["info-box"],
          },
          {
            name: "CTA Link Primary",
            element: "a",
            classes: ["button", "button--green"],
          },
          {
            name: "CTA Link Secondary",
            element: "a",
            classes: ["button", "button--black"],
          },
          {
            name: "Marker",
            element: "span",
            classes: ["marker"],
          },
          {
            name: "Spoiler",
            element: "span",
            classes: ["spoiler"],
          },
        ],
      },
      table: {
        contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
      },
    };
    return {
      editorConfig,
    };
  }, [isLayoutReady]);

  return (
    <div className="main-container">
      <div
        className="editor-container editor-container_classic-editor editor-container_include-style editor-container_include-block-toolbar"
        ref={editorContainerRef}
      >
        <div className="editor-container__editor">
          <div ref={editorRef}>
            {editorConfig && Object.keys(editorConfig).length > 0 && (
              <Suspense fallback="Loading...">
                <CKEditor
                  data={data}
                  onChange={(_, editor) => {
                    latestData.current = editor.getData();
                  }}
                  onBlur={(_, editor) => {
                    setData(editor.getData());
                  }}
                  editor={ClassicEditor}
                  config={editorConfig}
                />
              </Suspense>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
