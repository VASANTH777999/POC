import { useState, useEffect, useRef, useMemo, forwardRef, useImperativeHandle } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  DecoupledEditor,
  Alignment,
  Autoformat,
  AutoImage,
  AutoLink,
  Autosave,
  BalloonToolbar,
  Bold,
  Code,
  Emoji,
  Essentials,
  FindAndReplace,
  FontBackgroundColor,
  FontColor,
  FontFamily,
  FontSize,
  Fullscreen,
  GeneralHtmlSupport,
  Heading,
  Highlight,
  HorizontalLine,
  ImageBlock,
  ImageCaption,
  ImageEditing,
  ImageInline,
  ImageInsert,
  ImageInsertViaUrl,
  ImageResize,
  ImageStyle,
  ImageTextAlternative,
  ImageToolbar,
  ImageUpload,
  ImageUtils,
  Indent,
  IndentBlock,
  Italic,
  Link,
  LinkImage,
  List,
  ListProperties,
  Mention,
  PageBreak,
  Paragraph,
  PasteFromOffice,
  RemoveFormat,
  SimpleUploadAdapter,
  SpecialCharacters,
  SpecialCharactersArrows,
  SpecialCharactersCurrency,
  SpecialCharactersEssentials,
  SpecialCharactersLatin,
  SpecialCharactersMathematical,
  SpecialCharactersText,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TableCaption,
  TableCellProperties,
  TableColumnResize,
  TableLayout,
  TableProperties,
  TableToolbar,
  TextTransformation,
  TodoList,
  Underline,
  WordCount,
} from "ckeditor5";

import "ckeditor5/ckeditor5.css";

import "../styles/custom-ckeditor.css";

/**
 * Create a free account with a trial: https://portal.ckeditor.com/checkout?plan=free
 */
const LICENSE_KEY = "GPL"; // or <YOUR_LICENSE_KEY>.

const CustomCKEditor = forwardRef(({ data, onChange, onHighlightFocus }: any, ref) => {
  const editorContainerRef = useRef<any>(null);
  const editorMenuBarRef = useRef<any>(null);
  const editorToolbarRef = useRef<any>(null);
  const editorRef = useRef<any>(null);
  const editorInstanceRef = useRef<any>(null);
  const editorWordCountRef = useRef<any>(null);
  const [isLayoutReady, setIsLayoutReady] = useState(false);

  // Use a ref to store the latest onHighlightFocus callback to avoid closure issues in the static event listener
  const onHighlightFocusRef = useRef(onHighlightFocus);
  useEffect(() => {
    onHighlightFocusRef.current = onHighlightFocus;
  }, [onHighlightFocus]);

  // Expose undo/redo methods to parent component
  useImperativeHandle(ref, () => ({
    undo: () => {
      if (editorInstanceRef.current) {
        editorInstanceRef.current.execute('undo');
      }
    },
    redo: () => {
      if (editorInstanceRef.current) {
        editorInstanceRef.current.execute('redo');
      }
    },
    editor: editorInstanceRef.current,
    focusHighlight: (id: string) => {
      // Use the editor's editable element for reliable DOM lookup
      if (editorInstanceRef.current) {
        const editableElement = editorInstanceRef.current.ui.getEditableElement();
        if (editableElement) {
          const span = editableElement.querySelector(`span[data-id="${id}"]`);
          if (span) {
            span.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Optional: add a temporary 'active' class for visual feedback
            span.classList.add('focused');
            setTimeout(() => span.classList.remove('focused'), 2000);
          }
        }
      }
    }
  }));

  const handleEditorClick = (event: any) => {
    // Check if the click was on or inside an element with data-id
    const target = event.target.closest('[data-id]');
    if (target && onHighlightFocusRef.current) {
      const id = target.getAttribute('data-id');
      if (id) {
        onHighlightFocusRef.current(id);
      }
    }
  };

  useEffect(() => {
    setIsLayoutReady(true);

    const container = editorContainerRef.current;
    if (container) {
      container.addEventListener('click', handleEditorClick as any);
    }

    return () => {
      setIsLayoutReady(false);
      if (container) {
        container.removeEventListener('click', handleEditorClick as any);
      }
    };
  }, []);

  const { editorConfig } = useMemo(() => {
    if (!isLayoutReady) {
      return {};
    }

    return {
      editorConfig: {
        toolbar: {
          items: [
            "undo",
            "redo",
            "bold",
            "italic",
            "underline",
            "strikethrough",
            "|",
            "link",
            "fontColor",
            "|",
            "alignment",
            "|",
            "bulletedList",
            "numberedList",
            "|",
          ],
          shouldNotGroupWhenFull: true,
        },
        plugins: [
          Alignment,
          Autoformat,
          AutoImage,
          AutoLink,
          Autosave,
          BalloonToolbar,
          Bold,
          Code,
          Emoji,
          Essentials,
          FindAndReplace,
          FontBackgroundColor,
          FontColor,
          FontFamily,
          FontSize,
          Fullscreen,
          GeneralHtmlSupport,
          Heading,
          Highlight,
          HorizontalLine,
          ImageBlock,
          ImageCaption,
          ImageEditing,
          ImageInline,
          ImageInsert,
          ImageInsertViaUrl,
          ImageResize,
          ImageStyle,
          ImageTextAlternative,
          ImageToolbar,
          ImageUpload,
          ImageUtils,
          Indent,
          IndentBlock,
          Italic,
          Link,
          LinkImage,
          List,
          ListProperties,
          Mention,
          PageBreak,
          Paragraph,
          PasteFromOffice,
          RemoveFormat,
          SimpleUploadAdapter,
          SpecialCharacters,
          SpecialCharactersArrows,
          SpecialCharactersCurrency,
          SpecialCharactersEssentials,
          SpecialCharactersLatin,
          SpecialCharactersMathematical,
          SpecialCharactersText,
          Strikethrough,
          Subscript,
          Superscript,
          Table,
          TableCaption,
          TableCellProperties,
          TableColumnResize,
          TableLayout,
          TableProperties,
          TableToolbar,
          TextTransformation,
          TodoList,
          Underline,
          WordCount,
        ],
        balloonToolbar: [
          "bold",
          "italic",
          "|",
          "link",
          "insertImage",
          "|",
          "bulletedList",
          "numberedList",
        ],
        htmlSupport: {
          allow: [
            {
              name: "img",
              attributes: {
                src: /.*/,
                alt: true,
                title: true,
                style: true,
                width: true,
                height: true,
              },
              styles: true,
            },
            {
              name: /.*/,
              attributes: true,
              classes: true,
              styles: true,
            },
          ],
        },
        generalHtmlSupport: {
          allow: [
            {
              name: "table",
              attributes: true,
              classes: true,
              styles: true,
            },
            {
              name: "thead",
              attributes: true,
            },
            {
              name: "tbody",
              attributes: true,
            },
            {
              name: "tr",
              attributes: true,
            },
            {
              name: "th",
              attributes: true,
              styles: true,
              classes: true,
            },
            {
              name: "td",
              attributes: true,
              styles: true,
              classes: true,
            },
            {
              name: "img",
              attributes: ["src", "alt", "title", "width", "height", "style"],
            },
            {
              name: "p",
              attributes: ["style"],
            },
            {
              name: "span",
              attributes: ["style", "data-id"],
              classes: true,
            },
            {
              name: "div",
              attributes: ["style"],
              classes: true,
            },
            {
              name: "strong",
              attributes: ["style"],
            },
            {
              name: "em",
              attributes: ["style"],
            },
            {
              name: "ul",
              attributes: ["style"],
            },
            {
              name: "ol",
              attributes: ["style"],
            },
            {
              name: "li",
              attributes: ["style"],
            },
          ],
        },
        fontFamily: {
          supportAllValues: true,
        },
        fontSize: {
          options: [10, 12, 14, "default", 18, 20, 22],
          supportAllValues: true,
        },
        fullscreen: {
          onEnterCallback: (container: any) =>
            container.classList.add(
              "editor-container",
              "editor-container_document-editor",
              "editor-container_include-word-count",
              "editor-container_include-fullscreen",
              "main-container"
            ),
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
        image: {
          toolbar: [
            "toggleImageCaption",
            "imageTextAlternative",
            "|",
            "imageStyle:inline",
            "imageStyle:wrapText",
            "imageStyle:breakText",
            "|",
            "resizeImage",
          ],
        },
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
        list: {
          properties: {
            styles: true,
            startIndex: true,
            reversed: true,
          },
        },
        mention: {
          feeds: [
            {
              marker: "@",
              feed: [
                /* See: https://ckeditor.com/docs/ckeditor5/latest/features/mentions.html */
              ],
            },
          ],
        },
        wordCount: {
          displayCharacters: false,
        },
        placeholder: "Type or paste your content here!",
        table: {
          contentToolbar: [
            "tableColumn",
            "tableRow",
            "mergeTableCells",
            "tableProperties",
            "tableCellProperties",
          ],
        },
      },
    };
  }, [isLayoutReady]);

  return (
    <div className="main-container">
      <div
        className="editor-container editor-container_document-editor editor-container_include-word-count editor-container_include-fullscreen"
        ref={editorContainerRef}
      >
        <div
          className="editor-container__menu-bar"
          ref={editorMenuBarRef}
        ></div>

        <div className="editor-container__editor-wrapper">
          <div className="editor-container__editor">
            <div ref={editorRef}>
              {editorConfig && (
                <CKEditor
                  editor={DecoupledEditor}
                  config={editorConfig as any}
                  data={data}
                  onChange={onChange}
                  onReady={(editor) => {
                    editorInstanceRef.current = editor;
                    const wordCount = editor.plugins.get("WordCount");
                    if (editorWordCountRef.current) {
                      editorWordCountRef.current.appendChild(
                        wordCount.wordCountContainer
                      );
                    }
                    if (editorToolbarRef.current && editor.ui.view.toolbar) {
                      editorToolbarRef.current.appendChild(
                        editor.ui.view.toolbar.element as HTMLElement
                      );
                    }
                    if (editorMenuBarRef.current && editor.ui.view.menuBarView) {
                      editorMenuBarRef.current.appendChild(
                        editor.ui.view.menuBarView.element as HTMLElement
                      );
                    }
                  }}
                  onAfterDestroy={() => {
                    if (editorWordCountRef.current) {
                      Array.from(editorWordCountRef.current.children).forEach(
                        (child: any) => child.remove()
                      );
                    }
                    if (editorToolbarRef.current) {
                      Array.from(editorToolbarRef.current.children).forEach(
                        (child: any) => child.remove()
                      );
                    }
                    if (editorMenuBarRef.current) {
                      Array.from(editorMenuBarRef.current.children).forEach(
                        (child: any) => child.remove()
                      );
                    }
                  }}
                />
              )}
            </div>

            {/* Floating Toolbar Container */}
            <div className="floating-toolbar-container">
              <div className="editor-container__toolbar" ref={editorToolbarRef}></div>
              <div className="toolbar-divider" />
              <div className="editor_container__word-count" ref={editorWordCountRef}></div>
              <div className="toolbar-divider" />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
});

export default CustomCKEditor;
