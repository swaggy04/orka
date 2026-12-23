import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Bot,
  Calculator,
  CalendarDays,
  Check,
  FileText,
  Globe,
  LoaderCircle,
  Mail,
  MessageSquare,
  Plus,
  RefreshCw,
  Terminal,
  Trash2,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { deleteAgent, getAllAgents } from "@/features/agent";
import { useDispatch, useSelector } from "react-redux";
import { setAgents, setAgentsLoading, setDelete, setSelectedAgent } from "@/redux/agentSlice";

const TOOL_ICONS = {
  "Web Search": Globe,
  Calculator: Calculator,
  "Send Email": Mail,
  Calendar: CalendarDays,
  "Read Files": FileText,
  "Code Runner": Terminal,
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
};

function Agents() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const dispatch = useDispatch();
  const { agents, agentsLoading: loading, selectedAgent } = useSelector((state) => state.agent);
  const agentList = Array.isArray(agents) ? agents : [];

  const fetchAgents = async () => {
    dispatch(setAgentsLoading(true));
    setError("");
    try {
      const data = await getAllAgents();
      if (!data) {
        setError("Could not load your agents. Please try again.");
        return;
      }
      dispatch(setAgents(Array.isArray(data) ? data : []));
    } catch (err) {
      console.log(err);
      setError("Could not load your agents. Please try again.");
    } finally {
      dispatch(setAgentsLoading(false));
    }
  };

  useEffect(() => {
    fetchAgents();
  }, []);

  const handleDelete = async (agent) => {
    setDeleteError("");
    setDeletingId(agent._id);
    try {
      const data = await deleteAgent(agent._id);
      if (!data) {
        setDeleteError(`Could not delete "${agent.name}". Please try again.`);
        return;
      }
      dispatch(setDelete(agent._id));
      if (selectedAgent === agent._id) {
        dispatch(setSelectedAgent(""));
      }
    } catch (err) {
      console.log(err);
      setDeleteError(`Could not delete "${agent.name}". Please try again.`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleUseAgent = (agent) => {
    dispatch(setSelectedAgent(agent._id));
    navigate("/");
  };

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_70%_50%_at_50%_0%,#111113_0%,#070708_55%,#000000_100%)] text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.35)_100%)]"
      />
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <header className="z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
          <Link to={"/"} className="flex items-center gap-2.5 text-white">
            <span className="text-xl font-semibold tracking-tight">Orka</span>
          </Link>

          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/")}
            className="gap-2 rounded-xl border border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to chat
          </Button>
        </header>

        <main className="relative flex-1 overflow-y-auto px-4 py-10 sm:px-6">
          <div className="mx-auto w-full max-w-2xl">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <div className="flex size-14 items-center justify-center rounded-2xl bg-white text-zinc-900 shadow-sm">
                  <Bot size={36} />
                </div>
                <h1 className="mt-6 text-4xl font-semibold tracking-tight">Your agents</h1>
                <p className="mt-2 text-zinc-400">View and manage the AI agents you have created.</p>
              </div>

              <Button
                type="button"
                onClick={() => navigate("/agents/new")}
                className="gap-2 rounded-xl bg-white px-4 text-zinc-900 hover:bg-zinc-200"
              >
                <Plus size={16} />
                New agent
              </Button>
            </div>

            <div className="mt-10">
              {loading ? (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/3 py-16 text-sm text-zinc-400">
                  <LoaderCircle size={18} className="animate-spin" />
                  Loading agents...
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="flex flex-col items-center gap-4 rounded-2xl border border-red-400/20 bg-red-400/4 px-6 py-12 text-center"
                >
                  <p className="text-sm text-red-400">{error}</p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={fetchAgents}
                    className="gap-2 rounded-xl border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10 hover:text-white"
                  >
                    <RefreshCw size={15} />
                    Try again
                  </Button>
                </div>
              ) : agentList.length === 0 ? (
                <div className="flex flex-col items-center rounded-2xl border border-dashed border-white/10 bg-white/2 px-6 py-16 text-center">
                  <div className="flex size-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 text-zinc-300">
                    <Bot size={24} />
                  </div>
                  <h2 className="mt-4 text-lg font-medium">No agents yet</h2>
                  <p className="mt-1 max-w-sm text-sm text-zinc-500">
                    Create your first agent and configure what it knows and which tools it can use.
                  </p>
                  <Button
                    type="button"
                    onClick={() => navigate("/agents/new")}
                    className="mt-6 gap-2 rounded-xl bg-white px-4 text-zinc-900 hover:bg-zinc-200"
                  >
                    <Plus size={16} />
                    Create agent
                  </Button>
                </div>
              ) : (
                <>
                  <p className="mb-3 text-xs font-medium tracking-wide text-zinc-500 uppercase">
                    {agentList.length} {agentList.length === 1 ? "agent" : "agents"}
                  </p>

                  {deleteError && (
                    <p role="alert" className="mb-3 text-sm text-red-400">
                      {deleteError}
                    </p>
                  )}

                  <div className="grid gap-3.5">
                    {agentList.map((agent) => {
                      const created = formatDate(agent.createdAt);
                      const isDeleting = deletingId === agent._id;
                      const isSelected = selectedAgent === agent._id;

                      return (
                        <article
                          key={agent._id}
                          className="rounded-2xl border border-white/10 bg-white/4 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
                        >
                          <div className="flex items-start gap-3.5">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/6 text-zinc-200">
                              <Bot size={20} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <h2 className="truncate text-base font-medium text-white">{agent.name}</h2>
                              {created && <p className="mt-1 text-xs text-zinc-500">Created {created}</p>}
                            </div>
                          </div>

                          {agent.instructions && (
                            <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-zinc-400">
                              {agent.instructions}
                            </p>
                          )}

                          {Array.isArray(agent.tools) && agent.tools.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                              {agent.tools.map((toolName) => {
                                const Icon = TOOL_ICONS[toolName] || Wrench;
                                return (
                                  <span
                                    key={toolName}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/3 px-2.5 py-1.5 text-xs text-zinc-300"
                                  >
                                    <Icon size={13} className="text-zinc-400" />
                                    {toolName}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          <div className="mt-5 flex items-center justify-end gap-2.5">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => handleDelete(agent)}
                              disabled={isDeleting}
                              className="gap-2 rounded-xl border-white/10 bg-white/3 text-zinc-300 hover:border-red-400/20 hover:bg-red-500/10 hover:text-red-400"
                            >
                              {isDeleting ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}
                              {isDeleting ? "Deleting..." : "Delete"}
                            </Button>
                            <Button
                              type="button"
                              onClick={() => handleUseAgent(agent)}
                              className="gap-2 rounded-xl bg-white px-4 text-zinc-900 hover:bg-zinc-200"
                            >
                              {isSelected ? <Check size={15} /> : <MessageSquare size={15} />}
                              {isSelected ? "Selected" : "Use agent"}
                            </Button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Agents;
