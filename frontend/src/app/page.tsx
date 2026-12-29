"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Plus,
  Search,
  Users,
  Clock3,
  LayoutGrid,
  Settings,
  Upload,
} from "lucide-react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

type Document = {
  id: number;
  title: string;
  content: string;
  owner_name: string;
  permission: string;
  updated_at: string;
};

export default function Home() {
  const router = useRouter();
  const [userId, setUserId] = useState(1);
  const [userReady, setUserReady] = useState(false);
  const [owned, setOwned] = useState<Document[]>([]);
  const [shared, setShared] = useState<Document[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/documents`, {
        headers: { "X-User-Id": String(userId) },
      });

      if (!response.ok) throw new Error("Unable to load documents");

      const data = await response.json();
      setOwned(data.owned);
      setShared(data.shared);
    } catch {
      setError("Cannot connect to backend. Check that FastAPI is running.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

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

  useEffect(() => {
    if (!userReady) return;

    const timer = window.setTimeout(() => {
      localStorage.setItem("ajaia_user_id", String(userId));
      void loadDocuments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [userId, userReady, loadDocuments]);

  async function createDocument() {
    try {
      const response = await fetch(`${API}/documents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-User-Id": String(userId),
        },
        body: JSON.stringify({
          title: "Untitled document",
          content: "",
        }),
      });

      if (!response.ok) throw new Error("Creation failed");

      const doc = await response.json();
      router.push(`/editor/${doc.id}`);
    } catch {
      setError("Could not create document. Please try again.");
    }
  }


  async function uploadDocument(file: File) {
    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API}/documents/upload`, {
        method: "POST",
        headers: { "X-User-Id": String(userId) },
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Upload failed");
      }

      const doc = await response.json();
      router.push(`/editor/${doc.id}`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not upload document."
      );
    } finally {
      setUploading(false);
    }
  }
  const filterDocs = (docs: Document[]) =>
    docs.filter((doc) =>
      doc.title.toLowerCase().includes(search.toLowerCase())
    );

  return (
    <main className="min-h-screen bg-[#f8f9fc] text-slate-800">
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <FileText size={23} />
          </div>
          <span className="text-xl font-bold">Ajaia Docs</span>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">
          Workspace
        </p>
        <div className="mb-2 flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-semibold text-indigo-700">
          <LayoutGrid size={19} /> My Documents
        </div>
        <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-500">
          <Users size={19} /> Shared with me
        </div>

        <div className="absolute bottom-7 left-6 flex items-center gap-3 text-slate-500">
          <Settings size={19} /> Settings
        </div>
      </aside>

      <section className="md:ml-64">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5 md:px-10">
          <div>
            <h1 className="text-xl font-bold">My Workspace</h1>
            <p className="text-sm text-slate-500">
              Manage your documents in one place.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={userId}
              onChange={(e) => {
                const nextUserId = Number(e.target.value);
                localStorage.setItem("ajaia_user_id", String(nextUserId));
                setUserId(nextUserId);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value={1}>Raghava</option>
              <option value={2}>Priya</option>
              <option value={3}>Rahul</option>
            </select>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload document"}
              <input
                type="file"
                accept=".txt,.md"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) uploadDocument(file);
                  e.target.value = "";
                }}
              />
            </label>

            <button
              onClick={createDocument}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus size={18} /> New document
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl p-6 md:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">
                Your documents
              </h2>
              <p className="mt-2 text-slate-500">
                Create, manage and collaborate on your work.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3">
              <Search size={18} className="text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="w-44 text-sm outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading documents...
            </p>
          ) : (
            <>
              <div className="mb-10">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Owned by me</h3>
                  <span className="text-sm text-slate-400">
                    {filterDocs(owned).length} documents
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filterDocs(owned).map((doc) => (
                    <a
                      key={doc.id}
                      href={`/editor/${doc.id}`}
                      className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-lg"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                          <FileText size={23} />
                        </div>
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs text-green-700">
                          Owner
                        </span>
                      </div>
                      <h4 className="truncate font-semibold group-hover:text-indigo-600">
                        {doc.title}
                      </h4>
                      <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                        {doc.content || "No content yet. Start writing..."}
                      </p>
                      <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                        <Clock3 size={14} />
                        Updated {new Date(doc.updated_at).toLocaleDateString()}
                      </div>
                    </a>
                  ))}
                </div>

                {filterDocs(owned).length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center">
                    <FileText className="mx-auto mb-3 text-slate-400" size={30} />
                    <p className="font-medium">No documents found</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Create your first document to get started.
                    </p>
                  </div>
                )}
              </div>

              <div>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-bold">Shared with me</h3>
                  <span className="text-sm text-slate-400">
                    {filterDocs(shared).length} documents
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filterDocs(shared).map((doc) => (
                    <a
                      key={doc.id}
                      href={`/editor/${doc.id}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-300 hover:shadow-lg"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                          <Users size={23} />
                        </div>
                        <span className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700">
                          {doc.permission}
                        </span>
                      </div>
                      <h4 className="truncate font-semibold">{doc.title}</h4>
                      <p className="mt-2 text-sm text-slate-500">
                        Shared by {doc.owner_name}
                      </p>
                    </a>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
