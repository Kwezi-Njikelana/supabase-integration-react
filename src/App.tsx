import { useEffect, useState } from "react";
import "./App.css";
import TaskManager from "./TaskManager";
import SignIn from "./SignIn";
import { supabase } from "./supabase-client";

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSession = async () => {
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    fetchSession();

    const {data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();

    }
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  const logout = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

 return (
  <div className="min-h-screen bg-gray-50">
    {session ? (
      <>
      
        <div className="flex justify-end px-6 py-4">
          <button
            onClick={logout}
            className="bg-[#0078FF] text-white px-4 py-2 rounded-lg font-semibold shadow-sm hover:bg-indigo-700 transition"
          >
            Log Out
          </button>
        </div>

        <div className="flex justify-center px-4">
          <TaskManager session={session} />
        </div>
      </>
    ) : (
      <SignIn />
    )}
  </div>
);

}
