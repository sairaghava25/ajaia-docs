
"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Share2,
  Clock,
  Users,
  Loader2,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type DocumentData = {
  id: number;
  title: string;
  content: string;
  owner_id: number;
  owner_name: string;
  permission: string;
};

type User = {
  id: number;
  name: string;
  email: string;
};

function DocumentEditorContent() {
  const params = useParams();
  const router = useRouter();
  const documentId = params.id as string;

  const [userId, setUserId] = useState(1);
  const [userReady, setUserReady] = useState(false);
  const [title, setTitle] = useState("Loading document...");
  const [permission, setPermission] = useState("owner");
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState("Loading...");
  const [shareOpen, setShareOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState("viewer");
  const [shareMessage, setShareMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const savedUser = localStorage.getItem("ajaia_user_id");
      if (savedUser && ["1", "2", "3"].includes(savedUser)) {
        setUserId(Number(savedUser));
      }
      setUserReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [StarterKit],
    content: "",
    editable: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[650px] max-w-none px-5 py-10 text-[16px] leading-8 text-slate-800 outline-none md:px-16",
      },
    },
    onUpdate: () => {
      setSaveStatus("Unsaved changes");
    },
  });

  const loadDocument = useCallback(async () => {
    try {
      const response = await fetch(`${API}/documents/${documentId}`, {
        headers: { "X-User-Id": String(userId) },
      });

      if (!response.ok) throw new Error("Could not load document");

      const data: DocumentData = await response.json();

      setTitle(data.title);
      setPermission(data.permission);

      editor?.commands.setContent(data.content || "", {
        emitUpdate: false,
      });

      editor?.setEditable(data.permission !== "viewer");
      setSaveStatus("All changes saved");
    } catch {
      setError("Unable to load document. Check your access and try again.");
    } finally {
      setLoading(false);
    }
  }, [documentId, editor, userId]);

  useEffect(() => {
    if (!editor || !userReady) return;

    const timer = window.setTimeout(() => {
      void loadDocument();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [editor, loadDocument, userReady]);

  // Auto-save content and title after the user pauses typing.
  useEffect(() => {
    if (!editor || loading || permission === "viewer") return;
    if (saveStatus !== "Unsaved changes") return;

    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`${API}/documents/${documentId}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "X-User-Id": String(userId),
          },
          body: JSON.stringify({
            title,
            content: editor.getHTML(),
          }),
        });

        if (!response.ok) throw new Error("Save failed");
        setSaveStatus("All changes saved");
      } catch {
        setSaveStatus("Save failed — please retry");
      }
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [editor, title, documentId, userId, loading, permission, saveStatus]);

  async function loadUsers() {
    try {
      const response = await fetch(`${API}/users`, {
        headers: { "X-User-Id": String(userId) },
      });
      if (!response.ok) throw new Error("Unable to load users");
      setUsers(await response.json());
    } catch {
      setShareMessage("Could not load users.");
    }
  }

  async function shareDocument() {
    setShareMessage("");

    try {
      const response = await fetch(
        `${API}/documents/${documentId}/share`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-Id": String(userId),
          },
          body: JSON.stringify({
            email: shareEmail,
            permission: sharePermission,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Sharing failed");
      }

      setShareMessage("Document shared successfully!");
      setShareEmail("");
    } catch (err) {
      setShareMessage(
        err instanceof Error ? err.message : "Sharing failed"
      );
    }
  }

  function runCommand(command: () => void) {
    if (!editor) return;
    command();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 text-slate-500">
        <Loader2 className="animate-spin" />
        Loading editor...
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-20 max-w-lg rounded-2xl bg-white p-8 text-center shadow">
        <p className="mb-5 text-red-600">{error}</p>
        <button
          onClick={() => router.push("/")}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-white"
        >
          Back to dashboard
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f6fa]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="rounded-lg p-2 hover:bg-slate-100"
              title="Back to dashboard"
            >
              <ArrowLeft size={20} />
            </button>

            <div className="rounded-lg bg-indigo-600 p-2 text-white">
              <Users size={19} />
            </div>

            <div className="min-w-0">
              <input
                value={title}
                disabled={permission === "viewer"}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setSaveStatus("Unsaved changes");
                }}
                className="w-full max-w-[260px] truncate bg-transparent font-semibold outline-none focus:border-b focus:border-indigo-500"
              />
              <p className="flex items-center gap-1 text-xs text-slate-400">
                <Clock size={12} /> {saveStatus}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={userId}
              onChange={(e) => {
                const nextUserId = Number(e.target.value);
                localStorage.setItem("ajaia_user_id", String(nextUserId));
                setUserId(nextUserId);
                setLoading(true);
                setError("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value={1}>Raghava</option>
              <option value={2}>Priya</option>
              <option value={3}>Rahul</option>
            </select>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs capitalize text-slate-600">
              {permission}
            </span>

            {permission === "owner" && (
              <button
                onClick={() => {
                  setShareOpen(true);
                  loadUsers();
                }}
                className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                <Share2 size={16} /> Share
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 border-t border-slate-100 px-5 py-2">
          <ToolbarButton
            icon={<Bold size={17} />}
            active={editor?.isActive("bold") || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleBold().run())}
          />
          <ToolbarButton
            icon={<Italic size={17} />}
            active={editor?.isActive("italic") || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleItalic().run())}
          />
          <ToolbarButton
            icon={<UnderlineIcon size={17} />}
            active={editor?.isActive("underline") || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleUnderline().run())}
          />

          <div className="mx-2 h-6 w-px bg-slate-200" />

          <ToolbarButton
            icon={<Heading1 size={18} />}
            active={editor?.isActive("heading", { level: 1 }) || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleHeading({ level: 1 }).run())}
          />
          <ToolbarButton
            icon={<Heading2 size={18} />}
            active={editor?.isActive("heading", { level: 2 }) || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleHeading({ level: 2 }).run())}
          />
          <ToolbarButton
            icon={<List size={18} />}
            active={editor?.isActive("bulletList") || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleBulletList().run())}
          />
          <ToolbarButton
            icon={<ListOrdered size={18} />}
            active={editor?.isActive("orderedList") || false}
            onClick={() => runCommand(() => editor?.chain().focus().toggleOrderedList().run())}
          />
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-8 md:px-10">
        <div className="min-h-[750px] rounded-xl border border-slate-200 bg-white shadow-sm">
          <EditorContent editor={editor} />
        </div>
        <p className="mt-4 text-center text-xs text-slate-400">
          Ajaia Docs · Your work is saved automatically
        </p>
      </section>

      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold">Share document</h2>
              <button
                onClick={() => setShareOpen(false)}
                className="text-2xl text-slate-400 hover:text-slate-700"
              >
                ×
              </button>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              Invite another workspace member to collaborate.
            </p>

            <label className="mb-2 block text-sm font-medium">
              Select user
            </label>
            <select
              value={shareEmail}
              onChange={(e) => setShareEmail(e.target.value)}
              className="mb-4 w-full rounded-lg border border-slate-200 p-3 text-sm"
            >
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.email}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>

            <label className="mb-2 block text-sm font-medium">
              Permission
            </label>
            <select
              value={sharePermission}
              onChange={(e) => setSharePermission(e.target.value)}
              className="mb-5 w-full rounded-lg border border-slate-200 p-3 text-sm"
            >
              <option value="viewer">Viewer — Can read</option>
              <option value="editor">Editor — Can edit</option>
            </select>

            <button
              disabled={!shareEmail}
              onClick={shareDocument}
              className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Share document
            </button>

            {shareMessage && (
              <p className="mt-4 text-center text-sm text-indigo-600">
                {shareMessage}
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function ToolbarButton({
  icon,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`rounded-lg p-2 transition ${
        active
          ? "bg-indigo-100 text-indigo-700"
          : "text-slate-600 hover:bg-slate-100"
      }`}
    >
      {icon}
    </button>
  );
}



export default function DocumentEditor() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center text-slate-500">
          Loading document editor...
        </div>
      }
    >
      <DocumentEditorContent />
    </Suspense>
  );
}





