import { useEffect, useState } from "react";
import { supabase } from "./supabase-client";
import type { Session } from "@supabase/supabase-js";

export type Task = {
  id: number;
  title: string;
  description: string;
  created_at: string;
};

export default function TaskManager({ session }: { session: Session }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState({ title: "", description: "" });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const deleteTask = async (e: React.MouseEvent, id: number) => {
    e.preventDefault();
    await supabase.from("tasks").delete().eq("id", id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const { data } = await supabase
      .from("tasks")
      .insert({ ...newTask, email: session.user.email })
      .select()
      .single();

    if (data) setTasks((prev) => [...prev, data]);

    setNewTask({ title: "", description: "" });
  };

  useEffect(() => {
    const fetchTasks = async () => {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .order("created_at", { ascending: true });

      setTasks(data || []);
    };

    fetchTasks();
  }, []);

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  const saveEdit = async () => {
    if (editingId === null) return;

    await supabase
      .from("tasks")
      .update({ title: editTitle, description: editDescription })
      .eq("id", editingId);

    setTasks((prev) =>
      prev.map((t) =>
        t.id === editingId
          ? { ...t, title: editTitle, description: editDescription }
          : t,
      ),
    );

    setEditingId(null);
  };

useEffect(() => {
  if (!session) return;

  const channel = supabase.channel("tasks-table-updates");

  channel
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "tasks" },
      (payload) => {
        const newTask = payload.new as Task;
        setTasks(prev => {
          if (prev.find(t => t.id === newTask.id)) return prev;
          return [...prev, newTask];
        });
      }
    )
    .on(
      "postgres_changes",
      { event: "UPDATE", schema: "public", table: "tasks" },
      (payload) => {
        const updatedTask = payload.new as Task;
        setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, [session]);



  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 flex justify-center">
      <div className="w-full max-w-2xl bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-bold text-center mb-6 text-[#093474]">
          Task Manager
        </h1>

        {/* Add Task */}
        <form onSubmit={handleSubmit} className="space-y-3 mb-6">
          <input
            placeholder="Task title"
            value={newTask.title}
            onChange={(e) =>
              setNewTask((p) => ({ ...p, title: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <input
            placeholder="Task description"
            value={newTask.description}
            onChange={(e) =>
              setNewTask((p) => ({ ...p, description: e.target.value }))
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />

          <button
            type="submit"
            className="w-full bg-[#0078FF] text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            Add Task
          </button>
        </form>

        {/* Task List */}
        <div className="space-y-3">
          {tasks.length === 0 && (
            <p className="text-center text-[#093474]">No tasks yet.</p>
          )}

          {tasks.map((task) => (
            <div
              key={task.id}
              className="border border-gray-200 rounded-xl p-4"
            >
              {editingId === task.id ? (
                <>
                  <div className="space-y-2">
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                    <input
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                    />
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={saveEdit}
                      className="bg-indigo-600 text-white px-3 py-1.5 rounded-lg hover:bg-indigo-700"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="bg-gray-200 px-3 py-1.5 rounded-lg hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <h3 className="font-semibold text-[#093474]">{task.title}</h3>
                  <p className="text-sm text-[#093474] mt-1">
                    {task.description}
                  </p>

                  <div className="flex gap-2 mt-3 items-center justify-center">
                    <button
                      onClick={() => startEdit(task)}
                      className="bg-gray-200 px-3 py-1.5 text-[#093474] rounded-lg hover:bg-gray-300"
                    >
                      Edit
                    </button>

                    <button
                      onClick={(e) => deleteTask(e, task.id)}
                      className="bg-[#F0055A] text-white px-3 py-1.5 rounded-lg hover:bg-red-200"
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
