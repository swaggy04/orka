import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { agentChat, chat } from "@/features/chat";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ArrowUp,
  Bot,
  Check,
  ChevronDown,
  FileText,
  ImagePlus,
  LogOut,
  Mail,
  PlusIcon,
  Settings,
  UserRound,
  Workflow,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { logout } from "@/features/auth";
import { getAllAgents } from "@/features/agent";
import { setUserData } from "@/redux/userSlice";
import { setAgents, setAgentsLoading, setSelectedAgent } from "@/redux/agentSlice";
const hideScrollbar = "[ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const darkPanel =
  "border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl";
const menuContent =
  "rounded-2xl border border-white/10 bg-neutral-950 p-1.5 text-zinc-100 shadow-2xl shadow-black/50 backdrop-blur-xl";
const menuItem = "rounded-xl text-zinc-300 focus:bg-white/10 focus:text-white";
const menuSeparator = "bg-white/10";
const iconBtn =
  "size-9 rounded-xl border border-white/10 bg-white/[0.05] p-0 text-zinc-300 hover:bg-white/10 hover:text-white";
const whiteBtn = "rounded-xl border-0 bg-white text-zinc-900 hover:bg-zinc-200 hover:text-zinc-900";

function Home() {
  const [logoutLoading, setLogoutLoading] = useState(false);
  const { userData } = useSelector((state) => state.user);
  const [messages, setMessages] = useState([]);
  const dispatch = useDispatch();
  const { agents, selectedAgent } = useSelector((state) => state.agent);
  const agentList = Array.isArray(agents) ? agents : [];
  const selectedAgentObj = agentList.find((agent) => agent._id === selectedAgent) || null;
  const [message, setMessage] = useState("");
  useEffect(() => {
    const loadAgents = async () => {
      if (!userData) return;
      dispatch(setAgentsLoading(true));
      try {
        const data = await getAllAgents();
        if (Array.isArray(data)) {
          dispatch(setAgents(data));
        }
      } catch (error) {
        console.log(error);
      } finally {
        dispatch(setAgentsLoading(false));
      }
    };
    loadAgents();
  }, [dispatch, userData]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    await logout();
    dispatch(setUserData(null));
    setLogoutLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;

    setMessage("");
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: text,
      },
    ]);

    if (selectedAgent === "") {
      const res = await chat(text);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            typeof res === "string" ? res : res?.aiResponse || res?.response?.data?.message || "something went wrong",
        },
      ]);
      return;
    } else {
      const res = await agentChat(message, selectedAgent);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            typeof res === "string" ? res : res?.aiResponse || res?.response?.data?.message || "something went wrong",
        },
      ]);
      return;
    }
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
          <div className="flex items-center gap-2.5">
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />} className={iconBtn}>
                <Workflow size={17} />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-56 ${menuContent}`}>
                <DropdownMenuItem
                  render={
                    <Link to={"/agents"} className="flex items-center gap-2.5 py-2.5">
                      <Bot />
                      My Agents
                    </Link>
                  }
                />
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem
                  render={
                    <Link to={"/agents/new"} className="flex items-center gap-2.5 py-2.5">
                      <PlusIcon />
                      New Agents
                    </Link>
                  }
                />
                <DropdownMenuItem
                  render={
                    <Link to={"/integrations"} className="flex items-center gap-2.5 py-2.5">
                      <Settings />
                      Integration
                    </Link>
                  }
                />
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="Open profile menu"
                className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5"
              >
                {userData?.profilePicture ? (
                  <img
                    src={userData?.profilePicture}
                    alt="profile"
                    referrerPolicy="no-referrer"
                    className="size-full object-cover"
                  />
                ) : (
                  <UserRound size={17} className="text-zinc-100" />
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className={`w-65 ${menuContent}`}>
                <div className="flex items-center gap-3 px-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{userData?.name || "user"}</p>
                    <p className="truncate text-xs text-zinc-500">{userData?.email || "email"}</p>
                  </div>
                </div>
                <DropdownMenuSeparator className={menuSeparator} />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer gap-2.5 rounded-xl py-2.5 text-red-400 focus:bg-red-500/10 focus:text-red-400"
                >
                  {logoutLoading ? (
                    "logging out ....."
                  ) : (
                    <>
                      <LogOut size={16} /> Logout
                    </>
                  )}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col">
          <section className="flex min-h-0 flex-1 flex-col">
            <div className={`min-h-0 flex-1 overflow-y-auto ${hideScrollbar}`}>
              <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">
                {messages.length === 0 && (
                  <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
                    <div className="flex size-16 items-center justify-center rounded-2xl bg-white text-zinc-900 shadow-sm">
                      <Workflow size={30} />
                    </div>

                    <p className="mt-6 text-sm text-zinc-400">
                      Hi, <span className="font-medium text-zinc-100">{userData?.name || "User"}</span>
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                      Can I help you with anything?
                    </h1>

                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
                      Ask questions, automate tasks, or upload an image to prepare an Instagram post.
                    </p>

                    <div className="mt-10 grid w-full max-w-xl gap-2.5 sm:grid-cols-3">
                      <button
                        type="button"
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/3 px-3.5 py-3 text-left text-sm text-zinc-300 transition-colors outline-none hover:border-white/15 hover:bg-white/6 focus-visible:ring-3 focus-visible:ring-white/20"
                      >
                        <Mail size={17} className="shrink-0 text-zinc-400" />
                        <span className="font-medium">Draft an email</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/3 px-3.5 py-3 text-left text-sm text-zinc-300 transition-colors outline-none hover:border-white/15 hover:bg-white/6 focus-visible:ring-3 focus-visible:ring-white/20"
                      >
                        <FileText size={17} className="shrink-0 text-zinc-400" />
                        <span className="font-medium">Summarize a document</span>
                      </button>
                      <button
                        type="button"
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/3 px-3.5 py-3 text-left text-sm text-zinc-300 transition-colors outline-none hover:border-white/15 hover:bg-white/6 focus-visible:ring-3 focus-visible:ring-white/20"
                      >
                        <ImagePlus size={17} className="shrink-0 text-zinc-400" />
                        <span className="font-medium">Describe an image</span>
                      </button>
                    </div>
                  </div>
                )}
                {messages.map((message, index) => (
                  <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    {message.role === "assistant" && (
                      <div
                        className="mr-3 mt-1 grid size-8 shrink-0
                        place-items-center rounded-lg bg-white text-zinc-900"
                      >
                        <Workflow />
                      </div>
                    )}
                    <div
                      className={`max-w-[90%] wrap-break-word px-4 py-3 text-sm
                      leading-7 sm:max-w-[80%] ${
                        message.role === "user"
                          ? `rounded-2xl
                            rounded-br-md text-white ${darkPanel}`
                          : " text-zinc-200"
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="shrink-0 px-4 pb-5 sm:px-6">
              <form onSubmit={handleSubmit} className={`mx-auto w-full max-w-3xl rounded-2xl p-2 ${darkPanel}`}>
                <div className="flex items-end gap-2">
                  <div className="group relative shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="Attach image"
                      className="size-11 rounded-xl border border-white/10 bg-white/4 p-0 text-zinc-300 hover:bg-white/10 hover:text-white"
                    >
                      <ImagePlus size={18} />
                    </Button>
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 rounded-lg border border-white/10 bg-neutral-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-zinc-200 opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      Attach image here
                    </span>
                  </div>
                  <Textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={1}
                    aria-label="Message Orka"
                    placeholder={selectedAgentObj ? `Message ${selectedAgentObj.name}...` : "Ask Orka anything..."}
                    className="max-h-40 min-h-11 flex-1 resize-none rounded-xl border-0 bg-transparent px-3.5 py-3 text-sm text-white shadow-none placeholder:text-zinc-500 focus-visible:border-0 focus-visible:ring-0"
                  />
                  <Button
                    type="submit"
                    aria-label="Send message"
                    className={`${whiteBtn} size-11 shrink-0 rounded-xl p-0`}
                  >
                    <ArrowUp size={18} />
                  </Button>
                </div>

                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-white/6 px-1.5 pt-2 pb-1">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      aria-label="Select an agent"
                      className="inline-flex h-8 items-center gap-2 rounded-xl border border-white/10 bg-white/4 px-3 text-xs font-medium text-zinc-300 transition-colors outline-none hover:border-white/15 hover:bg-white/8 hover:text-white focus-visible:ring-3 focus-visible:ring-white/20"
                    >
                      <Bot size={14} className={selectedAgentObj ? "text-white" : "text-zinc-500"} />
                      <span className={selectedAgentObj ? "text-zinc-100" : "text-zinc-500"}>
                        {selectedAgentObj ? selectedAgentObj.name : "No agent selected"}
                      </span>
                      <ChevronDown size={14} className="text-zinc-500" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className={`w-60 ${menuContent}`}>
                      {agentList.length === 0 ? (
                        <p className="px-2.5 py-2 text-xs text-zinc-500">No agents created yet</p>
                      ) : (
                        agentList.map((agent) => {
                          const isSelected = agent._id === selectedAgent;
                          return (
                            <DropdownMenuItem
                              key={agent._id}
                              onClick={() => dispatch(setSelectedAgent(agent._id))}
                              className="flex cursor-pointer items-center gap-2.5 rounded-xl py-2.5 text-zinc-300 focus:bg-white/10 focus:text-white"
                            >
                              <Bot size={15} className="text-zinc-400" />
                              <span className="flex-1 truncate">{agent.name}</span>
                              {isSelected && <Check size={14} className="text-white" />}
                            </DropdownMenuItem>
                          );
                        })
                      )}
                      <DropdownMenuSeparator className={menuSeparator} />
                      <DropdownMenuItem
                        render={
                          <Link to={"/agents/new"} className="flex items-center gap-2.5 py-2.5">
                            <PlusIcon size={15} />
                            New agent
                          </Link>
                        }
                      />
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <span className="text-[11px] text-zinc-500">
                    {selectedAgentObj ? `Chatting with ${selectedAgentObj.name}` : "Pick an agent to start chatting"}
                  </span>
                </div>
              </form>
              <p className="mt-2 text-center text-[11px] text-zinc-600">
                Orka can make mistakes. Check important info.
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Home;
