import React, { useEffect } from "react";
import { useEditor, EditorContent, BubbleMenu } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Heading from "@tiptap/extension-heading";
import Paragraph from "@tiptap/extension-paragraph";
import Blockquote from "@tiptap/extension-blockquote";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Table from "@tiptap/extension-table";
import TableRow from "@tiptap/extension-table-row";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TextAlign from "@tiptap/extension-text-align";
import CharacterCount from "@tiptap/extension-character-count";

import jsPDF from "jspdf";
import html2canvas from "html2canvas";

import {
  BoldOutlined,
  ItalicOutlined,
  LinkOutlined,
  PictureOutlined,
  TableOutlined,
  BlockOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  DownloadOutlined,
  SaveOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { Button, Divider, Tooltip, Space } from "antd";

const MenuBar = ({ editor }: any) => {
  if (!editor) return null;

  const setLink = () => {
    const url = prompt("Enter a URL");
    if (url)
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url })
        .run();
  };

  const addImage = () => {
    const url = prompt("Enter image URL");
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  const insertTable = () => {
    editor
      .chain()
      .focus()
      .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
      .run();
  };

  const exportPDF = async () => {
    const element = document.querySelector(".editor-output") as HTMLElement;
    if (!element) return;

    const canvas = await html2canvas(element, { scale: 2, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, width, height);
    pdf.save("editor-output.pdf");
  };

  const saveJSON = () => {
    const json = editor.getJSON();
    localStorage.setItem("editor-json", JSON.stringify(json));
    alert("Saved to localStorage as JSON");
  };

  const loadJSON = () => {
    const saved = localStorage.getItem("editor-json");
    if (saved) {
      editor.commands.setContent(JSON.parse(saved));
      alert("Loaded from JSON");
    }
  };

  const saveHTML = () => {
    const html = editor.getHTML();
    localStorage.setItem("editor-html", html);
    alert("Saved to localStorage as HTML");
  };

  const loadHTML = () => {
    const saved = localStorage.getItem("editor-html");
    if (saved) {
      editor.commands.setContent(saved, "html");
      alert("Loaded from HTML");
    }
  };

  return (
    <Space wrap size={[8, 8]}>
      <Tooltip title="Bold">
        <Button
          icon={<BoldOutlined />}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
      </Tooltip>
      <Tooltip title="Italic">
        <Button
          icon={<ItalicOutlined />}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
      </Tooltip>
      <Tooltip title="Blockquote">
        <Button
          icon={<BlockOutlined />}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
      </Tooltip>
      <Tooltip title="Bullet List">
        <Button
          icon={<UnorderedListOutlined />}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        />
      </Tooltip>
      <Tooltip title="Ordered List">
        <Button
          icon={<OrderedListOutlined />}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        />
      </Tooltip>
      <Tooltip title="Link">
        <Button icon={<LinkOutlined />} onClick={setLink} />
      </Tooltip>
      <Tooltip title="Image">
        <Button icon={<PictureOutlined />} onClick={addImage} />
      </Tooltip>
      <Tooltip title="Insert Table">
        <Button icon={<TableOutlined />} onClick={insertTable} />
      </Tooltip>
      {/* <Tooltip title="Export PDF">
        <Button icon={<DownloadOutlined />} onClick={exportPDF} />
      </Tooltip> */}
      <Divider type="vertical" />
      {[1, 2, 3].map((level) => (
        <Button
          key={level}
          onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
        >
          H{level}
        </Button>
      ))}
      <Button onClick={() => editor.chain().focus().setParagraph().run()}>
        P
      </Button>
    </Space>
  );
};

const TiptapEditor = (props: any) => {
  const { editorContent, onChange } = props;

  const editor: any = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      Bold,
      Italic,
      Heading.configure({ levels: [1, 2, 3, 4, 5, 6] }),
      Paragraph,
      Blockquote,
      BulletList,
      OrderedList,
      ListItem,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      CharacterCount.configure({ limit: 10000 }),
    ],
    content: editorContent,
    autofocus: true,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML(); // or editor.getJSON()
      onChange(html);
    },
  });

  useEffect(() => {
    if (editor && editorContent) {
      editor.commands.setContent(editorContent);
    }
  }, [editorContent, editor]);

  return (
    <div className="border border-gray-200 p-2 rounded-md bg-slate-50">
      <BubbleMenu editor={editor} className="p-1 bg-white shadow-md border rounded-md">
        <Tooltip title="Bold">
          <Button
            type="text"
            icon={<BoldOutlined />}
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
        </Tooltip>
        <Tooltip title="Italic">
          <Button
            type="text"
            icon={<ItalicOutlined />}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
        </Tooltip>
        <button
          onClick={() => {
            const url = window.prompt("URL");
            if (url) {
              editor
                .chain()
                .focus()
                .extendMarkRange("link")
                .setLink({ href: url })
                .run();
            }
          }}
          className={editor?.isActive("link") ? "active" : ""}
        >
          Link
        </button>
      </BubbleMenu>
      <MenuBar editor={editor} />
      <div
        className="prose editor-output mt-2 bg-white"
        style={{
          border: "1px solid #ddd",
          padding: 16,
          borderRadius: 8,
          minHeight: 200,
        }}
      >
        <EditorContent className="max-h-80 overflow-scroll" editor={editor} />
      </div>
      <div style={{ marginTop: 8 }}>
        <small>
          Words: {editor?.storage.characterCount.words()} | Characters:{" "}
          {editor?.storage.characterCount.characters()}
        </small>
      </div>
    </div>
  );
};

export default TiptapEditor;
