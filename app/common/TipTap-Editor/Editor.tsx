import React, { forwardRef, useImperativeHandle, useState } from "react";
import { ChromePicker, ColorResult } from "react-color";
import { useEditor, EditorContent, BubbleMenu } from "@tiptap/react";
import ImageResize from "tiptap-extension-resize-image";
import Color from "@tiptap/extension-color";
import CharacterCount from "@tiptap/extension-character-count";
import DragHandle from "@tiptap/extension-drag-handle-react";
import TableHeader from "@tiptap/extension-table-header";
import OrderedList from "@tiptap/extension-ordered-list";
import BulletList from "@tiptap/extension-bullet-list";
import FontFamily from "@tiptap/extension-font-family";
import Blockquote from "@tiptap/extension-blockquote";
import TextAlign from "@tiptap/extension-text-align";
import TextStyle from "@tiptap/extension-text-style";
import Paragraph from "@tiptap/extension-paragraph";
import Underline from "@tiptap/extension-underline";
import TableRow from "@tiptap/extension-table-row";
import ListItem from "@tiptap/extension-list-item";
import Heading from "@tiptap/extension-heading";
import Italic from "@tiptap/extension-italic";
import Strike from "@tiptap/extension-strike";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Bold from "@tiptap/extension-bold";
import {
  BoldOutlined,
  ItalicOutlined,
  BlockOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  AlignLeftOutlined,
  AlignCenterOutlined,
  AlignRightOutlined,
  StrikethroughOutlined,
  UnderlineOutlined,
  BorderOuterOutlined,
  ColumnHeightOutlined,
  MinusSquareOutlined,
  ColumnWidthOutlined,
  DeleteOutlined,
  HighlightOutlined,
  EditOutlined,
  MergeCellsOutlined,
  SplitCellsOutlined,
} from "@ant-design/icons";
import { CustomHighlight } from "./extensions/Highlight";
import {
  Button,
  Divider,
  Tooltip,
  Space,
  Modal,
  Input,
  Upload,
  message,
  Select,
  Dropdown,
} from "antd";
import { MenuAlt4Icon, UploadIcon } from "@heroicons/react/outline";
import { nanoid } from "nanoid";

import blobService from "../../services/blob.service";
import TableInsertPopup from "./Table/Table";
import TableAlignmentButtons from "./Table/TableAlignments";
import CustomTable from "./extensions/TableExtension";
import CustomTableCell from "./extensions/TableCellExtension";
import { Columns, Column } from "./extensions/ColumnsExtension";

import "antd/dist/antd.css";

const MenuBar = ({ editor }: any) => {
  if (!editor) return null;

  const can = (action: string) => editor.can().chain().focus()[action]().run();

  const run = (action: string) => {
    if (can(action)) {
      editor.chain().focus()[action]().run();
    } else {
      message.warning(`Cannot perform ${action} here.`);
    }
  };

  return (
    <>
      <Space wrap size={[6, 6]}>
        <div className="font-semibold italic">Table:</div>
        <TableInsertPopup editor={editor} />
        <Space wrap>
          <Tooltip title="Toggle Header Row">
            <Button
              icon={<BorderOuterOutlined />}
              onClick={() => run("toggleHeaderRow")}
            />
          </Tooltip>
          <Tooltip title="Merge Cell">
            <Button
              icon={<MergeCellsOutlined />}
              onClick={() => run("mergeCells")}
            />
          </Tooltip>
          <Tooltip title="Split Cell">
            <Button
              icon={<SplitCellsOutlined />}
              onClick={() => run("splitCell")}
            />
          </Tooltip>

          <Tooltip title="Add Row Below">
            <Button
              icon={<ColumnHeightOutlined />}
              onClick={() => run("addRowAfter")}
            />
          </Tooltip>

          <Tooltip title="Delete Row">
            <Button
              icon={<MinusSquareOutlined />}
              onClick={() => run("deleteRow")}
            />
          </Tooltip>

          <Tooltip title="Add Column After">
            <Button
              icon={<ColumnWidthOutlined />}
              onClick={() => run("addColumnAfter")}
            />
          </Tooltip>

          <Tooltip title="Delete Column">
            <Button
              icon={<MinusSquareOutlined />}
              onClick={() => run("deleteColumn")}
            />
          </Tooltip>

          <Tooltip title="Delete Table">
            <Button
              danger
              icon={<DeleteOutlined />}
              onClick={() => run("deleteTable")}
            />
          </Tooltip>
        </Space>
        <Divider type="vertical" />
        <TableAlignmentButtons editor={editor} />
      </Space>
      <div className="flex items-center gap-2">
        <div className="font-semibold italic">Typography:</div>
        {[1, 2, 3, 4, 5, 6].map((level) => (
          <Button
            key={level}
            className="rounded-md p-2 text-xs"
            onClick={() =>
              editor.chain().focus().toggleHeading({ level }).run()
            }
          >
            H{level}
          </Button>
        ))}
        <Button
          className="rounded-md p-2 text-xs"
          onClick={() => editor.chain().focus().setParagraph().run()}
        >
          P
        </Button>
        <Tooltip title="Bullet List">
          <Button
            icon={<UnorderedListOutlined />}
            className="rounded-md"
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          />
        </Tooltip>
        <Tooltip title="Ordered List">
          <Button
            icon={<OrderedListOutlined />}
            className="rounded-md"
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          />
        </Tooltip>
      </div>
    </>
  );
};

const UploadImageButton = ({ editor }: any) => {
  const beforeUpload = async (file: any) => {
    if (!file.type.startsWith("image/")) {
      message.error("Only image files are allowed!");
      return Upload.LIST_IGNORE;
    }

    try {
      const formData = new FormData();
      formData.append("file", file);
      const photoid = nanoid();
      const data = {
        photoid: photoid,
        thumbnailWidth: 65,
        thumbnailHeight: 65,
        file: formData,
      };

      const response = await blobService.uploadBlob(data);

      const imageUrl = response?.data?.data?.blobUrl;
      editor.chain().focus().setImage({ src: imageUrl }).run();
      message.success("Image uploaded and inserted!");
    } catch (err) {
      console.error("Upload failed:", err);
      message.error("Image upload failed.");
    }
    return Upload.LIST_IGNORE;
  };

  return (
    <Upload accept="image/*" showUploadList={false} beforeUpload={beforeUpload}>
      <Button
        className="rounded-md bg-indigo-500 text-white font-semibold border-none flex items-center gap-1"
        icon={<UploadIcon width={20} height={20} />}
      >
        Upload Image
      </Button>
    </Upload>
  );
};

const EditorToolbar = ({ editor }: any) => {
  const [color, setColor] = useState<string>("#000000");
  const [textColor, setTextColor] = useState("#000000");

  if (!editor) return null;

  const handleChangeComplete = (newColor: ColorResult) => {
    const hex = newColor.hex;
    setColor(hex);
    editor.chain().focus().setMark("highlight", { color: hex }).run();
  };

  const handleTextColorChange = (newColor: ColorResult) => {
    const hex = newColor.hex;
    setTextColor(hex);
    editor.chain().focus().setColor(hex).run();
  };

  const highlightMenu = (
    <div className="p-2 bg-white border rounded shadow-md">
      <ChromePicker color={color} onChangeComplete={handleChangeComplete} />
      <Button
        block
        size="small"
        className="mt-2"
        onClick={() => editor.chain().focus().unsetMark("highlight").run()}
      >
        Remove Highlight
      </Button>
    </div>
  );

  const textColorMenu = (
    <div className="p-2 bg-white border rounded shadow-md">
      <ChromePicker
        color={textColor}
        onChangeComplete={handleTextColorChange}
      />
      <Button
        block
        size="small"
        className="mt-2"
        onClick={() => editor.chain().focus().unsetMark("textStyle").run()}
      >
        Remove Text Color
      </Button>
    </div>
  );

  const insertColumns = (count: number) => {
    if (!editor) return;

    const children = Array.from({ length: count }).map(() => ({
      type: "column",
      attrs: { class: "tiptap-column" },
      content: [{ type: "paragraph" }],
    }));

    editor
      .chain()
      .focus()
      .insertContent({
        type: "columns",
        attrs: { count, class: `tiptap-columns tiptap-columns-${count}` },
        content: children,
      })
      .run();
  };

  return (
    <div className="flex justify-start items-center gap-2 py-2">
      <div className="italic font-semibold">Font Styles:</div>
      <Select
        defaultValue="Arial"
        style={{ width: 140 }}
        onChange={(val) => editor.chain().focus().setFontFamily(val).run()}
        options={[
          { value: "Arial", label: "Arial" },
          { value: "Georgia", label: "Georgia" },
          { value: "Courier New", label: "Courier New" },
          { value: "Times New Roman", label: "Times New Roman" },
        ]}
      />
      <Tooltip title="Bold">
        <Button
          icon={<BoldOutlined />}
          className="rounded-md"
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
      </Tooltip>
      <Tooltip title="Italic">
        <Button
          icon={<ItalicOutlined />}
          className="rounded-md"
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
      </Tooltip>
      <Tooltip title="Blockquote">
        <Button
          icon={<BlockOutlined />}
          className="rounded-md"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        />
      </Tooltip>
      <Tooltip title="Underline">
        <Button
          icon={<UnderlineOutlined />}
          className="rounded-md"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        />
      </Tooltip>
      <Tooltip title="Strike-through">
        <Button
          className="rounded-md"
          icon={<StrikethroughOutlined />}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        />
      </Tooltip>
      <Dropdown
        dropdownRender={() => textColorMenu}
        trigger={["click"]}
        placement="bottom"
      >
        <Tooltip title="Text Color">
          <Button className="rounded-md" icon={<EditOutlined />}></Button>
        </Tooltip>
      </Dropdown>
      <Dropdown
        dropdownRender={() => highlightMenu}
        trigger={["click"]}
        placement="bottom"
      >
        <Tooltip title="Text Highlight">
          <Button className="rounded-md" icon={<HighlightOutlined />}></Button>
        </Tooltip>
      </Dropdown>

      <Tooltip title="Insert 2 Columns">
        <Button className="rounded-md" onClick={() => insertColumns(2)}>
          2 Col
        </Button>
      </Tooltip>
      <Tooltip title="Insert 3 Columns">
        <Button className="rounded-md" onClick={() => insertColumns(3)}>
          3 Col
        </Button>
      </Tooltip>
    </div>
  );
};

const TiptapEditor = forwardRef((props: any, ref) => {
  const { mode } = props;
  const [htmlInput, setHtmlInput] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const showHtmlModal = () => setIsModalOpen(true);
  const handleHtmlInsert = () => {
    if (editor && htmlInput.trim()) {
      editor.commands.setContent(htmlInput, "html");
    }
    setIsModalOpen(false);
    setHtmlInput("");
  };

  const editor: any = useEditor({
    extensions: [
      StarterKit.configure({
        bulletList: false,
        orderedList: false,
        listItem: false,
      }),
      Columns,
      Column,
      ImageResize,
      TextStyle,
      Color.configure({ types: ["textStyle"] }),
      CustomHighlight,
      TextStyle.extend({
        addAttributes() {
          return {
            fontSize: {
              default: null,
              parseHTML: (element) => element.style.fontSize || null,
              renderHTML: (attributes) => {
                if (!attributes.fontSize) {
                  return {};
                }
                return {
                  style: `font-size: ${attributes.fontSize}`,
                };
              },
            },
          };
        },
      }),
      FontFamily.configure({
        types: ["textStyle"],
      }),
      Underline,
      Strike,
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
      // ResizableImage,
      CustomTable,
      TableRow,
      CustomTableCell,
      TableHeader,
      CharacterCount.configure({ limit: 10000 }),
    ],
    content: "",
    autofocus: true,
    editable: mode !== "view",
  });

  useImperativeHandle(
    ref,
    () => ({
      getHTML: () => editor?.getHTML(),
      setContent: (content: any) =>
        editor?.commands.setContent(content, {
          parseOptions: { preserveWhitespace: "full" },
        }),
    }),
    [editor]
  );

  return (
    <div
      className="border border-gray-200 rounded-md bg-slate-50 flex flex-col"
      style={{ width: "800px", height: "580px" }}
    >
      <div className="bg-blue-50 flex flex-col gap-2 border-b border-gray-200 flex-shrink-0 top-radius">
        <BubbleMenu
          editor={editor}
          className="p-1 bg-white shadow-md border rounded-md flex gap-1"
        >
          <Select
            defaultValue="16px"
            style={{ width: 90 }}
            onChange={(val: any) => {
              editor
                .chain()
                .focus()
                .setMark("textStyle", { fontSize: val })
                .run();
            }}
            options={[
              { value: "12px", label: "12px" },
              { value: "14px", label: "14px" },
              { value: "16px", label: "16px" },
              { value: "18px", label: "18px" },
              { value: "24px", label: "24px" },
            ]}
          />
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
          <Tooltip title="Align Left">
            <Button
              type="text"
              icon={<AlignLeftOutlined />}
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
            />
          </Tooltip>

          <Tooltip title="Align Center">
            <Button
              type="text"
              icon={<AlignCenterOutlined />}
              onClick={() =>
                editor.chain().focus().setTextAlign("center").run()
              }
            />
          </Tooltip>

          <Tooltip title="Align Right">
            <Button
              type="text"
              icon={<AlignRightOutlined />}
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
            />
          </Tooltip>

          <Tooltip title="Justify">
            <Button
              type="text"
              icon={<MenuAlt4Icon width={20} height={20} />}
              onClick={() =>
                editor.chain().focus().setTextAlign("justify").run()
              }
            />
          </Tooltip>
        </BubbleMenu>
        <div className="flex flex-col items-start p-2 gap-2">
          <EditorToolbar editor={editor} />
          <MenuBar editor={editor} />
          <div className="flex items-center gap-4 pb-2">
            <div className="font-semibold italic">Miscellaneous:</div>
            <UploadImageButton editor={editor} />
            <Button
              type="primary"
              className="rounded-md bg-cyan-500 border-none font-semibold"
              onClick={showHtmlModal}
            >
              Paste HTML
            </Button>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div
        className="editor-output bg-white flex-1 overflow-auto p-4"
        style={{ borderRadius: 8 }}
      >
        <DragHandle className="drag-handle" editor={editor}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3.75 9h16.5m-16.5 6.75h16.5"
            />
          </svg>
        </DragHandle>

        <EditorContent editor={editor} />
      </div>

      {/* Word / character count */}
      <div className="p-2 flex-shrink-0 border-t border-gray-200 bg-blue-50 bottom-radius">
        <small>
          Words: {editor?.storage.characterCount.words()} | Characters:{" "}
          {editor?.storage.characterCount.characters()}
        </small>
      </div>

      {/* Modal for HTML Paste */}
      <Modal
        title="Paste HTML"
        open={isModalOpen}
        onOk={handleHtmlInsert}
        onCancel={() => setIsModalOpen(false)}
        okText="Insert"
        cancelText="Cancel"
      >
        <Input.TextArea
          rows={8}
          value={htmlInput}
          onChange={(e) => setHtmlInput(e.target.value)}
          placeholder="Paste raw HTML here..."
        />
      </Modal>
    </div>
  );
});

export default TiptapEditor;
